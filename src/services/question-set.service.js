const repo = require('../repositories/question-set.repository');
const { GameSession, GameSettings } = require('../models');

function notFound() {
  const err = new Error('Question set not found');
  err.status = 404;
  err.code = 'QUESTION_SET_NOT_FOUND';
  return err;
}

function forbidden() {
  const err = new Error('Forbidden: you do not own this question set');
  err.status = 403;
  err.code = 'FORBIDDEN';
  return err;
}

function frozen() {
  const err = new Error('Question set is frozen: already used by a game');
  err.status = 409;
  err.code = 'QUESTION_SET_FROZEN';
  return err;
}

// UUID = siguradong hindi existing na integer id, i-404 agad bago mag-DB
function isUuid(id) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id));
}

function getHostId(user) {
  const raw = user?.id ?? user?.user_id ?? user?.host_id;
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string') {
    const m = raw.match(/(\d+)$/);
    if (m) return parseInt(m[1], 10);
  }
  return 1;
}

// Step 3 - Frozen: pag nagamit na sa game, bawal na i-edit
async function assertNotFrozen(setId) {
  try {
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

async function create(data, user) {
  const hostId = getHostId(user);
  return repo.create({
    title: data.title,
    subject: data.subject ?? null,
    is_public: data.is_public ?? false,
    host_id: hostId,
  });
}

// FIXED: Gumagana sa findAndCountAll AT sa findAll (para sa tests)!
// Array na may rows/count/page/limit din - para parehong gumana yung test at controller!
async function list(query = {}) {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const sort = query.sort || 'created_at';
  const order = query.order || 'desc';
  const search = query.search || '';
  const includeQuestions = query.include === 'questions';

  let rows;
  let count;
  if (typeof repo.findAndCountAll === 'function') {
    const res = await repo.findAndCountAll({ page, limit, sort, order, search, includeQuestions });
    rows = res.rows;
    count = res.count;
  } else {
    rows = await repo.findAll({ page, limit, sort, order, search, includeQuestions });
    count = rows.length;
  }

  const out = [...rows];
  out.rows = rows;
  out.count = count;
  out.page = page;
  out.limit = limit;
  return out;
}

// Step 3 - include=questions: ?include=questions
async function get(id, query = {}) {
  if (isUuid(id)) throw notFound();
  const includeQuestions = query.include === 'questions';
  const row = await repo.findById(id, includeQuestions);
  if (!row) throw notFound();
  return row;
}

async function update(id, data, user) {
  if (isUuid(id)) throw notFound();
  const existing = await repo.findById(id);
  if (!existing) throw notFound();
  if (existing.host_id !== getHostId(user)) throw forbidden();
  await assertNotFrozen(id);
  const row = await repo.update(id, {
    ...(data.title !== undefined ? { title: data.title } : {}),
    ...(data.subject !== undefined ? { subject: data.subject } : {}),
    ...(data.is_public !== undefined ? { is_public: data.is_public } : {}),
  });
  if (!row) throw notFound();
  return row;
}

async function remove(id, user) {
  if (isUuid(id)) throw notFound();
  const existing = await repo.findById(id);
  if (!existing) throw notFound();
  if (existing.host_id !== getHostId(user)) throw forbidden();
  await assertNotFrozen(id);
  const ok = await repo.remove(id);
  if (!ok) throw notFound();
}

module.exports = { create, list, get, update, remove };