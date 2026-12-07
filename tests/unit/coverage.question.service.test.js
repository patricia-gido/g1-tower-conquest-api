jest.mock('../../src/repositories/question.repository', () => ({
  create: jest.fn(async (setId, d) => ({ question_id: 1, set_id: setId, ...d })),
  findAndCountAll: jest.fn(async () => ({ rows: [{ question_id: 1 }], count: 1 })),
  findById: jest.fn(async (id) => (String(id) === '1' ? { question_id: 1, set_id: 1 } : null)),
  update: jest.fn(async (id, d) => ({ question_id: 1, set_id: 1, ...d })),
  remove: jest.fn(async () => true),
}));
jest.mock('../../src/repositories/question-set.repository', () => ({
  findById: jest.fn(async (id) => (String(id) === '1' ? { set_id: 1, host_id: 1 } : null)),
}));
const repo = require('../../src/repositories/question.repository');
const setRepo = require('../../src/repositories/question-set.repository');
const service = require('../../src/services/question.service');

test('question create works for owner', async () => {
  const r = await service.create(1, { prompt: 'Q?', choices: [] }, { user_id: 'host1' });
  expect(r.question_id).toBe(1);
});
test('question create throws 404 for missing set', async () => {
  await expect(service.create(999, { prompt: 'Q' }, { user_id: 'host1' })).rejects.toMatchObject({ status: 404 });
});
test('question create throws 403 for non-owner', async () => {
  await expect(service.create(1, { prompt: 'Q' }, { user_id: 'host2' })).rejects.toMatchObject({ status: 403 });
});
test('question list returns rows', async () => {
  const r = await service.list(1, { page: 1, limit: 10 });
  expect(r.count).toBe(1);
});
test('question list throws 404 for missing set', async () => {
  await expect(service.list(999)).rejects.toMatchObject({ status: 404 });
});
test('question get returns row', async () => {
  const r = await service.get(1, 1);
  expect(r.question_id).toBe(1);
});
test('question get throws 404 for wrong set', async () => {
  await expect(service.get(1, 999)).rejects.toMatchObject({ status: 404 });
});
test('question update works', async () => {
  const r = await service.update(1, 1, { prompt: 'New' }, { user_id: 'host1' });
  expect(r.prompt).toBe('New');
});
test('question update throws 404 for missing question', async () => {
  await expect(service.update(1, 999, { prompt: 'X' }, { user_id: 'host1' })).rejects.toMatchObject({ status: 404 });
});
test('question remove works', async () => {
  await service.remove(1, 1, { user_id: 'host1' });
  expect(repo.remove).toHaveBeenCalled();
});
test('question remove throws 403 for non-owner', async () => {
  await expect(service.remove(1, 1, { user_id: 'host2' })).rejects.toMatchObject({ status: 403 });
});