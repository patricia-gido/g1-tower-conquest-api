const authService = require('../services/auth.service');

async function register(req, res, next) {
  try {
    const result = await authService.register(req.body);
    return res.status(201).json(result);
  } catch (e) {
    return next(e);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    return res.json(result);
  } catch (e) {
    return next(e);
  }
}

// ETO YUNG NAWAWALA KANINA - YUNG PANG-GET /me!
// Kaya nag-crash yung auth.routes.js:9 mo!
async function me(req, res, next) {
  try {
    // FIXED: Yung token mo, sub lang yung meron, hindi id o user_id!
    // Kaya undefined yung userId dati, kaya nag-401!
    const userId = req.user?.id ?? req.user?.user_id ?? req.user?.sub;
    const result = await authService.getMe(userId);
    return res.json(result);
  } catch (e) {
    return next(e);
  }
}

// Alias lang para kahit anong pangalan yung gamitin ng routes mo, gumana pa rin
async function profile(req, res, next) {
  return me(req, res, next);
}

async function getMe(req, res, next) {
  return me(req, res, next);
}

async function getProfile(req, res, next) {
  return me(req, res, next);
}

module.exports = { register, login, me, profile, getMe, getProfile };