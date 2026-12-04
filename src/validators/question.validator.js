const { body, param } = require('express-validator');

const setIdParam = [
  param('setId').isInt({ min: 1 }).withMessage('setId must be a positive integer'),
];
const idParam = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];
const createRules = [
  ...setIdParam,
  body('text').optional().trim().isString().notEmpty().withMessage('text is required'),
  body('prompt').optional().trim().isString(),
  body().custom((v) => {
    if (!v.text && !v.prompt) throw new Error('text or prompt is required');
    return true;
  }),
  body('position').optional().isInt({ min: 1 }).withMessage('position must be positive integer'),
  body('base_points').optional().isInt({ min: 0 }).withMessage('base_points must be integer'),
  body('time_limit_ms').optional().isInt({ min: 1000 }).withMessage('time_limit_ms must be integer'),
  body('choices').isArray({ min: 2 }).withMessage('choices must be array with at least 2 items'),
  body('choices.*.text').trim().notEmpty().withMessage('each choice needs text'),
  body('choices.*.is_correct').isBoolean().withMessage('each choice needs is_correct boolean'),
];
const updateRules = [
  ...setIdParam, ...idParam,
  body().custom((v) => {
    if (!v || Object.keys(v).length === 0) throw new Error('At least one field is required');
    return true;
  }),
  body('text').optional().trim().isString().notEmpty(),
  body('position').optional().isInt({ min: 1 }),
  body('base_points').optional().isInt({ min: 0 }),
  body('time_limit_ms').optional().isInt({ min: 1000 }),
  body('choices').optional().isArray({ min: 2 }),
];

module.exports = { setIdParam, idParam, createRules, updateRules };