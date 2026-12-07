let sessionRow = null;
let playerRow = null;
let choiceRow = null;
let answerRow = null;
let questionRow = null;

const mockQuery = jest.fn(async (sql) => {
  if (sql.includes('INSERT INTO sessions')) return [[{ session_id: 1, host_id: 1, set_id: 1, join_pin: '123456', status: 'LOBBY', current_position: 0 }]];
  if (sql.includes('SELECT * FROM sessions')) return [[sessionRow]];
  if (sql.includes('INSERT INTO players')) return [[{ player_id: 5 }]];
  if (sql.includes('SELECT * FROM players')) return [[playerRow]];
  if (sql.includes("UPDATE sessions SET status='RUNNING'")) return [[{ ...sessionRow, status: 'RUNNING', current_position: 1 }]];
  if (sql.includes('SELECT COALESCE(MAX(position)')) return [[{ m: 3 }]];
  if (sql.includes('UPDATE sessions SET current_position')) return [[{ ...sessionRow, status: 'RUNNING', current_position: 2 }]];
  if (sql.includes("UPDATE sessions SET status='CLOSED'")) return [[{ ...sessionRow, status: 'CLOSED' }]];
  if (sql.includes('SELECT * FROM questions WHERE set_id')) return [[questionRow]];
  if (sql.includes('SELECT choice_id, text')) return [[{ choice_id: 1, text: 'A' }]];
  if (sql.includes('SELECT * FROM choices WHERE choice_id')) return [[choiceRow]];
  if (sql.includes('SELECT * FROM answers')) return [[answerRow]];
  if (sql.includes('INSERT INTO answers')) return [[{ answer_id: 1, player_id: 5, question_id: 10, choice_id: 1, is_correct: true, points: 900, elapsed_ms: 100 }]];
  if (sql.includes('FROM players p LEFT JOIN')) return [[{ player_id: 5, user_id: 2, username: 'ana', total_points: 100, answered: 1 }]];
  return [[null]];
});

jest.mock('../../src/models', () => ({ sequelize: { query: (...args) => mockQuery(...args) } }));
const service = require('../../src/services/session.service');
beforeEach(() => {
  jest.clearAllMocks();
  sessionRow = { session_id: 1, host_id: 1, set_id: 1, join_pin: '123456', status: 'LOBBY', current_position: 0, question_started_at: new Date().toISOString() };
  playerRow = null; choiceRow = null; answerRow = null;
  questionRow = { question_id: 10, set_id: 1, position: 1, prompt: 'Q?', base_points: 1000, time_limit_ms: 20000 };
});

test('session create', async () => {
  const r = await service.create({ question_set_id: 1 }, { user_id: 'host1' });
  expect(r.status).toBe('LOBBY');
  expect(r.join_pin).toBe('123456');
});
test('session join new player', async () => {
  const r = await service.join('123456', { user_id: 'host2' });
  expect(r.joined).toBe(true);
});
test('session join returns existing player', async () => {
  playerRow = { player_id: 5 };
  const r = await service.join('123456', { user_id: 'host2' });
  expect(r.player_id).toBe(5);
});
test('session join throws 404', async () => {
  sessionRow = null;
  await expect(service.join('000000', { user_id: 'host2' })).rejects.toMatchObject({ status: 404 });
});
test('session join throws 409 if already started', async () => {
  sessionRow.status = 'RUNNING';
  await expect(service.join('123456', { user_id: 'host2' })).rejects.toMatchObject({ status: 409 });
});
test('session join throws 409 if host', async () => {
  await expect(service.join('123456', { user_id: 'host1' })).rejects.toMatchObject({ status: 409 });
});
test('session patch RUNNING', async () => {
  const r = await service.patch('123456', { status: 'RUNNING' }, { user_id: 'host1' });
  expect(r.status).toBe('RUNNING');
});
test('session patch NEXT', async () => {
  sessionRow.status = 'RUNNING'; sessionRow.current_position = 1;
  const r = await service.patch('123456', { status: 'NEXT' }, { user_id: 'host1' });
  expect(r.current_position).toBe(2);
});
test('session patch CLOSED', async () => {
  sessionRow.status = 'RUNNING';
  const r = await service.patch('123456', { status: 'CLOSED' }, { user_id: 'host1' });
  expect(r.status).toBe('CLOSED');
});
test('session patch throws 403 for non-host', async () => {
  await expect(service.patch('123456', { status: 'RUNNING' }, { user_id: 'host2' })).rejects.toMatchObject({ status: 403 });
});
test('session patch throws 409 invalid transition', async () => {
  await expect(service.patch('123456', { status: 'NEXT' }, { user_id: 'host1' })).rejects.toMatchObject({ status: 409 });
});
test('session getQuestion', async () => {
  sessionRow.status = 'RUNNING'; sessionRow.current_position = 1;
  const r = await service.getQuestion('123456', { user_id: 'host2' });
  expect(r.question_id).toBe(10);
  expect(r.choices).toHaveLength(1);
});
test('session getQuestion throws 409 if not running', async () => {
  await expect(service.getQuestion('123456', {})).rejects.toMatchObject({ status: 409 });
});
test('session answer correct', async () => {
  sessionRow.status = 'RUNNING'; sessionRow.current_position = 1;
  playerRow = { player_id: 5 };
  choiceRow = { choice_id: 1, question_id: 10, is_correct: true };
  const r = await service.answer('123456', { question_id: 10, choice_id: 1 }, { user_id: 'host2' });
  expect(r.is_correct).toBe(true);
});
test('session answer throws 403 if not seated', async () => {
  sessionRow.status = 'RUNNING';
  playerRow = null;
  await expect(service.answer('123456', { question_id: 10, choice_id: 1 }, { user_id: 'host2' })).rejects.toMatchObject({ status: 403 });
});
test('session answer throws 409 if already answered', async () => {
  sessionRow.status = 'RUNNING';
  playerRow = { player_id: 5 };
  choiceRow = { choice_id: 1, question_id: 10, is_correct: true };
  answerRow = { answer_id: 1 };
  await expect(service.answer('123456', { question_id: 10, choice_id: 1 }, { user_id: 'host2' })).rejects.toMatchObject({ status: 409 });
});
test('session answer throws 400 for wrong choice', async () => {
  sessionRow.status = 'RUNNING';
  playerRow = { player_id: 5 };
  choiceRow = { choice_id: 1, question_id: 99, is_correct: true };
  await expect(service.answer('123456', { question_id: 10, choice_id: 1 }, { user_id: 'host2' })).rejects.toMatchObject({ status: 400 });
});
test('session leaderboard', async () => {
  const r = await service.leaderboard('123456', 10);
  expect(r.leaderboard[0].total_points).toBe(100);
  expect(r.leaderboard[0].rank).toBe(1);
});
test('session leaderboard throws 404', async () => {
  sessionRow = null;
  await expect(service.leaderboard('000000')).rejects.toMatchObject({ status: 404 });
});