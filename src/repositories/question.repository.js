const { Op } = require('sequelize');
const { Question, Choice, sequelize } = require('../models');
const { toOffset } = require('../utils/paginate');

const includeChoices = [{ model: Choice, as: 'choices' }];

async function create(setId, data) {
  return sequelize.transaction(async (t) => {
    // Server sets position: bilang ng existing questions = next position
    const count = await Question.count({ where: { set_id: setId }, transaction: t });
    const q = await Question.create(
      {
        set_id: setId,
        prompt: data.prompt,
        position: count,
      },
      { transaction: t }
    );

    // Server sets choice positions: 0,1,2,3 base sa order ng array
    const choices = (data.choices || []).map((c, i) => ({
      question_id: q.question_id,
      text: c.text,
      is_correct: c.is_correct,
      position: i,
    }));
    await Choice.bulkCreate(choices, { transaction: t });
    return findById(q.question_id);
  });
}

async function findAndCountAll(setId, { page = 1, limit = 10, sort = 'created_at', order = 'desc', search = '' } = {}) {
  const where = { set_id: setId };
  if (search) where.prompt = { [Op.iLike]: `%${search}%` };
  const { offset } = toOffset({ page, limit });
  return Question.findAndCountAll({
    where,
    order: [[sort, order]],
    limit,
    offset,
    include: includeChoices,
  });
}

async function findById(id) {
  return Question.findByPk(id, { include: includeChoices });
}

async function update(id, data) {
  return sequelize.transaction(async (t) => {
    const row = await Question.findByPk(id, { transaction: t });
    if (!row) return null;
    if (data.prompt !== undefined) row.prompt = data.prompt;
    // Hindi na pwede baguhin position via update - server lang
    await row.save({ transaction: t });

    if (data.choices !== undefined) {
      await Choice.destroy({ where: { question_id: id }, transaction: t });
      const choices = data.choices.map((c, i) => ({
        question_id: id,
        text: c.text,
        is_correct: c.is_correct,
        position: i,
      }));
      await Choice.bulkCreate(choices, { transaction: t });
    }
    return findById(id);
  });
}

async function remove(id) {
  const row = await Question.findByPk(id);
  if (!row) return false;
  await row.destroy();
  return true;
}

module.exports = { create, findAndCountAll, findById, update, remove };