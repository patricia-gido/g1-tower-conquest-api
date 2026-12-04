const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sequelize } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '7d';

function err(status, code, message) {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
}

// AYOS NA TO - yung id dito ay yung NUMERIC id sa DB: 1, 2, 3
// HINDI school_id na "HOST001" o "PLAYER001"
function signToken(user) {
  return jwt.sign(
    {
      id: user.id, // <-- ETO! Numeric DB id! Hindi school_id!
      school_id: user.school_id, // pwede mo pa rin isama for display, pero hindi to yung gagamitin sa getUserId
      role: user.role || 'PLAYER',
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
}

async function register(data) {
  const { school_id, password, name, role } = data;
  if (!school_id || !password) throw err(400, 'VALIDATION_ERROR', 'school_id and password are required');

  const [existing] = await sequelize.query(
    `SELECT id FROM users WHERE school_id = $1 LIMIT 1`,
    { bind: [school_id] }
  );
  if (existing[0]) throw err(409, 'USER_EXISTS', 'User already exists');

  const hash = await bcrypt.hash(password, 10);

  const [rows] = await sequelize.query(
    `INSERT INTO users (school_id, password_hash, name, role, created_at, updated_at) VALUES ($1,$2,$3,$4,NOW(),NOW()) RETURNING id, school_id, name, role`,
    { bind: [school_id, hash, name || school_id, role || 'PLAYER'] }
  );

  const user = rows[0];
  const token = signToken(user);

  return {
    user: { id: user.id, school_id: user.school_id, name: user.name, role: user.role },
    token,
  };
}

async function login(data) {
  const { school_id, password } = data;
  if (!school_id || !password) throw err(400, 'VALIDATION_ERROR', 'school_id and password are required');

  const [rows] = await sequelize.query(
    `SELECT * FROM users WHERE school_id = $1 LIMIT 1`,
    { bind: [school_id] }
  );
  const user = rows[0];
  if (!user) throw err(401, 'INVALID_CREDENTIALS', 'Invalid school_id or password');

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) throw err(401, 'INVALID_CREDENTIALS', 'Invalid school_id or password');

  const token = signToken(user);

  return {
    user: { id: user.id, school_id: user.school_id, name: user.name, role: user.role },
    token,
  };
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { register, login, verifyToken, signToken };