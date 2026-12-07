'use strict';

module.exports = {
  async up(q) {
    await q.sequelize.query(`DELETE FROM session_answers`);
    await q.sequelize.query(`DELETE FROM choices`);
    await q.sequelize.query(`DELETE FROM questions`);

    const [sets] = await q.sequelize.query(`SELECT set_id FROM question_sets ORDER BY set_id LIMIT 1`);
    const setId = sets[0].set_id;

    const [sessions] = await q.sequelize.query(`SELECT id FROM game_sessions WHERE join_pin = '123456' LIMIT 1`);
    const sessionId = sessions[0].id;

    const [users] = await q.sequelize.query(`SELECT id FROM users ORDER BY id LIMIT 3`);

    // FIXED: prompt, hindi text. Walang base_points / time_limit_ms sa table.
    const [qr] = await q.sequelize.query(
      `INSERT INTO questions (set_id, position, prompt, created_at, updated_at) VALUES (${setId}, 1, 'What is the main theme of Florante at Laura?', NOW(), NOW()) RETURNING question_id`
    );
    const qId = qr[0].question_id;

    // Choices: text at is_correct lang, walang position
    const [cr] = await q.sequelize.query(
      `INSERT INTO choices (question_id, text, is_correct, created_at, updated_at) VALUES (${qId}, 'Love and Justice', true, NOW(), NOW()), (${qId}, 'War and Peace', false, NOW(), NOW()) RETURNING choice_id`
    );
    const correctChoiceId = cr[0].choice_id;

    await q.sequelize.query(
      `INSERT INTO session_answers (game_session_id, player_id, question_id, choice_id, is_correct, points, elapsed_ms, created_at) VALUES (${sessionId}, ${users[0].id}, ${qId}, ${correctChoiceId}, true, 1000, 5000, NOW()), (${sessionId}, ${users[1].id}, ${qId}, ${correctChoiceId}, true, 900, 6000, NOW()), (${sessionId}, ${users[2].id}, ${qId}, ${correctChoiceId}, true, 800, 7000, NOW())`
    );
  },

  async down(q) {
    await q.sequelize.query(`DELETE FROM session_answers`);
    await q.sequelize.query(`DELETE FROM choices`);
    await q.sequelize.query(`DELETE FROM questions`);
  }
};