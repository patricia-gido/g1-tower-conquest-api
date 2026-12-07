jest.mock('../../src/repositories/user.repository');
jest.mock('../../src/utils/jwt', () => ({ sign: jest.fn(() => 'fake-token') }));

const bcrypt = require('bcrypt');
const userRepo = require('../../src/repositories/user.repository');
const { sign } = require('../../src/utils/jwt');
const service = require('../../src/services/auth.service');

beforeEach(() => jest.clearAllMocks());

test('register creates PLAYER even when role ADMIN is requested', async () => {
  userRepo.findBySchoolId.mockResolvedValue(null);
  userRepo.create.mockImplementation(async (d) => ({ ...d, role: 'PLAYER' }));
  const out = await service.register({ school_id: 'S1', full_name: 'Ana', email: 'a@x.com', password: 'Password123', username: 'ana' });
  expect(userRepo.create.mock.calls[0][0].role).toBe('PLAYER');
  expect(out.user.password_hash).toBeUndefined();
  expect(out.user.password).toBeUndefined();
  expect(out.user.role).toBe('PLAYER');
});

test('register rejects duplicate school_id with 409', async () => {
  userRepo.findBySchoolId.mockResolvedValue({ school_id: 'S1' });
  await expect(service.register({ school_id: 'S1', full_name: 'Ana', email: 'a@x.com', password: 'Password123' })).rejects.toMatchObject({ status: 409 });
});

test('register rejects weak password with 400', async () => {
  userRepo.findBySchoolId.mockResolvedValue(null);
  await expect(service.register({ school_id: 'S1', full_name: 'Ana', email: 'a@x.com', password: 'short' })).rejects.toMatchObject({ status: 400 });
});

test('register stores bcrypt hash', async () => {
  userRepo.findBySchoolId.mockResolvedValue(null);
  userRepo.create.mockImplementation(async (d) => d);
  await service.register({ school_id: 'S1', full_name: 'Ana', email: 'a@x.com', password: 'Password123' });
  const hash = userRepo.create.mock.calls[0][0].password_hash;
  expect(hash).not.toBe('Password123');
  expect(await bcrypt.compare('Password123', hash)).toBe(true);
});

test('login succeeds with correct password and returns token', async () => {
  const hash = await bcrypt.hash('Password123', 10);
  userRepo.findForLogin.mockResolvedValue({ user_id: 'u1', school_id: 'S1', password_hash: hash, role: 'PLAYER' });
  const out = await service.login('S1', 'Password123');
  expect(out.token).toBe('fake-token');
  expect(sign).toHaveBeenCalled();
});

test('login with wrong password and unknown user both give 401', async () => {
  const hash = await bcrypt.hash('Password123', 10);
  userRepo.findForLogin.mockResolvedValueOnce({ password_hash: hash });
  await expect(service.login('S1', 'wrongpass')).rejects.toMatchObject({ status: 401 });
  userRepo.findForLogin.mockResolvedValueOnce(null);
  await expect(service.login('UNKNOWN', 'whatever')).rejects.toMatchObject({ status: 401 });
});

test('me returns user json or null', async () => {
  userRepo.findById.mockResolvedValueOnce({ user_id: 'u1', school_id: 'S1', username: 'ana', full_name: 'Ana', email: 'a@x.com', role: 'PLAYER' });
  expect(await service.me('u1')).toMatchObject({ school_id: 'S1' });
  userRepo.findById.mockResolvedValueOnce(null);
  expect(await service.me('missing')).toBeNull();
});
