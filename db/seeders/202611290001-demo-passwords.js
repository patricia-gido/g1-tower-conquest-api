'use strict';
const password = require('../../src/security/password');

module.exports = {
  async up(queryInterface) {
    // Isang password lang para sa lahat ng demo users
    const hash = await password.hash('password123');

    // Lagyan lang yung mga walang password_hash pa.
    // Yung Week 10 seeder mo (demo-users) yung gumawa sa kanila,
    // hindi natin gagalawin yun.
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: hash },
      { password_hash: null }
    );

    console.log('Demo passwords set: password123 for all users with null password_hash');
  },

  async down(queryInterface) {
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: null },
      {}
    );
  }
};