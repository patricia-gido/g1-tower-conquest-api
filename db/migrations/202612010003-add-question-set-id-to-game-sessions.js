'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('game_sessions', 'question_set_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'question_sets', key: 'set_id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('game_sessions', 'question_set_id');
  },
};