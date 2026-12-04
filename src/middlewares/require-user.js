const jwt = require('jsonwebtoken');
const env = require('../config/env');

module.exports = (...roles) => (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: { code: 'INVALID_TOKEN', message: 'Missing token' } });
  }
  try {
    const payload = jwt.verify(header.slice(7), env.jwt.secret);
    req.user = payload;
    if (roles.length) {
      const userRole = String(payload.role || '').toLowerCase();
      const allowed = roles.map(r => String(r).toLowerCase());
      if (!allowed.includes(userRole)) {
        return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Forbidden' } });
      }
    }
    next();
  } catch {
    return res.status(401).json({ error: { code: 'INVALID_TOKEN', message: 'This token is not valid. Log in again.' } });
  }
};