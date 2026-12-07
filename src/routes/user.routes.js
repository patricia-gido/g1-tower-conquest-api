const express = require('express');
const router = express.Router();
const { User } = require('../models');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');

router.get('/', auth, requireAdmin, async (req, res) => {
  const users = await User.findAll({ attributes: { exclude: ['password_hash'] } });
  res.json({ users });
});

router.get('/:id', auth, requireAdmin, async (req, res) => {
  const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password_hash'] } });
  if (!user) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found' } });
  res.json({ user });
});

router.put('/:id', auth, requireAdmin, async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found' } });
  if (req.body.role && String(req.user.user_id) === String(user.user_id) && req.body.role !== user.role) {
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