// src/validators/auth.validator.js
// No zod version - same rules as spec, no install needed

function validateRegister(data = {}) {
  const errors = [];

  // school_id: allow upper + lower, para hindi matakpan yung password error
  if (!data.school_id || !/^[A-Za-z0-9-]+$/.test(data.school_id)) {
    errors.push('Invalid school_id');
  }

  if (!data.full_name || !data.full_name.trim() || data.full_name.trim().length > 100) {
    errors.push('Invalid full_name');
  }

  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.push('Invalid email');
  }

  // password length rule: min(8) - max 72
  if (!data.password || data.password.length < 8) {
    errors.push('Password must be at least 8 characters');
  } else if (data.password.length > 72) {
    errors.push('Password must be at most 72 characters');
  } else if (!/[A-Za-z]/.test(data.password) || !/[0-9]/.test(data.password)) {
    errors.push('Password must have letter and number');
  }

  return errors;
}

function validateLogin(data = {}) {
  const errors = [];
  if (!data.school_id) errors.push('school_id required');
  if (!data.password) errors.push('password required');
  return errors;
}

function validateRole(data = {}) {
  if (!['PLAYER', 'HOST', 'ADMIN'].includes(data.role)) return ['Invalid role'];
  return [];
}

module.exports = { validateRegister, validateLogin, validateRole };