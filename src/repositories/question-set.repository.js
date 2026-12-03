const { Op } = require('sequelize');
const { QuestionSet, Question, Choice } = require('../models');
const { toOffset } = require('../utils/paginate');

async function create(data) {
  return QuestionSet.create(data);
}

// Step 2 - Lists: findAndCountAll with Op.iLike, order, toOffset()
// Step 3 - include=questions: eager loading, iwas N+1
async function findAndCountAll({ page = 1, limit = 10, sort = 'created_at', order = 'desc', search = '', includeQuestions = false } = {}) {
  const where = {};
  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { subject: { [Op.iLike]: `%${search}%` } },
    ];
  }
  const { offset } = toOffset({ page, limit });
  return QuestionSet.findAndCountAll({
    where,
    order: [[sort, order]],
    limit,
    offset,
    include: includeQuestions ? [{ model: Question, as: 'questions', include: [{ model: Choice, as: 'choices' }] }] : [],
  });
}

async function findAll() {
  return QuestionSet.findAll({ order: [['set_id', 'DESC']] });
}

// Step 3 - include=questions: ?include=questions
async function findById(id, includeQuestions = false) {
  return QuestionSet.findByPk(id, {
    include: includeQuestions
      ? [{ model: Question, as: 'questions', include: [{ model: Choice, as: 'choices' }] }]
      : [],
  });
}

async function update(id, data) {
  const row = await QuestionSet.findByPk(id);
  if (!row) return null;
  await row.update(data);
  return row;
}

async function remove(id) {
  const row = await QuestionSet.findByPk(id);
  if (!row) return false;
  await row.destroy();
  return true;
}

module.exports = { create, findAll, findAndCountAll, findById, update, remove };