const db = require('../database');

// Use after authenticateToken. The role is read from the database rather than
// the token, so removing someone's admin role takes effect immediately.
async function requireAdmin(req, res, next) {
  const [rows] = await db.query('SELECT role FROM users WHERE id = ?', [req.user.userId]);
  if (rows.length === 0 || rows[0].role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

module.exports = requireAdmin;
