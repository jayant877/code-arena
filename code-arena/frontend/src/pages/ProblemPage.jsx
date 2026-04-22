// ─────────────────────────────────────────────────────────────
// ProblemPage.jsx — the main coding interface
//
// Layout: two-panel split
//   Left  — problem description (markdown rendered as HTML)
//   Right — code editor textarea + language selector + submit
//
// This is the most complex page. It:
//   1. Fetches the problem by slug from the URL
//   2. Shows starter code when language changes
//   3. Submits code to backend and polls for result
//   4. Renders test case results with pass/fail indicators
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'

const DIFFICULTY_COLORS = {
  Easy:   'text-green-400 bg-green-900/30 border-green-800',
  Medium: 'text-yellow-400 bg-yellow-900/30 border-yellow-800',
  Hard:   'text-red-400 bg-red-900/30 border-red-800',
}

const VERDICT_STYLES = {
  'Accepted':            'text-green-400 bg-green-900/30 border-green-700',
  'Wrong Answer':        'text-red-400 bg-red-900/30 border-red-700',
  'Time Limit Exceeded': 'text-yellow-400 bg-yellow-900/30 border-yellow-700',
  'Runtime Error':       'text-orange-400 bg-orange-900/30 border-orange-700',
  'Pending':             'text-slate-400 bg-slate-800 border-slate-600',
}

export default function ProblemPage() {
  const { slug } = useParams()  // get :slug from URL

  const [problem,    setProblem]    = useState(null)
  const [language,   setLanguage]   = useState('python')
  const [code,       setCode]       = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result,     setResult]     = useState(null)
  const [error,      setError]      = useState(null)
  const [loading,    setLoading]    = useState(true)

  // Fetch problem on mount
  useEffect(() => {
    axios.get(`/api/problems/${slug}`)
      .then(res => {
        setProblem(res.data)
        setCode(res.data.starterCode?.[language] || '')
      })
      .catch(() => setError('Problem not found'))
      .finally(() => setLoading(false))
  }, [slug])

  // Update code when language changes
  useEffect(() => {
    if (problem) {
      setCode(problem.starterCode?.[language] || `# Write your ${language} solution here\n`)
      setResult(null)
    }
  }, [language, problem])

  async function handleSubmit() {
    if (!code.trim()) return
    setSubmitting(true)
    setResult(null)

    try {
      const res = await axios.post('/api/submissions', {
        problemSlug: slug,
        code,
        language,
      })
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className="flex justify-center mt-24">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (error || !problem) return (
    <div className="text-center mt-24 text-red-400">{error || 'Problem not found'}</div>
  )

  return (
    <div className="flex h-[calc(100vh-57px)] overflow-hidden">

      {/* ── LEFT PANEL — Problem description ── */}
      <div className="w-2/5 border-r border-slate-700 overflow-y-auto p-6">

        {/* Header */}
        <div className="mb-5">
          <h1 className="text-xl font-bold text-white mb-2">{problem.title}</h1>
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`text-xs font-medium px-2 py-1 rounded-full border ${DIFFICULTY_COLORS[problem.difficulty]}`}>
              {problem.difficulty}
            </span>
            {(problem.tags || []).map(tag => (
              <span key={tag} className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Description — render line breaks and code blocks simply */}
        <div className="text-slate-300 text-sm leading-relaxed space-y-3">
          {problem.description.split('\n').map((line, i) => {
            if (line.startsWith('## ')) return <h2 key={i} className="text-white font-semibold text-base mt-4">{line.slice(3)}</h2>
            if (line.startsWith('**')) return <p key={i} className="text-white font-medium">{line.replace(/\*\*/g,'')}</p>
            if (line.startsWith('```')) return null
            if (line.startsWith('- ')) return <li key={i} className="ml-4 list-disc text-slate-400">{line.slice(2)}</li>
            if (line.trim() === '') return <br key={i} />
            return <p key={i}>{line}</p>
          })}
        </div>

        {/* Submission result */}
        {result && (
          <div className="mt-6">
            <div className={`border rounded-xl p-4 mb-4 ${VERDICT_STYLES[result.verdict] || VERDICT_STYLES['Pending']}`}>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-lg">{result.verdict}</span>
                <span className="text-xs opacity-70">{result.executionTime}ms</span>
              </div>
              <p className="text-sm opacity-80">
                {result.passedCases} / {result.totalCases} test cases passed
              </p>
            </div>

            {/* Test case breakdown */}
            <div className="space-y-2">
              {(result.testResults || []).map((tc, i) => (
                <div key={i} className={`border rounded-lg p-3 text-xs ${tc.passed ? 'border-green-800 bg-green-900/20' : 'border-red-800 bg-red-900/20'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span>{tc.passed ? '✅' : '❌'}</span>
                    <span className="font-medium text-slate-300">Test Case {tc.testCase}</span>
                    <span className="text-slate-500 ml-auto">{tc.executionTime}ms</span>
                  </div>
                  {!tc.passed && tc.input !== '[Hidden]' && (
                    <div className="space-y-1 font-mono text-slate-400">
                      <p><span className="text-slate-500">Input:</span> {tc.input}</p>
                      <p><span className="text-slate-500">Expected:</span> {tc.expectedOutput}</p>
                      <p><span className="text-red-400">Got:</span> {tc.actualOutput}</p>
                    </div>
                  )}
                  {tc.error && <p className="text-red-400 font-mono mt-1">{tc.error}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── RIGHT PANEL — Code editor ── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Editor toolbar */}
        <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg px-3 py-1.5 outline-none focus:border-blue-500"
          >
            <option value="python">Python 3</option>
            <option value="javascript">JavaScript (Node)</option>
            <option value="cpp">C++</option>
          </select>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium px-6 py-1.5 rounded-lg transition-colors flex items-center gap-2"
          >
            {submitting ? (
              <>
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Judging...
              </>
            ) : '▶ Submit'}
          </button>
        </div>

        {/* Code textarea — in production you'd use Monaco Editor or CodeMirror */}
        <textarea
          value={code}
          onChange={e => setCode(e.target.value)}
          spellCheck={false}
          className="flex-1 bg-slate-900 text-slate-100 code-font text-sm p-4 outline-none resize-none leading-relaxed"
          placeholder="Write your solution here..."
        />
      </div>
    </div>
  )
}
