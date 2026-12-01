const repo = require('../repositories/question.repository');
const setRepo = require('../repositories/question-set.repository');
const { GameSession, GameSettings, sequelize } = require('../models');

function notFound(code, msg) {
  const err = new Error(msg); err.status = 404; err.code = code; return err;
}
function forbidden() {
  const err = new Error('Forbidden: you do not own this question set'); err.status = 403; err.code = 'FORBIDDEN'; return err;
}
function frozen() {
  const err = new Error('Question set is frozen: already used by a game'); err.status = 409; err.code = 'QUESTION_SET_FROZEN'; return err;
}
function isUuid(id) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id));
}
function getHostId(user) {
  const raw = user?.id ?? user?.user_id ?? user?.host_id;
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string') { const m = raw.match(/(\d+)$/); if (m) return parseInt(m[1], 10); }
  return 1;
}

// Frozen check: kung may game na gumamit ng set na to, frozen na
async function assertNotFrozen(setId) {
  try {
    // Subukan kung may GameSession na may set_id / question_set_id
    const modelsToCheck = [];
    if (GameSession) modelsToCheck.push(GameSession);
    if (GameSettings) modelsToCheck.push(GameSettings);

    for (const M of modelsToCheck) {
      const attrs = Object.keys(M.getAttributes ? M.getAttributes() : {});
      const col = attrs.find((a) => ['set_id', 'question_set_id', 'questionSetId'].includes(a));
      if (!col) continue;
      const found = await M.findOne({ where: { [col]: setId } });
      if (found) throw frozen();
    }
  } catch (e) {
    if (e.status === 409) throw e;
    // Kung walang ganung column, hindi frozen - tuloy lang
  }
}

async function checkSet(setId, user) {
  if (isUuid(setId)) throw notFound('QUESTION_SET_NOT_FOUND', 'Question set not found');
  const set = await setRepo.findById(setId);
  if (!set) throw notFound('QUESTION_SET_NOT_FOUND', 'Question set not found');
  if (set.host_id !== getHostId(user)) throw forbidden();
  return set;
}

async function create(setId, data, user) {
  await checkSet(setId, user);
  await assertNotFrozen(setId);
  return repo.create(setId, data);
}
async function list(setId, query = {}) {
  if (isUuid(setId)) throw notFound('QUESTION_SET_NOT_FOUND', 'Question set not found');
  const set = await setRepo.findById(setId);
  if (!set) throw notFound('QUESTION_SET_NOT_FOUND', 'Question set not found');
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const sort = query.sort || 'created_at';
  const order = query.order || 'desc';
  const search = query.search || '';
  const { rows, count } = await repo.findAndCountAll(setId, { page, limit, sort, order, search });
  return { rows, count, page, limit };
}
async function get(setId, id) {
  if (isUuid(setId) || isUuid(id)) throw notFound('QUESTION_NOT_FOUND', 'Question not found');
  const set = await setRepo.findById(setId);
  if (!set) throw notFound('QUESTION_SET_NOT_FOUND', 'Question set not found');
  const row = await repo.findById(id);
  if (!row || String(row.set_id) !== String(setId)) throw notFound('QUESTION_NOT_FOUND', 'Question not found');
  return row;
}
async function update(setId, id, data, user) {
  await checkSet(setId, user);
  await assertNotFrozen(setId);
  if (isUuid(id)) throw notFound('QUESTION_NOT_FOUND', 'Question not found');
  const existing = await repo.findById(id);
  if (!existing || String(existing.set_id) !== String(setId)) throw notFound('QUESTION_NOT_FOUND', 'Question not found');
  const row = await repo.update(id, data);
  if (!row) throw notFound('QUESTION_NOT_FOUND', 'Question not found');
  return row;
}
async function remove(setId, id, user) {
  await checkSet(setId, user);
  await assertNotFrozen(setId);
  if (isUuid(id)) throw notFound('QUESTION_NOT_FOUND', 'Question not found');
  const existing = await repo.findById(id);
  if (!existing || String(existing.set_id) !== String(setId)) throw notFound('QUESTION_NOT_FOUND', 'Question not found');
  const ok = await repo.remove(id);
  if (!ok) throw notFound('QUESTION_NOT_FOUND', 'Question not found');
}

module.exports = { create, list, get, update, remove };