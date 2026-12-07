const { sequelize } = require('../models');

function getUserId(user) {
  const raw = user?.id ?? user?.user_id ?? user?.host_id ?? user?.sub;
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'string') {
    const m = raw.match(/(\d+)$/);
    if (m) return parseInt(m[1], 10);
  }
  return 1;
}

function err(status, code, message) {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
}

// Points formula - M3 spec: base * (1 - elapsed / (2*limit))
function pointsFor(base, limit, elapsedMs) {
  const pts = Math.round(base * (1 - elapsedMs / (2 * limit)));
  return pts < 0 ? 0 : pts;
}

// Normalize row
function normSession(r) {
  if (!r) return null;
  return {
    id: r.session_id ?? r.id,
    session_id: r.session_id ?? r.id,
    host_id: r.host_id,
    question_set_id: r.set_id ?? r.question_set_id,
    set_id: r.set_id ?? r.question_set_id,
    join_pin: r.join_pin ?? r.code,
    code: r.join_pin ?? r.code,
    status: r.status,
    current_position: r.current_position,
    question_started_at: r.question_started_at,
    started_at: r.started_at,
    ended_at: r.ended_at,
  };
}

// ============ CREATE ============
async function create(body, user) {
  const hostId = getUserId(user);
  const setId = body.question_set_id ?? body.questionSetId ?? body.set_id ?? 1;
  const joinPin = String(Math.floor(100000 + Math.random() * 900000));
  const [rows] = await sequelize.query(
    `INSERT INTO sessions (host_id, set_id, join_pin, status, current_position, created_at, updated_at) VALUES ($1,$2,$3,'LOBBY',0,NOW(),NOW()) RETURNING *`,
    { bind: [hostId, setId, joinPin] }
  );
  const s = normSession(rows[0]);
  return {
    id: s.id,
    join_pin: s.join_pin,
    question_set_id: s.question_set_id,
    status: s.status,
    current_position: s.current_position,
    started_at: s.started_at || null,
  };
}

// ============ JOIN ============
async function join(code, user) {
  const userId = getUserId(user);
  const [sRows] = await sequelize.query(`SELECT * FROM sessions WHERE join_pin=$1 LIMIT 1`, { bind: [String(code)] });
  const session = normSession(sRows[0]);
  if (!session) throw err(404, 'SESSION_NOT_FOUND', 'Session not found');
  if (session.status !== 'LOBBY') throw err(409, 'GAME_ALREADY_STARTED', 'Game already started');
  if (session.host_id === userId) throw err(409, 'HOST_CANNOT_JOIN', 'Host cannot join as player');
  const [pRows] = await sequelize.query(`SELECT * FROM players WHERE session_id=$1 AND user_id=$2 LIMIT 1`, { bind: [session.id, userId] });
  if (pRows[0]) return { player_id: pRows[0].player_id ?? pRows[0].id, joined: true, session_id: session.id };
  const [ins] = await sequelize.query(
    `INSERT INTO players (session_id, user_id, joined_at, created_at, updated_at) VALUES ($1,$2,NOW(),NOW(),NOW()) RETURNING *`,
    { bind: [session.id, userId] }
  );
  return { player_id: ins[0].player_id ?? ins[0].id, joined: true, session_id: session.id };
}

// ============ PATCH ============
async function patch(code, body, user) {
  const userId = getUserId(user);
  const [sRows] = await sequelize.query(`SELECT * FROM sessions WHERE join_pin=$1 LIMIT 1`, { bind: [String(code)] });
  const session = normSession(sRows[0]);
  if (!session) throw err(404, 'SESSION_NOT_FOUND', 'Session not found');
  if (session.host_id !== userId) throw err(403, 'FORBIDDEN', 'Only host can do this');
  const status = String(body.status || '').toUpperCase();
  if (status === 'RUNNING' && session.status === 'LOBBY') {
    const [u] = await sequelize.query(
      `UPDATE sessions SET status='RUNNING', current_position=1, question_started_at=NOW(), started_at=NOW(), updated_at=NOW() WHERE session_id=$1 RETURNING *`,
      { bind: [session.id] }
    );
    const s = normSession(u[0]);
    return { id: s.id, join_pin: s.join_pin, status: s.status, current_position: s.current_position, question_started_at: s.question_started_at };
  }
  if (status === 'NEXT' && session.status === 'RUNNING') {
    const [qRows] = await sequelize.query(`SELECT COALESCE(MAX(position),0)::int as m FROM questions WHERE set_id=$1`, { bind: [session.question_set_id] });
    const maxPos = qRows[0].m;
    if (session.current_position >= maxPos) throw err(409, 'NO_MORE_QUESTIONS', 'No more questions');
    const [u] = await sequelize.query(
      `UPDATE sessions SET current_position=current_position+1, question_started_at=NOW(), updated_at=NOW() WHERE session_id=$1 RETURNING *`,
      { bind: [session.id] }
    );
    const s = normSession(u[0]);
    return { id: s.id, join_pin: s.join_pin, status: s.status, current_position: s.current_position, question_started_at: s.question_started_at };
  }
  if (status === 'CLOSED' || status === 'CLOSE') {
    const [u] = await sequelize.query(
      `UPDATE sessions SET status='CLOSED', ended_at=NOW(), updated_at=NOW() WHERE session_id=$1 RETURNING *`,
      { bind: [session.id] }
    );
    const s = normSession(u[0]);
    return { id: s.id, join_pin: s.join_pin, status: s.status, current_position: s.current_position, question_started_at: s.question_started_at };
  }
  throw err(409, 'INVALID_TRANSITION', `Cannot go from ${session.status} to ${status}`);
}

// ============ GET QUESTION ============
async function getQuestion(code, user) {
  const [sRows] = await sequelize.query(`SELECT * FROM sessions WHERE join_pin=$1 LIMIT 1`, { bind: [String(code)] });
  const session = normSession(sRows[0]);
  if (!session) throw err(404, 'SESSION_NOT_FOUND', 'Session not found');
  if (session.status !== 'RUNNING') throw err(409, 'GAME_NOT_RUNNING', 'Game not running');
  const [qRows] = await sequelize.query(`SELECT * FROM questions WHERE set_id=$1 AND position=$2 LIMIT 1`, { bind: [session.question_set_id, session.current_position] });
  const q = qRows[0];
  if (!q) throw err(404, 'QUESTION_NOT_FOUND', 'Question not found');
  const [cRows] = await sequelize.query(`SELECT choice_id, text FROM choices WHERE question_id=$1 ORDER BY choice_id ASC`, { bind: [q.question_id] });
  return {
    question_id: q.question_id,
    position: q.position,
    prompt: q.prompt,
    text: q.prompt,
    base_points: q.base_points,
    time_limit_ms: q.time_limit_ms,
    choices: cRows,
    question_started_at: session.question_started_at,
    current_position: session.current_position,
  };
}

// ============ ANSWER ============
async function answer(code, body, user) {
  const userId = getUserId(user);
  const { question_id, choice_id } = body;
  const [sRows] = await sequelize.query(`SELECT * FROM sessions WHERE join_pin=$1 LIMIT 1`, { bind: [String(code)] });
  const session = normSession(sRows[0]);
  if (!session) throw err(404, 'SESSION_NOT_FOUND', 'Session not found');
  if (session.status !== 'RUNNING') throw err(409, 'GAME_NOT_RUNNING', 'Game not running');
  const [pRows] = await sequelize.query(`SELECT * FROM players WHERE session_id=$1 AND user_id=$2 LIMIT 1`, { bind: [session.id, userId] });
  const player = pRows[0];
  if (!player) throw err(403, 'NOT_SEATED', 'Player not seated in this game');
  const playerId = player.player_id ?? player.id;
  const [qRows] = await sequelize.query(`SELECT * FROM questions WHERE set_id=$1 AND position=$2 LIMIT 1`, { bind: [session.question_set_id, session.current_position] });
  const currentQ = qRows[0];
  if (!currentQ) throw err(404, 'QUESTION_NOT_FOUND', 'Question not found');
  if (Number(question_id) !== Number(currentQ.question_id)) throw err(409, 'NOT_CURRENT_QUESTION', 'Not the current question');
  const [cRows] = await sequelize.query(`SELECT * FROM choices WHERE choice_id=$1 LIMIT 1`, { bind: [choice_id] });
  const choice = cRows[0];
  if (!choice) throw err(400, 'INVALID_CHOICE', 'Choice not found');
  if (Number(choice.question_id) !== Number(currentQ.question_id)) throw err(400, 'CHOICE_NOT_IN_QUESTION', 'Choice does not belong to this question');
  const [aRows] = await sequelize.query(`SELECT * FROM answers WHERE player_id=$1 AND question_id=$2 LIMIT 1`, { bind: [playerId, currentQ.question_id] });
  if (aRows[0]) throw err(409, 'ALREADY_ANSWERED', 'Already answered this question');
  const isCorrect = !!choice.is_correct;
  const elapsedMs = Date.now() - new Date(session.question_started_at).getTime();
  const points = isCorrect ? pointsFor(currentQ.base_points || 1000, currentQ.time_limit_ms || 20000, elapsedMs) : 0;
  const [ins] = await sequelize.query(
    `INSERT INTO answers (player_id, session_id, question_id, choice_id, is_correct, points, elapsed_ms, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7,NOW(),NOW()) RETURNING *`,
    { bind: [playerId, session.id, currentQ.question_id, choice.choice_id, isCorrect, points, elapsedMs] }
  );
  const saved = ins[0];
  return {
    answer_id: saved.answer_id ?? saved.id,
    player_id: playerId,
    question_id: saved.question_id,
    choice_id: saved.choice_id,
    is_correct: !!saved.is_correct,
    points: saved.points,
    elapsed_ms: saved.elapsed_ms,
  };
}

// ============ LEADERBOARD ============
async function leaderboard(code, limit = 10) {
  const [sRows] = await sequelize.query(`SELECT * FROM sessions WHERE join_pin=$1 LIMIT 1`, { bind: [String(code)] });
  const session = normSession(sRows[0]);
  if (!session) throw err(404, 'SESSION_NOT_FOUND', 'Session not found');
  const [rows] = await sequelize.query(
    `SELECT p.player_id, p.user_id, u.username, COALESCE(SUM(a.points),0)::int as total_points, COUNT(a.answer_id)::int as answered FROM players p LEFT JOIN answers a ON a.player_id = p.player_id LEFT JOIN users u ON u.user_id::text = p.user_id::text WHERE p.session_id=$1 GROUP BY p.player_id, p.user_id, u.username ORDER BY total_points DESC`,
    { bind: [session.id] }
  );
  let rank = 0, prevPoints = null;
  const ranked = rows.map((r, idx) => {
    const pts = Number(r.total_points || 0);
    if (pts !== prevPoints) { rank = idx + 1; prevPoints = pts; }
    return { rank, player_id: r.player_id, user_id: r.user_id, username: r.username || `Player ${r.player_id}`, total_points: pts, answered: Number(r.answered || 0) };
  });
  return { session_id: session.id, leaderboard: ranked.slice(0, limit) };
}

module.exports = { create, join, patch, getQuestion, answer, leaderboard };