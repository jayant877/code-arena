// ─────────────────────────────────────────────────────────────
// middleware/auth.js — JWT authentication middleware
//
// How JWT works:
//   1. User logs in → server creates a token containing { userId }
//      signed with a secret key → sends token to client
//   2. Client stores token (localStorage) and sends it in the
//      Authorization header on every subsequent request:
//      Authorization: Bearer <token>
//   3. This middleware verifies the signature and extracts userId
//   4. If valid → req.userId is set and the route handler runs
//   5. If invalid/expired → returns 401 Unauthorized
//
// Why not sessions?
//   Sessions require the server to store state (session ID → user data).
//   JWT is stateless — the token contains everything needed.
//   This means you can scale to multiple servers with no shared storage.
// ─────────────────────────────────────────────────────────────

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

module.exports = function authMiddleware(req, res, next) {
  // Get token from Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];  // "Bearer <token>" → "<token>"

  try {
    // jwt.verify both decodes AND verifies the signature
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;  // attach userId to request object
    next();  // pass control to the next middleware/route handler
  } catch (err) {
    // Token expired or tampered with
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};
