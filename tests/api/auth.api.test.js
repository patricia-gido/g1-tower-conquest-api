// HTTP tests - auth: success + 400, 401, 409 + check error.code
const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

function uniqueId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function makeUser(prefix) {
  const id = uniqueId(prefix);
  return {
    school_id: id,
    password: 'Test-1234',
    full_name: 'Test User',
    email: `${id.toLowerCase()}@test.com`,
  };
}

describe('POST /api/v1/auth/register + login', () => {
  test('register -> login success, returns token', async () => {
    const body = makeUser('S-TEST');
    const reg = await request(app).post('/api/v1/auth/register').send(body);
    expect([200, 201]).toContain(reg.status);

    const login = await request(app).post('/api/v1/auth/login').send({
      school_id: body.school_id,
      password: body.password,
    });
    expect(login.status).toBe(200);
    expect(login.body.token).toBeDefined();
  });

  test('register duplicate -> 409 with error.code', async () => {
    const body = makeUser('S-DUP');
    await request(app).post('/api/v1/auth/register').send(body);
    const res = await request(app).post('/api/v1/auth/register').send(body);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('USER_EXISTS');
  });

  test('register missing fields -> 400 with error.code', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({});
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBeDefined();
  });

  test('login wrong password vs non-existent user -> same 401 error.code', async () => {
    const body = makeUser('S-LOGIN');
    await request(app).post('/api/v1/auth/register').send(body);

    const wrongPass = await request(app).post('/api/v1/auth/login').send({
      school_id: body.school_id, password: 'Wrong-1234',
    });
    const noUser = await request(app).post('/api/v1/auth/login').send({
      school_id: uniqueId('S-NOUSER'), password: 'Wrong-1234',
    });

    expect(wrongPass.status).toBe(401);
    expect(noUser.status).toBe(401);
    expect(wrongPass.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(noUser.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(wrongPass.body.error.code).toBe(noUser.body.error.code);
  });

  test('login missing fields -> 400', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBeDefined();
  });

  test('GET /me without token -> 401', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBeDefined();
  });
});