const { sequelize } = require('../models');

async function createQuestion(setId, data) {
  const [rows] = await sequelize.query(
    `INSERT INTO questions (set_id, position, prompt, base_points, time_limit_ms, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,NOW(),NOW()) RETURNING *`,
    { bind: [setId, data.position, data.prompt || data.text, data.base_points, data.time_limit_ms] }
  );
  return rows[0];
}

async function createChoice(questionId, c, idx = 0) {
  const [rows] = await sequelize.query(
    `INSERT INTO choices (question_id, text, is_correct, position, created_at, updated_at) VALUES ($1,$2,$3,$4,NOW(),NOW()) RETURNING *`,
    { bind: [questionId, c.text, c.is_correct, c.position ?? idx] }
  );
  return rows[0];
}

async function findBySet(setId) {
  const [rows] = await sequelize.query(
    `SELECT * FROM questions WHERE set_id=$1 ORDER BY position ASC`,
    { bind: [setId] }
  );
  return rows;
}

async function findChoices(questionId) {
  const [rows] = await sequelize.query(
    `SELECT * FROM choices WHERE question_id=$1 ORDER BY choice_id ASC`,
    { bind: [questionId] }
  );
  return rows;
}

async function findById(setId, id) {
  const [rows] = await sequelize.query(
    `SELECT * FROM questions WHERE set_id=$1 AND question_id=$2 LIMIT 1`,
    { bind: [setId, id] }
  );
  return rows[0] || null;
}

async function update(id, data) {
  const sets = [];
  const binds = [];
  let i = 1;
  const mapped = { position: data.position, prompt: data.prompt || data.text, base_points: data.base_points, time_limit_ms: data.time_limit_ms };
  for (const k of ['position','prompt','base_points','time_limit_ms']) {
    if (mapped[k] !== undefined) { sets.push(`${k}=$${i++}`); binds.push(mapped[k]); }
  }
  if (!sets.length) return null;
  sets.push(`updated_at=NOW()`);
  binds.push(id);
  const [rows] = await sequelize.query(
    `UPDATE questions SET ${sets.join(',')} WHERE question_id=$${i} RETURNING *`,
    { bind: binds }
  );
  return rows[0] || null;
}

async function remove(id) {
  await sequelize.query(`DELETE FROM questions WHERE question_id=$1`, { bind: [id] });
  return true;
}

async function maxPosition(setId) {
  const [rows] = await sequelize.query(
    `SELECT COALESCE(MAX(position),0)::int as m FROM questions WHERE set_id=$1`,
    { bind: [setId] }
  );
  return rows[0].m;
}

async function replaceChoices(questionId, choices) {
  await sequelize.query(`DELETE FROM choices WHERE question_id=$1`, { bind: [questionId] });
  const out = [];
  for (let idx = 0; idx < choices.length; idx++) out.push(await createChoice(questionId, choices[idx], idx));
  return out;
}

module.exports = { createQuestion, createChoice, findBySet, findChoices, findById, update, remove, maxPosition, replaceChoices };