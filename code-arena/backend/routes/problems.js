// routes/problems.js
const express = require('express');
const router  = express.Router();
const { Problem } = require('../models');
const auth = require('../middleware/auth');

// GET /api/problems — list all problems (no auth needed)
router.get('/', async (req, res) => {
  try {
    const { difficulty, tag, search } = req.query;
    let query = {};
    if (difficulty) query.difficulty = difficulty;
    if (tag)        query.tags = tag;
    if (search)     query.title = { $regex: search, $options: 'i' };

    const problems = await Problem.find(query)
      .select('-testCases -starterCode') // don't expose test cases in list
      .sort({ createdAt: 1 });

    res.json(problems);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/problems/:slug — get one problem (no auth needed)
router.get('/:slug', async (req, res) => {
  try {
    const problem = await Problem.findOne({ slug: req.params.slug })
      .select('-testCases'); // hide test cases from frontend
    if (!problem) return res.status(404).json({ error: 'Problem not found' });
    res.json(problem);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
