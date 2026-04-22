// routes/submissions.js
// POST /api/submissions — submit code for judging
// GET  /api/submissions/my — get current user's submissions

const express = require('express');
const router  = express.Router();
const { Submission, Problem, User } = require('../models');
const { judgeCode } = require('../judge/executor');
const auth = require('../middleware/auth');

// POST /api/submissions — submit code
// Requires auth token
router.post('/', auth, async (req, res) => {
  try {
    const { problemSlug, code, language } = req.body;

    if (!problemSlug || !code || !language)
      return res.status(400).json({ error: 'problemSlug, code, and language required' });

    // Fetch problem with test cases
    const problem = await Problem.findOne({ slug: problemSlug });
    if (!problem) return res.status(404).json({ error: 'Problem not found' });

    // Create a pending submission first
    const submission = await Submission.create({
      user:       req.userId,
      problem:    problem._id,
      code,
      language,
      verdict:    'Pending',
      totalCases: problem.testCases.length,
    });

    // Run code through the judge
    const judgeResult = await judgeCode(code, language, problem.testCases);

    // Update submission with results
    submission.verdict       = judgeResult.verdict;
    submission.testResults   = judgeResult.testResults;
    submission.passedCases   = judgeResult.passedCases;
    submission.totalCases    = judgeResult.totalCases;
    submission.executionTime = judgeResult.executionTime;
    await submission.save();

    // Update problem acceptance stats
    problem.totalSubmissions++;
    if (judgeResult.verdict === 'Accepted') problem.acceptedSubmissions++;
    problem.acceptanceRate = Math.round(
      (problem.acceptedSubmissions / problem.totalSubmissions) * 100
    );
    await problem.save();

    // Update user stats and solved list
    const user = await User.findById(req.userId);
    user.stats.totalSubmissions++;
    if (judgeResult.verdict === 'Accepted') {
      user.stats.accepted++;
      // Add to solved list if not already there
      if (!user.solved.includes(problem._id)) {
        user.solved.push(problem._id);
      }
    } else if (judgeResult.verdict === 'Wrong Answer') {
      user.stats.wrongAnswer++;
    } else if (judgeResult.verdict === 'Time Limit Exceeded') {
      user.stats.timeLimitExceeded++;
    }
    await user.save();

    res.json({
      submissionId: submission._id,
      verdict:      judgeResult.verdict,
      passedCases:  judgeResult.passedCases,
      totalCases:   judgeResult.totalCases,
      executionTime: judgeResult.executionTime,
      testResults:  judgeResult.testResults,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/submissions/my — current user's submissions
router.get('/my', auth, async (req, res) => {
  try {
    const submissions = await Submission.find({ user: req.userId })
      .populate('problem', 'title slug difficulty')
      .sort({ submittedAt: -1 })
      .limit(50);
    res.json(submissions);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/submissions/:id — single submission details
router.get('/:id', auth, async (req, res) => {
  try {
    const sub = await Submission.findById(req.params.id)
      .populate('problem', 'title slug difficulty');
    if (!sub) return res.status(404).json({ error: 'Not found' });
    if (sub.user.toString() !== req.userId)
      return res.status(403).json({ error: 'Forbidden' });
    res.json(sub);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
