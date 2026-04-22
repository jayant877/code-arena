[README.md](https://github.com/user-attachments/files/26965786/README.md)
# ⚔️ Code Arena — Online Judge Platform

A full-stack competitive programming platform where users solve algorithmic problems, submit code for real execution, and track their progress — built with the MERN stack and Dockerised for AWS deployment.

## Features

- **Real code execution** — submitted code runs in a sandboxed child process validated against hidden test cases
- **Multi-language support** — Python 3, JavaScript (Node.js), and C++
- **JWT authentication** — stateless auth with 7-day token expiry
- **Problem library** — 5 seeded problems (Easy → Medium) with hidden test cases
- **Submission history** — every verdict saved to user profile with per-test-case breakdown
- **Docker + docker-compose** — one command to spin up all three services
- **AWS-ready** — Dockerfiles for both backend and frontend with Nginx reverse proxy

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TailwindCSS, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Judge | Node.js child_process (sandboxed execution) |
| Infrastructure | Docker, docker-compose, Nginx |
| Cloud | AWS EC2 + ECR |

## Project Structure

```
code-arena/
├── backend/
│   ├── server.js               # Express entry point
│   ├── models/index.js         # Mongoose schemas (User, Problem, Submission)
│   ├── routes/
│   │   ├── auth.js             # POST /register, POST /login
│   │   ├── problems.js         # GET /problems, GET /problems/:slug
│   │   ├── submissions.js      # POST /submissions, GET /submissions/my
│   │   └── users.js            # GET /users/me, GET /users/:username
│   ├── judge/executor.js       # Sandboxed code execution engine
│   ├── middleware/auth.js      # JWT verification middleware
│   ├── problems/seed.js        # Seeds 5 starter problems
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Router setup
│   │   ├── context/AuthContext.jsx  # Global auth state
│   │   ├── components/Navbar.jsx
│   │   └── pages/
│   │       ├── HomePage.jsx
│   │       ├── ProblemsPage.jsx     # Problem list with filters
│   │       ├── ProblemPage.jsx      # Code editor + judge interface
│   │       ├── AuthPage.jsx         # Login / Register
│   │       └── ProfilePage.jsx      # Stats + submission history
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Getting Started

### Option A — Docker (recommended)
```bash
git clone https://github.com/jayant877/code-arena.git
cd code-arena
docker-compose up --build
```
Open **http://localhost:3000**

### Option B — Manual
```bash
# Terminal 1 — MongoDB
mongod

# Terminal 2 — Backend
cd backend
cp .env.example .env
npm install
npm run dev

# Terminal 3 — Frontend
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Create account |
| POST | `/api/auth/login` | ❌ | Get JWT token |
| GET | `/api/problems` | ❌ | List all problems |
| GET | `/api/problems/:slug` | ❌ | Get one problem |
| POST | `/api/submissions` | ✅ | Submit code for judging |
| GET | `/api/submissions/my` | ✅ | Current user's submissions |
| GET | `/api/users/me` | ✅ | Current user's profile |

## Judge Architecture

```
User submits code
      ↓
POST /api/submissions
      ↓
judge/executor.js
  1. Write code to temp file (/tmp/ca_<uuid>.py)
  2. Spawn child process (python3 / node / g++ + binary)
  3. Pipe test case input via stdin
  4. Capture stdout + stderr
  5. Enforce 5s time limit (SIGKILL on timeout)
  6. Compare stdout to expectedOutput
  7. Delete temp file
      ↓
Verdict: Accepted / Wrong Answer / TLE / Runtime Error
      ↓
Save to MongoDB, update user stats
```

## Problems Included

| # | Title | Difficulty | Tags |
|---|-------|-----------|------|
| 1 | Two Sum | Easy | Array, Hash Table |
| 2 | Reverse a String | Easy | String |
| 3 | Fibonacci Number | Easy | DP, Recursion |
| 4 | Valid Palindrome | Easy | String, Two Pointers |
| 5 | Maximum Subarray | Medium | Array, DP |

## License
MIT
