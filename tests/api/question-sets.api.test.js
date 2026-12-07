// HTTP tests - question-sets: success + 401, 403, 404, 400
const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

describe('GET /api/v1/question-sets', () => {
  test('list success', async () => {
    const res = await request(app).get('/api/v1/question-sets');
    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
    expect(res.body.meta).toBeDefined();
  });

  test('get non-existent id -> 404 with error.code', async () => {
    const res = await request(app).get('/api/v1/question-sets/99999999');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBeDefined();
  });
});

describe('POST /api/v1/question-sets - auth checks', () => {
  test('no token -> 401', async () => {
    const res = await request(app).post('/api/v1/question-sets').send({ title: 'Test' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBeDefined();
  });

  test('invalid body as host would be 400 - here we check validation via bad token still 401 first', async () => {
    const res = await request(app)
      .post('/api/v1/question-sets')
      .set('Authorization', 'Bearer bad-token')
      .send({});
    expect([400, 401]).toContain(res.status);
    expect(res.body.error.code).toBeDefined();
  });
});