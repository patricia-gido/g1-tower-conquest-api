const request = require('supertest');

describe('CORS (L)', () => {
  let app;

  beforeAll(() => {
    // I-set muna bago i-require yung app, kasi binabasa niya to pag nag-load
    process.env.CORS_ORIGINS = 'http://localhost:3000,https://example.com';
    jest.resetModules();
    app = require('../../src/app');
  });

  test('allowed origin gets Access-Control-Allow-Origin + credentials', async () => {
    const res = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'http://localhost:3000');

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  test('disallowed origin does NOT get Access-Control-Allow-Origin and never *', async () => {
    const res = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'https://evil.com');

    expect(res.headers['access-control-allow-origin']).toBeUndefined();
    expect(res.headers['access-control-allow-origin']).not.toBe('*');
  });

  test('preflight OPTIONS for allowed origin returns CORS headers', async () => {
    const res = await request(app)
      .options('/api/v1/health')
      .set('Origin', 'http://localhost:3000')
      .set('Access-Control-Request-Method', 'GET');

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000');
  });
});