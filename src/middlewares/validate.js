const { validationResult, matchedData } = require('express-validator');

function runMiddleware(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: errors.array().map(e => e.msg).join(', ') } });
  }
  try { req.validated = matchedData(req, { locations: ['body'] }); } catch { req.validated = req.body; }
  if (!req.validated || Object.keys(req.validated).length === 0) req.validated = req.body;
  next();
}

// Dual-mode: validate(fn) sa auth, validate lang sa question-sets
module.exports = (...args) => {
  // validate(req, res, next) — ginamit bilang middleware
  if (args.length >= 2 && args[0] && typeof args[0] === 'object' && args[0].method) {
    return runMiddleware(args[0], args[1], args[2]);
  }
  // validate(fn) — ginamit bilang factory sa auth.routes.js
  if (args.length === 1 && typeof args[0] === 'function') {
    const fn = args[0];
    return (req, res, next) => {
      const errors = fn(req.body);
      if (errors && errors.length) {
        return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: errors.join(', ') } });
      }
      req.validated = req.body;
      next();
    };
  }
  // fallback: validate lang
  return runMiddleware;
};