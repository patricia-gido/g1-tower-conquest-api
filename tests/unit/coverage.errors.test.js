// M4 - Coverage for health.service + app-error
jest.mock('../../src/repositories/health.repository');
const healthRepository = require('../../src/repositories/health.repository');
const healthService = require('../../src/services/health.service');
const { AppError, badRequest, unauthorized, forbidden, notFound, conflict } = require('../../src/errors/app-error');

describe('health.service', () => {
  test('returns up when db pings', async () => {
    healthRepository.ping.mockResolvedValueOnce(true);
    await expect(healthService.checkDatabase()).resolves.toBe('up');
  });
  test('returns down when db throws', async () => {
    healthRepository.ping.mockRejectedValueOnce(new Error('db down'));
    await expect(healthService.checkDatabase()).resolves.toBe('down');
  });
});

describe('app-error helpers', () => {
  test('AppError carries status, code, message, details', () => {
    const err = new AppError(400, 'BAD', 'oops', { field: 'x' });
    expect(err.status).toBe(400);
    expect(err.code).toBe('BAD');
    expect(err.message).toBe('oops');
    expect(err.details).toEqual({ field: 'x' });
    expect(err.name).toBe('AppError');
  });
  test('badRequest', () => {
    const err = badRequest('VALIDATION_FAILED', 'bad input');
    expect(err.status).toBe(400);
    expect(err.code).toBe('VALIDATION_FAILED');
  });
  test('unauthorized defaults', () => {
    const err = unauthorized();
    expect(err.status).toBe(401);
    expect(err.code).toBe('AUTH_REQUIRED');
  });
  test('unauthorized custom', () => {
    const err = unauthorized('nope', 'CUSTOM');
    expect(err.code).toBe('CUSTOM');
  });
  test('forbidden', () => {
    const err = forbidden();
    expect(err.status).toBe(403);
    expect(err.code).toBe('FORBIDDEN');
  });
  test('notFound', () => {
    const err = notFound('NOT_FOUND', 'missing');
    expect(err.status).toBe(404);
  });
  test('conflict', () => {
    const err = conflict('CONFLICT', 'exists');
    expect(err.status).toBe(409);
  });
});