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
  const text = data.text || data.prompt;
  const position = data.position ?? ((await repo.maxPosition(setId)) + 1);
  const q = await repo.createQuestion(setId, {
    position,
    prompt: text,
    text: text,
    base_points: data.base_points ?? 1000,
    time_limit_ms: data.time_limit_ms ?? 20000,
  });
  const choices = [];
  for (let idx = 0; idx < data.choices.length; idx++) {
    choices.push(await repo.createChoice(q.question_id, data.choices[idx], idx));
  }
  return { ...q, choices };
}

async function list(setId) {
  const set = await setRepo.findById(setId);
  if (!set) throw err(404, 'QUESTION_SET_NOT_FOUND', 'Question set not found');
  const qs = await repo.findBySet(setId);
  const out = [];
  for (const q of qs) out.push({ ...q, choices: await repo.findChoices(q.question_id) });
  return out;
}

async function get(setId, id) {
  const set = await setRepo.findById(setId);
  if (!set) throw err(404, 'QUESTION_SET_NOT_FOUND', 'Question set not found');
  const q = await repo.findById(setId, id);
  if (!q) throw err(404, 'QUESTION_NOT_FOUND', 'Question not found');
  return { ...q, choices: await repo.findChoices(q.question_id) };
}

async function update(setId, id, data, user) {
  await checkOwner(setId, user);
  const existing = await repo.findById(setId, id);
  if (!existing) throw err(404, 'QUESTION_NOT_FOUND', 'Question not found');
  const q = await repo.update(id, {
    position: data.position,
    prompt: data.text || data.prompt,
    text: data.text || data.prompt,
    base_points: data.base_points,
    time_limit_ms: data.time_limit_ms
  });
  let choices = await repo.findChoices(id);
  if (data.choices) choices = await repo.replaceChoices(id, data.choices);
  return { ...q, choices };
}

async function remove(setId, id, user) {
  await checkOwner(setId, user);
  const existing = await repo.findById(setId, id);
  if (!existing) throw err(404, 'QUESTION_NOT_FOUND', 'Question not found');
  await repo.remove(id);
}

module.exports = { create, list, get, update, remove };