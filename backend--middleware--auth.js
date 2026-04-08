const jwt = require('jsonwebtoken');
const db = require('../utils/db');

// Use a hardcoded fallback so JWT verification never fails just because
// .env wasn't loaded. In production, always set JWT_SECRET in .env.
const JWT_SECRET = process.env.JWT_SECRET || 'frabetco_default_secret_change_in_production';

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (jwtErr) {
      console.error('JWT verify failed:', jwtErr.message);
      return res.status(401).json({ error: 'Token is invalid or expired. Please log in again.' });
    }

    const [rows] = await db.query(
      'SELECT id, full_name, email, phone, location, role, status FROM users WHERE id = ?',
      [decoded.id]
    );

    if (!rows.length) {
      return res.status(401).json({ error: 'User account not found' });
    }

    if (rows[0].status !== 'approved') {
      return res.status(403).json({ error: 'Account not approved' });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    console.error('Auth middleware error:', err.message);
    return res.status(401).json({ error: 'Authentication failed' });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

module.exports = { authenticate, requireAdmin };
