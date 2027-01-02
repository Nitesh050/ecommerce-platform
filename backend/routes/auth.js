const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database');
const authenticateToken = require('../middleware/auth');
const { loginLimits, signupLimits } = require('../middleware/rateLimits');
const { jwtSecret } = require('../config');

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores anything after this
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Only text is accepted. An object or list would change the meaning of the
// database query it ends up in.
const readText = (value) => (typeof value === 'string' ? value : '');

// POST /auth/signup
router.post('/signup', signupLimits, async (req, res) => {
  const name = readText(req.body?.name).trim();
  const email = readText(req.body?.email).trim();
  const password = readText(req.body?.password);

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email and password are required' });
  }
  if (name.length > 255) {
    return res.status(400).json({ error: 'Name is too long' });
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return res
      .status(400)
      .json({ error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` });
  }
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    return res.status(400).json({ error: 'Password is too long' });
  }

  const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const [result] = await db.query(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );
    res.status(201).json({ id: result.insertId, name, email });
  } catch (err) {
    // Two signups at once with the same email.
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    throw err;
  }
});

// POST /auth/login
router.post('/login', loginLimits, async (req, res) => {
  const email = readText(req.body?.email).trim();
  const password = readText(req.body?.password);

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  if (rows.length === 0) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const user = rows[0];
  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = jwt.sign(
    { userId: user.id },
    jwtSecret,
    { expiresIn: '1h' }
  );

  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, token });
});

// GET /auth/me - returns whoever the token belongs to
router.get('/me', authenticateToken, async (req, res) => {
  const [rows] = await db.query('SELECT id, name, email, role FROM users WHERE id = ?', [
    req.user.userId,
  ]);
  if (rows.length === 0) {
    return res.status(401).json({ error: 'This account no longer exists' });
  }
  res.json(rows[0]);
});

module.exports = router;
