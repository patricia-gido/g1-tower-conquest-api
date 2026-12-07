'use strict';
module.exports = {
  async up(q) {
    // 4 questions - 2 sa Philippine Literature (set_id 1), 2 sa Math Basics (set_id 2)
    await q.bulkInsert('questions', [
      { question_id: 1, set_id: 1, prompt: 'Who wrote Noli Me Tangere?', position: 0, created_at: new Date(), updated_at: new Date() },
      { question_id: 2, set_id: 1, prompt: 'What is the main theme of Florante at Laura?', position: 1, created_at: new Date(), updated_at: new Date() },
      { question_id: 3, set_id: 2, prompt: 'What is 7 + 8?', position: 0, created_at: new Date(), updated_at: new Date() },
      { question_id: 4, set_id: 2, prompt: 'What is 12 x 3?', position: 1, created_at: new Date(), updated_at: new Date() },
    ]);

    await q.bulkInsert('choices', [
      // Q1
      { choice_id: 1, question_id: 1, text: 'Jose Rizal', is_correct: true, position: 0, created_at: new Date(), updated_at: new Date() },
      { choice_id: 2, question_id: 1, text: 'Andres Bonifacio', is_correct: false, position: 1, created_at: new Date(), updated_at: new Date() },
      { choice_id: 3, question_id: 1, text: 'Emilio Aguinaldo', is_correct: false, position: 2, created_at: new Date(), updated_at: new Date() },
      { choice_id: 4, question_id: 1, text: 'Apolinario Mabini', is_correct: false, position: 3, created_at: new Date(), updated_at: new Date() },
      // Q2
      { choice_id: 5, question_id: 2, text: 'Love and loyalty', is_correct: true, position: 0, created_at: new Date(), updated_at: new Date() },
      { choice_id: 6, question_id: 2, text: 'Revenge', is_correct: false, position: 1, created_at: new Date(), updated_at: new Date() },
      // Q3
      { choice_id: 7, question_id: 3, text: '15', is_correct: true, position: 0, created_at: new Date(), updated_at: new Date() },
      { choice_id: 8, question_id: 3, text: '14', is_correct: false, position: 1, created_at: new Date(), updated_at: new Date() },
      // Q4
      { choice_id: 9, question_id: 4, text: '36', is_correct: true, position: 0, created_at: new Date(), updated_at: new Date() },
      { choice_id: 10, question_id: 4, text: '32', is_correct: false, position: 1, created_at: new Date(), updated_at: new Date() },
    ]);

    await q.sequelize.query(`SELECT setval('questions_question_id_seq', (SELECT MAX(question_id) FROM questions))`);
    await q.sequelize.query(`SELECT setval('choices_choice_id_seq', (SELECT MAX(choice_id) FROM choices))`);
  },
  async down(q) {
    await q.bulkDelete('choices', null, {});
    await q.bulkDelete('questions', null, {});
  }
};