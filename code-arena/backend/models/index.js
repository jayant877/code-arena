// ─────────────────────────────────────────────────────────────
// models/index.js — all Mongoose schemas in one file
//
// Mongoose Schema = blueprint for a MongoDB document.
// MongoDB is schema-less by default, but Mongoose adds structure
// and validation on top.
// ─────────────────────────────────────────────────────────────

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

// ── User ─────────────────────────────────────────────────────
// Stores registered users. Passwords are NEVER stored in plain text.
// bcryptjs hashes them with a salt before saving.
const userSchema = new mongoose.Schema({
  username:  { type: String, required: true, unique: true, trim: true, minlength: 3 },
  email:     { type: String, required: true, unique: true, lowercase: true },
  password:  { type: String, required: true, minlength: 6 },

  // Track which problems the user has solved
  solved:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'Problem' }],

  // Submission statistics for the profile page
  stats: {
    totalSubmissions: { type: Number, default: 0 },
    accepted:         { type: Number, default: 0 },
    wrongAnswer:      { type: Number, default: 0 },
    timeLimitExceeded:{ type: Number, default: 0 },
  },

  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving — runs automatically on .save()
// We use a "pre" hook — Mongoose middleware that runs before the action
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next(); // only hash if changed
  this.password = await bcrypt.hash(this.password, 12); // 12 = salt rounds
  next();
});

// Method to compare a plain-text password with the stored hash
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);


// ── Problem ───────────────────────────────────────────────────
// Represents a coding problem (like on LeetCode).
// Test cases are stored as arrays of {input, expectedOutput} pairs.
const problemSchema = new mongoose.Schema({
  slug:        { type: String, required: true, unique: true }, // URL-friendly ID
  title:       { type: String, required: true },
  difficulty:  { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  description: { type: String, required: true },               // markdown

  // Starter code shown to the user when they open the problem
  starterCode: {
    python:     { type: String, default: '' },
    javascript: { type: String, default: '' },
    cpp:        { type: String, default: '' },
  },

  // Hidden test cases — users can't see these, but their code is tested against them
  testCases: [{
    input:          String,
    expectedOutput: String,
    isHidden:       { type: Boolean, default: false }
  }],

  tags:        [String],   // e.g. ['Array', 'Dynamic Programming']
  acceptanceRate: { type: Number, default: 0 },
  totalSubmissions: { type: Number, default: 0 },
  acceptedSubmissions: { type: Number, default: 0 },
  createdAt:   { type: Date, default: Date.now }
});

const Problem = mongoose.model('Problem', problemSchema);


// ── Submission ────────────────────────────────────────────────
// Every time a user submits code, we create a Submission document.
// This powers the submission history on the user's profile.
const submissionSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  problem:  { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
  code:     { type: String, required: true },
  language: { type: String, enum: ['python', 'javascript', 'cpp'], required: true },

  // Verdict from the judge
  verdict:  {
    type: String,
    enum: ['Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Runtime Error', 'Pending'],
    default: 'Pending'
  },

  // Detailed results per test case
  testResults: [{
    testCase:       Number,
    passed:         Boolean,
    input:          String,
    expectedOutput: String,
    actualOutput:   String,
    executionTime:  Number,   // milliseconds
    error:          String,
  }],

  executionTime: Number,    // total execution time
  passedCases:   { type: Number, default: 0 },
  totalCases:    { type: Number, default: 0 },

  submittedAt: { type: Date, default: Date.now }
});

const Submission = mongoose.model('Submission', submissionSchema);


module.exports = { User, Problem, Submission };
