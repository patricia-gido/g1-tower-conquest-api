const repo = require('../repositories/question-set.repository');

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

async function create(data, user) {
  const hostId = getHostId(user);
  return repo.create({ title: data.title, subject: data.subject ?? null, is_public: data.is_public ?? false, host_id: hostId });
}

async function list() { return repo.findAll(); }

async function get(id) {
  if (isUuid(id)) throw notFound();
  const row = await repo.findById(id);
  if (!row) throw notFound();
  return row;
}

async function update(id, data, user) {
  if (isUuid(id)) throw notFound();
  const existing = await repo.findById(id);
  if (!existing) throw notFound();
  if (existing.host_id !== getHostId(user)) throw forbidden();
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
  const ok = await repo.remove(id);
  if (!ok) throw notFound();
}

module.exports = { create, list, get, update, remove };