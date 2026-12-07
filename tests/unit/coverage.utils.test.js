// M4 - Coverage for pure utils: scoring, paginate, password, jwt
const { pointsFor } = require('../../src/utils/scoring');
const { toOffset, envelope } = require('../../src/utils/paginate');
const password = require('../../src/security/password');
const jwtUtil = require('../../src/utils/jwt');

describe('scoring.pointsFor - M3 spec cases', () => {
  test('0ms - full base points', () => {
    expect(pointsFor({ basePoints: 100, timeLimitMs: 10000, elapsedMs: 0, isCorrect: true })).toBe(100);
  });
  test('at limit - half points', () => {
    expect(pointsFor({ basePoints: 100, timeLimitMs: 10000, elapsedMs: 10000, isCorrect: true })).toBe(50);
  });
  test('half-way - 75 points', () => {
    expect(pointsFor({ basePoints: 100, timeLimitMs: 10000, elapsedMs: 5000, isCorrect: true })).toBe(75);
  });
  test('wrong answer - 0', () => {
    expect(pointsFor({ basePoints: 100, timeLimitMs: 10000, elapsedMs: 0, isCorrect: false })).toBe(0);
  });
  test('1ms late - 0', () => {
    expect(pointsFor({ basePoints: 100, timeLimitMs: 10000, elapsedMs: 10001, isCorrect: true })).toBe(0);
  });
  test('negative elapsed - treated as 0', () => {
    expect(pointsFor({ basePoints: 100, timeLimitMs: 10000, elapsedMs: -500, isCorrect: true })).toBe(100);
  });
});

describe('paginate', () => {
  test('toOffset page 2 limit 10', () => {
    expect(toOffset({ page: 2, limit: 10 })).toEqual({ limit: 10, offset: 10 });
  });
  test('toOffset defaults', () => {
    expect(toOffset({})).toEqual({ limit: 10, offset: 0 });
  });
  test('envelope builds meta', () => {
    expect(envelope([{ id: 1 }], 23, { page: 2, limit: 10 })).toEqual({
      data: [{ id: 1 }],
      meta: { page: 2, limit: 10, total: 23, pages: 3 },
    });
  });
});

describe('password', () => {
  test('hash and matches true', async () => {
    const hash = await password.hash('secret123');
    expect(await password.matches('secret123', hash)).toBe(true);
    expect(await password.matches('wrong', hash)).toBe(false);
  });
  test('matches returns false for empty', async () => {
    expect(await password.matches('', 'hash')).toBe(false);
    expect(await password.matches('pass', '')).toBe(false);
    expect(await password.matches(null, null)).toBe(false);
  });
});

describe('jwt', () => {
  test('sign and verify roundtrip', () => {
    const token = jwtUtil.sign({ user_id: 123, role: 'student' });
    const decoded = jwtUtil.verify(token);
    expect(decoded.sub).toBe('123');
    expect(decoded.role).toBe('student');
  });
  test('verify throws on bad token', () => {
    expect(() => jwtUtil.verify('bad.token.here')).toThrow();
  });
});