const repo = require('../repositories/question.repository');
const setRepo = require('../repositories/question-set.repository');

function err(status, code, message) {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
}

function getHostId(user) {
  const raw = user?.id ?? user?.user_id ?? user?.host_id;
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'string') {
    const m = raw.match(/(\d+)$/);
    if (m) return parseInt(m[1], 10);
  }
  return 1;
}

async function checkOwner(setId, user) {
  const set = await setRepo.findById(setId);
  if (!set) throw err(404, 'QUESTION_SET_NOT_FOUND', 'Question set not found');
  if (set.host_id !== getHostId(user)) throw err(403, 'FORBIDDEN', 'You do not own this question set');
  return set;
}

async function create(setId, data, user) {
  await checkOwner(setId, user);
  const created = await repo.create(setId, {
    prompt: data.prompt || data.text,
    choices: data.choices || [],
  });
  return created;
}

async function list(setId, q = {}) {
  const set = await setRepo.findById(setId);
  if (!set) throw err(404, 'QUESTION_SET_NOT_FOUND', 'Question set not found');
  const { rows, count } = await repo.findAndCountAll(setId, q);
  const page = Number(q.page) || 1;
  const limit = Number(q.limit) || 10;
  return { rows, count, page, limit };
}

async function get(setId, id) {
  const set = await setRepo.findById(setId);
  if (!set) throw err(404, 'QUESTION_SET_NOT_FOUND', 'Question set not found');
  const q = await repo.findById(id);
  if (!q || String(q.set_id) !== String(setId)) {
    throw err(404, 'QUESTION_NOT_FOUND', 'Question not found');
  }
  return q;
}

async function update(setId, id, data, user) {
  await checkOwner(setId, user);
  const existing = await repo.findById(id);
  if (!existing || String(existing.set_id) !== String(setId)) {
    throw err(404, 'QUESTION_NOT_FOUND', 'Question not found');
  }
  const updated = await repo.update(id, {
    prompt: data.prompt || data.text,
    choices: data.choices,
  });
  return updated;
}

async function remove(setId, id, user) {
  await checkOwner(setId, user);
  const existing = await repo.findById(id);
  if (!existing || String(existing.set_id) !== String(setId)) {
    throw err(404, 'QUESTION_NOT_FOUND', 'Question not found');
  }
  await repo.remove(id);
}

module.exports = { create, list, get, update, remove };