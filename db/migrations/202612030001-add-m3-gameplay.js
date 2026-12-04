'use strict';

module.exports = {
  async up(q, Sequelize) {
    // Helper: add column lang kung wala pa
    async function addIfMissing(table, column, def) {
      const desc = await q.describeTable(table);
      if (!desc[column]) {
        await q.addColumn(table, column, def);
      }
    }

    // 1. Dagdag columns sa game_sessions - skip kung nandyan na
    await addIfMissing('game_sessions', 'code', { type: Sequelize.STRING(10), allowNull: true });
    await addIfMissing('game_sessions', 'status', { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'LOBBY' });
    await addIfMissing('game_sessions', 'host_id', { type: Sequelize.INTEGER, allowNull: true, references: { model: 'users', key: 'id' } });
    await addIfMissing('game_sessions', 'question_set_id', { type: Sequelize.INTEGER, allowNull: true, references: { model: 'question_sets', key: 'set_id' } });
    await addIfMissing('game_sessions', 'current_position', { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 });
    await addIfMissing('game_sessions', 'question_started_at', { type: Sequelize.DATE, allowNull: true });

    // 2. questions table - gawin lang kung wala pa
    const tables = await q.showAllTables();
    const has = (name) => tables.includes(name) || tables.includes(name.toLowerCase());

    if (!has('questions')) {
      await q.createTable('questions', {
        question_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        set_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'question_sets', key: 'set_id' }, onDelete: 'CASCADE' },
        position: { type: Sequelize.INTEGER, allowNull: false },
        text: { type: Sequelize.TEXT, allowNull: false },
        base_points: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1000 },
        time_limit_ms: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 20000 },
        created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
        updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      });
    }

    if (!has('choices')) {
      await q.createTable('choices', {
        choice_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        question_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'questions', key: 'question_id' }, onDelete: 'CASCADE' },
        text: { type: Sequelize.TEXT, allowNull: false },
        is_correct: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
        created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
        updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      });
    }

    if (!has('session_answers')) {
      await q.createTable('session_answers', {
        answer_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        game_session_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'game_sessions', key: 'id' }, onDelete: 'CASCADE' },
        player_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
        question_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'questions', key: 'question_id' } },
        choice_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'choices', key: 'choice_id' } },
        is_correct: { type: Sequelize.BOOLEAN, allowNull: false },
        points: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
        elapsed_ms: { type: Sequelize.INTEGER, allowNull: false },
        created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      });
      await q.addConstraint('session_answers', {
        fields: ['player_id', 'question_id'], type: 'unique', name: 'uq_answer_player_question',
      });
    }
  },

  async down(q) {
    await q.dropTable('session_answers');
    await q.dropTable('choices');
    await q.dropTable('questions');
    await q.removeColumn('game_sessions', 'question_started_at');
    await q.removeColumn('game_sessions', 'current_position');
    await q.removeColumn('game_sessions', 'question_set_id');
    await q.removeColumn('game_sessions', 'host_id');
    await q.removeColumn('game_sessions', 'status');
    await q.removeColumn('game_sessions', 'code');
  },
};