const { validateRegister, validateLogin, validateRole } = require('../../src/validators/auth.validator');

test('validateRegister catches bad email and weak password', () => {
  expect(validateRegister({ school_id: 'S1', full_name: 'Ana', email: 'bad', password: 'short' }).length).toBeGreaterThan(0);
});

test('validateRegister passes good data', () => {
  expect(validateRegister({ school_id: 'S1', full_name: 'Ana', email: 'a@x.com', password: 'Password123' })).toEqual([]);
});

test('validateRegister rejects too long password', () => {
  expect(validateRegister({ school_id: 'S1', full_name: 'Ana', email: 'a@x.com', password: 'a'.repeat(73) }).length).toBeGreaterThan(0);
});

test('validateLogin requires fields', () => {
  expect(validateLogin({}).length).toBe(2);
  expect(validateLogin({ school_id: 'S1', password: 'x' })).toEqual([]);
});

test('validateRole only allows PLAYER HOST ADMIN', () => {
  expect(validateRole({ role: 'PLAYER' })).toEqual([]);
  expect(validateRole({ role: 'SUPER' }).length).toBe(1);
});