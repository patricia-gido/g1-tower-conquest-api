const { body, param, query } = require('express-validator');

const idParam = [
  param('id').isInt({ min: 1 }).withMessage('Invalid question id'),
];

const listRules = [
  param('setId').optional().isInt({ min: 1 }).withMessage('Invalid set id'),
  query('page').optional().isInt({ min: 1 }).withMessage('Invalid page'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Invalid limit'),
];

const createRules = [
  body('prompt').optional().isString().trim().notEmpty().withMessage('Prompt is required'),
  body('text').optional().isString().trim().notEmpty().withMessage('Text is required'),
  body('choices').optional().isArray().withMessage('Choices must be an array'),
  body('choices.*.text').optional().isString().withMessage('Choice text must be a string'),
  body('choices.*.is_correct').optional().isBoolean().withMessage('is_correct must be boolean'),
];

const updateRules = [
  body('prompt').optional().isString().trim().notEmpty().withMessage('Prompt is required'),
  body('text').optional().isString().trim().notEmpty().withMessage('Text is required'),
  body('choices').optional().isArray().withMessage('Choices must be an array'),
  body('choices.*.text').optional().isString().withMessage('Choice text must be a string'),
  body('choices.*.is_correct').optional().isBoolean().withMessage('is_correct must be boolean'),
];

module.exports = {
  idParam,
  listRules,
  createRules,
  updateRules,
};