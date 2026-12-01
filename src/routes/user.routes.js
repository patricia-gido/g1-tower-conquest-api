const express = require('express');
const router = express.Router();
const { User } = require('../models');
const currentUser = require('../middlewares/current-user');

const requireAdmin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'No token' } });
  const role = String(req.user?.role || '').toLowerCase();
  if (role === 'admin' || role === 'host') return next();
  return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin only' } });
};

router.get('/', currentUser, requireAdmin, async (req, res) => {
  const users = await User.findAll({ attributes: { exclude: ['password_hash'] } });
  res.json({ users });
});

router.get('/:id', currentUser, requireAdmin, async (req, res) => {
  const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password_hash'] } });
  if (!user) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found' } });
  res.json({ user });
});

router.put('/:id', currentUser, requireAdmin, async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found' } });
  if (req.body.role && String(req.user.user_id) === String(user.user_id) && String(req.body.role).toLowerCase() !== String(user.role).toLowerCase()) {
    return res.status(409).json({ error: { code: 'CONFLICT', message: 'Admin cannot change own role' } });
  }
  if (req.body.full_name) user.full_name = req.body.full_name;
  if (req.body.role && String(req.user.user_id) !== String(user.user_id)) user.role = req.body.role;
  await user.save();
  const out = user.toJSON();
  delete out.password_hash;
  res.json({ user: out });
});

module.exports = router;