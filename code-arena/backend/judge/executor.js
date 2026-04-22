// ─────────────────────────────────────────────────────────────
// judge/executor.js — sandboxed code execution engine
//
// This is the most critical component of an online judge.
// It runs user-submitted code safely and captures the output.
//
// How it works:
//   1. Write the user's code to a temporary file
//   2. Spawn a child process to execute it with a time limit
//   3. Pass the test case input via stdin
//   4. Capture stdout (actual output) and stderr (errors)
//   5. Compare actual output to expected output
//   6. Clean up the temp file
//
// Security considerations (production):
//   In a real production system you would run code inside a Docker
//   container with no network access, limited filesystem, and CPU/memory
//   limits. We use child_process here as a demonstration — the
//   architecture is the same, just without the container isolation.
//
// Supported languages:
//   - Python  (python3)
//   - JavaScript (node)
//   - C++     (g++ compile then run)
// ─────────────────────────────────────────────────────────────

const { spawn, execSync } = require('child_process');
const fs   = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const os   = require('os');

const TIME_LIMIT_MS = 5000;  // 5 second execution limit per test case
const TEMP_DIR = os.tmpdir();

// ── Language configs ──────────────────────────────────────────
// Each language needs a different compile/run strategy
const LANG_CONFIG = {
  python: {
    extension: '.py',
    getCommand: (filePath) => ({ cmd: 'python3', args: [filePath] }),
    needsCompile: false,
  },
  javascript: {
    extension: '.js',
    getCommand: (filePath) => ({ cmd: 'node', args: [filePath] }),
    needsCompile: false,
  },
  cpp: {
    extension: '.cpp',
    getCommand: (filePath) => {
      const binary = filePath.replace('.cpp', '');
      return { cmd: binary, args: [], compiledBinary: binary };
    },
    compile: (filePath) => {
      const binary = filePath.replace('.cpp', '');
      execSync(`g++ -O2 -o ${binary} ${filePath}`, { timeout: 10000 });
      return binary;
    },
    needsCompile: true,
  }
};

// ── Run single test case ──────────────────────────────────────
function runTestCase(filePath, input, language, compiledBinary = null) {
  return new Promise((resolve) => {
    const config = LANG_CONFIG[language];
    let cmd, args;

    if (language === 'cpp' && compiledBinary) {
      cmd  = compiledBinary;
      args = [];
    } else {
      const result = config.getCommand(filePath);
      cmd  = result.cmd;
      args = result.args;
    }

    const startTime = Date.now();
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    // spawn creates a child process
    // We pipe stdin/stdout/stderr so we can read/write them
    const child = spawn(cmd, args, {
      stdio: ['pipe', 'pipe', 'pipe']
    });

    // Write test input to stdin, then close it
    child.stdin.write(input);
    child.stdin.end();

    // Collect stdout — this is the actual output of the user's program
    child.stdout.on('data', (data) => {
      stdout += data.toString();
      // Limit output to prevent memory attacks
      if (stdout.length > 100000) child.kill('SIGKILL');
    });

    // Collect stderr — runtime errors, print statements to stderr, etc.
    child.stderr.on('data', (data) => { stderr += data.toString(); });

    // Enforce time limit
    const timeout = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');  // force-kill the process
    }, TIME_LIMIT_MS);

    child.on('close', (code) => {
      clearTimeout(timeout);
      const executionTime = Date.now() - startTime;

      resolve({
        stdout:        stdout.trim(),
        stderr:        stderr.trim(),
        executionTime,
        timedOut,
        exitCode:      code,
      });
    });

    child.on('error', (err) => {
      clearTimeout(timeout);
      resolve({ stdout: '', stderr: err.message, executionTime: 0, timedOut: false, exitCode: -1 });
    });
  });
}

// ── Main judge function ───────────────────────────────────────
async function judgeCode(code, language, testCases) {
  const config = LANG_CONFIG[language];
  if (!config) throw new Error(`Unsupported language: ${language}`);

  // Write code to a temp file with a unique name
  const fileId   = uuidv4();
  const filePath = path.join(TEMP_DIR, `ca_${fileId}${config.extension}`);
  let compiledBinary = null;

  try {
    fs.writeFileSync(filePath, code);

    // Compile if needed (C++)
    if (config.needsCompile) {
      try {
        compiledBinary = config.compile(filePath);
      } catch (compileErr) {
        // Compilation error — return immediately, no test cases run
        return {
          verdict: 'Runtime Error',
          error:   'Compilation Error:\n' + compileErr.message,
          testResults:   [],
          passedCases:   0,
          totalCases:    testCases.length,
          executionTime: 0,
        };
      }
    }

    // Run each test case
    const testResults = [];
    let passedCases   = 0;
    let totalTime     = 0;
    let verdict       = 'Accepted';  // optimistic — set to failure on first bad case

    for (let i = 0; i < testCases.length; i++) {
      const tc     = testCases[i];
      const result = await runTestCase(filePath, tc.input, language, compiledBinary);

      totalTime += result.executionTime;

      if (result.timedOut) {
        verdict = 'Time Limit Exceeded';
        testResults.push({
          testCase:       i + 1,
          passed:         false,
          input:          tc.isHidden ? '[Hidden]' : tc.input,
          expectedOutput: tc.isHidden ? '[Hidden]' : tc.expectedOutput,
          actualOutput:   'Time Limit Exceeded',
          executionTime:  result.executionTime,
        });
        break;  // stop on TLE
      }

      if (result.exitCode !== 0 || result.stderr) {
        verdict = 'Runtime Error';
        testResults.push({
          testCase:       i + 1,
          passed:         false,
          input:          tc.isHidden ? '[Hidden]' : tc.input,
          expectedOutput: tc.isHidden ? '[Hidden]' : tc.expectedOutput,
          actualOutput:   result.stderr || 'Runtime Error',
          executionTime:  result.executionTime,
          error:          result.stderr,
        });
        break;  // stop on runtime error
      }

      // Compare output (trim whitespace on both sides)
      const passed = result.stdout.trim() === tc.expectedOutput.trim();
      if (passed) passedCases++;
      else if (verdict === 'Accepted') verdict = 'Wrong Answer';

      testResults.push({
        testCase:       i + 1,
        passed,
        input:          tc.isHidden ? '[Hidden]' : tc.input,
        expectedOutput: tc.isHidden ? '[Hidden]' : tc.expectedOutput,
        actualOutput:   result.stdout,
        executionTime:  result.executionTime,
      });
    }

    return {
      verdict,
      testResults,
      passedCases,
      totalCases:    testCases.length,
      executionTime: totalTime,
    };

  } finally {
    // Always clean up temp files — even if an error occurred
    try { fs.unlinkSync(filePath); } catch {}
    if (compiledBinary) {
      try { fs.unlinkSync(compiledBinary); } catch {}
    }
  }
}

module.exports = { judgeCode };
