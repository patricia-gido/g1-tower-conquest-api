const service = require('../../src/services/question-set.service');
jest.mock('../../src/repositories/question-set.repository', () => ({
  create: jest.fn(async (d) => ({ set_id: 1, ...d })),
  findAll: jest.fn(async () => [{ set_id: 1 }]),
  findById: jest.fn(async (id) => (String(id) === '1' ? { set_id: 1, host_id: 1, title: 'T' } : null)),
  update: jest.fn(async (id, d) => ({ set_id: 1, ...d })),
  remove: jest.fn(async () => true),
}));
const repo = require('../../src/repositories/question-set.repository');

test('create maps host1 to host_id 1', async () => {
  const r = await service.create({ title: 'T' }, { user_id: 'host1' });
  expect(r.host_id).toBe(1);
});
test('create works with numeric id and defaults', async () => {
  const r = await service.create({ title: 'T' }, { id: 2 });
  expect(r.host_id).toBe(2);
  expect(r.subject).toBe(null);
  expect(r.is_public).toBe(false);
});
test('create falls back to host 1 with no user', async () => {
  const r = await service.create({ title: 'T' }, null);
  expect(r.host_id).toBe(1);
});
test('list returns all', async () => {
  const r = await service.list();
  expect(r).toHaveLength(1);
});
test('get returns row when found', async () => {
  const r = await service.get(1);
  expect(r.set_id).toBe(1);
});
test('get throws 404 for UUID without hitting DB', async () => {
  jest.clearAllMocks();
  await expect(service.get('00000000-0000-0000-0000-000000000000')).rejects.toMatchObject({ status: 404 });
  expect(repo.findById).not.toHaveBeenCalled();
});
test('get throws 404 when missing', async () => {
  await expect(service.get(999)).rejects.toMatchObject({ status: 404 });
});
test('update succeeds for owner', async () => {
  const r = await service.update(1, { title: 'X', subject: 'Math', is_public: true }, { user_id: 'host1' });
  expect(r.title).toBe('X');
});
test('update throws 404 for UUID', async () => {
  await expect(service.update('00000000-0000-0000-0000-000000000000', { title: 'X' }, { user_id: 'host1' })).rejects.toMatchObject({ status: 404 });
});
test('update throws 404 when missing', async () => {
  await expect(service.update(999, { title: 'X' }, { user_id: 'host1' })).rejects.toMatchObject({ status: 404 });
});
test('update throws 403 when not owner', async () => {
  await expect(service.update(1, { title: 'X' }, { user_id: 'host2' })).rejects.toMatchObject({ status: 403 });
});
test('remove works for owner', async () => {
  await service.remove(1, { user_id: 'host1' });
  expect(repo.remove).toHaveBeenCalled();
});
test('remove throws 404 for UUID', async () => {
  await expect(service.remove('00000000-0000-0000-0000-000000000000', { user_id: 'host1' })).rejects.toMatchObject({ status: 404 });
});
test('remove throws 403 when not owner', async () => {
  await expect(service.remove(1, { user_id: 'host2' })).rejects.toMatchObject({ status: 403 });
});