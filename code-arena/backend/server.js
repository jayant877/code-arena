// ─────────────────────────────────────────────────────────────
// server.js — Code Arena backend entry point
//
// Architecture overview:
//   - Express REST API
//   - MongoDB for storing users, problems, submissions
//   - JWT authentication (stateless — no sessions)
//   - Three route groups: /api/auth, /api/problems, /api/submissions
//   - Judge service runs submitted code in a sandboxed child process
//
// Why JWT?
//   JSON Web Tokens are self-contained — the server doesn't need to
//   store session data. The token itself contains the user's ID,
//   signed with a secret key. The server verifies the signature on
//   every request. Scales to multiple servers without shared sessions.
// ─────────────────────────────────────────────────────────────

const express   = require('express');
const mongoose  = require('mongoose');
const cors      = require('cors');
const dotenv    = require('dotenv');

dotenv.config();

const app = express();

// ── Middleware ────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ───────────────────────────────────────────────────
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/problems',    require('./routes/problems'));
app.use('/api/submissions', require('./routes/submissions'));
app.use('/api/users',       require('./routes/users'));

// ── Health check ─────────────────────────────────────────────
// Used by AWS load balancer and Docker health checks
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// ── MongoDB ───────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/codearena')
  .then(async () => {
    console.log('✅ MongoDB connected');
    // Seed problems on first run
    const { seedProblems } = require('./problems/seed');
    await seedProblems();
  })
  .catch(err => console.error('MongoDB error:', err));

// ── Start ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Code Arena backend on http://localhost:${PORT}`);
});
