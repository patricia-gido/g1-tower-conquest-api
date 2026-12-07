'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('game_sessions');
    if (!table.question_set_id) {
      await queryInterface.addColumn('game_sessions', 'question_set_id', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'question_sets', key: 'set_id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('game_sessions');
    if (table.question_set_id) {
      await queryInterface.removeColumn('game_sessions', 'question_set_id');
    }
  },
};