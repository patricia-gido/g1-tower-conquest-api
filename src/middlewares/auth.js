const { verifyToken } = require('../services/auth.service');

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '').trim();
  if (!token) {
    const e = new Error('No token');
    e.status = 401;
    e.code = 'NO_TOKEN';
    return next(e);
  }
  try {
    const decoded = verifyToken(token);
    // ETO YUNG IPAPASA SA session.service.js
    // decoded.id = numeric DB id, hal. 1, 2, 3
    req.user = decoded;
    return next();
  } catch (e) {
    e.status = 401;
    e.code = 'INVALID_TOKEN';
    return next(e);
  }
}

module.exports = auth;