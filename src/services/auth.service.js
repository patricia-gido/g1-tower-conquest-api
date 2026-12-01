const bcrypt = require('bcrypt');
const { randomUUID } = require('crypto');
const userRepo = require('../repositories/user.repository');
const { sign } = require('../utils/jwt');

function toJson(user) {
  return {
    user_id: user.user_id,
    school_id: user.school_id,
    username: user.username,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
  };
}

async function register({ school_id, full_name, email, password, username }) {
  const existing = await userRepo.findBySchoolId(school_id);
  if (existing) {
    const err = new Error('School ID already exists');
    err.status = 409;
    err.code = 'DUPLICATE_SCHOOL_ID';
    throw err;
  }
  if (!password || password.length < 8 || password.length > 72) {
    const err = new Error('Password must be 8-72 characters');
    err.status = 400;
    err.code = 'WEAK_PASSWORD';
    throw err;
  }
  const password_hash = await bcrypt.hash(password, 10);
  const user = await userRepo.create({
    user_id: randomUUID(),
    school_id,
    username: username || school_id,
    full_name: full_name || username || school_id,
    email: email || `${school_id}@example.com`,
    password_hash,
    role: 'PLAYER',
  });
  return toJson(user);
}

async function login(school_id, password) {
  const user = await userRepo.findForLogin(school_id);
  if (!user) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    err.code = 'UNAUTHORIZED';
    throw err;
  }
  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    err.code = 'UNAUTHORIZED';
    throw err;
  }
  const token = sign(user);
  return { token, token_type: 'Bearer', expires_in: 3600, user: toJson(user) };
}

async function me(user_id) {
  const user = await userRepo.findById(user_id);
  if (!user) return null;
  return toJson(user);
}

module.exports = { register, login, me, getMe: me };