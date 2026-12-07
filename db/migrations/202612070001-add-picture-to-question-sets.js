/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('question_sets', 'picture', { type: Sequelize.STRING, allowNull: true });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('question_sets', 'picture');
  },
};
