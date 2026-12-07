'use strict';
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('question_sets', [
      { set_id: 1, host_id: 1, title: 'Philippine Literature', subject: 'Literature', is_public: true, created_at: new Date(), updated_at: new Date() },
      { set_id: 2, host_id: 1, title: 'Math Basics', subject: 'Mathematics', is_public: false, created_at: new Date(), updated_at: new Date() }
    ], {});
    await queryInterface.sequelize.query(`SELECT setval('question_sets_set_id_seq', (SELECT MAX(set_id) FROM question_sets))`);
  },
  async down(queryInterface) {
    await queryInterface.bulkDelete('question_sets', null, {});
  }
};