const bcrypt = require('bcryptjs');
const userRepo = require('../repositories/user.repository');
const { sign, verify } = require('../utils/jwt');

function err(status, code, message) {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
}

function sanitize(user) {
  if (!user) return null;
  const u = user.toJSON ? user.toJSON() : user;
  const { password_hash, password, ...rest } = u;
  return {
    ...rest,
    name: rest.full_name || rest.username,
    full_name: rest.full_name,
  };
}

function isWeakPassword(password) {
  if (!password || password.length < 8 || password.length > 72) return true;
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return true;
  return false;
}

async function register(data) {
  const { school_id, email } = data || {};
  const fullName = data.full_name || data.name || school_id;
  const password = data.password;
  const username = data.username || fullName || school_id;

  if (!school_id || !password) throw err(400, 'VALIDATION_ERROR', 'school_id and password are required');
  if (isWeakPassword(password)) throw err(400, 'VALIDATION_ERROR', 'Password must be at least 8 characters with letter and number');

  const existing = await userRepo.findBySchoolId(school_id);
  if (existing) throw err(409, 'USER_EXISTS', 'User already exists');

  const hash = await bcrypt.hash(password, 10);

  // Laging PLAYER kahit ADMIN yung hiningi!
  const created = await userRepo.create({
    user_id: school_id,
    username,
    school_id,
    full_name: fullName,
    email: email || null,
    password_hash: hash,
    role: 'PLAYER',
  });

  const user = sanitize(created);
  const token = sign({ user_id: user.user_id || school_id, role: 'PLAYER' });
  return { user, token };
}

async function login(schoolIdOrData, passwordArg) {
  let school_id;
  let password;
  if (typeof schoolIdOrData === 'object' && schoolIdOrData !== null) {
    school_id = schoolIdOrData.school_id;
    password = schoolIdOrData.password;
  } else {
    school_id = schoolIdOrData;
    password = passwordArg;
  }

  if (!school_id || !password) throw err(400, 'VALIDATION_ERROR', 'school_id and password are required');

  const user = await userRepo.findForLogin(school_id);
  if (!user) throw err(401, 'INVALID_CREDENTIALS', 'Invalid school_id or password');

  const raw = user.toJSON ? user.toJSON() : user;
  const ok = await bcrypt.compare(password, raw.password_hash || '');
  if (!ok) throw err(401, 'INVALID_CREDENTIALS', 'Invalid school_id or password');

  const clean = sanitize(raw);
  const token = sign({ user_id: raw.user_id || raw.school_id, role: raw.role || 'PLAYER' });
  return { user: clean, token };
}

async function me(userId) {
  if (!userId) return null;
  const user = await userRepo.findById(userId);
  if (!user) return null;
  return sanitize(user);
}

async function getMe(userId) {
  const user = await me(userId);
  if (!user) throw err(401, 'UNAUTHORIZED', 'User not found');
  return { user };
}

function verifyToken(token) {
  return verify(token);
}

function signToken(user) {
  return sign(user);
}

module.exports = { register, login, verifyToken, signToken, getMe, me };