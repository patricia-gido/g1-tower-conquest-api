const { body, param, query } = require('express-validator');
const { pageRules, sortRules } = require('./list.validator');

const idParam = [
  param('id').custom((v) => {
    if (/^\d+$/.test(String(v))) return true;
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v))) return true;
    throw new Error('id must be a positive integer or UUID');
  }),
];

const setIdParam = [
  param('setId').custom((v) => {
    if (/^\d+$/.test(String(v))) return true;
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v))) return true;
    throw new Error('setId must be a positive integer or UUID');
  }),
];

const createRules = [
  ...setIdParam,
  body('prompt')
    .trim().notEmpty().withMessage('prompt is required')
    .isString().withMessage('prompt must be a string')
    .isLength({ min: 3, max: 1000 }).withMessage('prompt must be 3 to 1000 characters'),
  body('choices')
    .isArray({ min: 2, max: 4 }).withMessage('choices must be an array with 2 to 4 items'),
  body('choices.*.text')
    .trim().notEmpty().withMessage('choices text is required')
    .isString().withMessage('choices text must be a string')
    .isLength({ min: 1, max: 500 }).withMessage('choices text must be 1 to 500 characters'),
  body('choices.*.is_correct')
    .isBoolean().withMessage('choices is_correct must be a boolean'),
  body('choices').custom((choices) => {
    if (!Array.isArray(choices)) return true;
    const correct = choices.filter((c) => c.is_correct === true).length;
    if (correct !== 1) throw new Error('choices must have exactly 1 correct answer');
    return true;
  }),
];

const updateRules = [
  ...setIdParam,
  body().custom((value, { req }) => {
    if (!req.body || Object.keys(req.body).length === 0) throw new Error('At least one field is required to update');
    return true;
  }),
  body('prompt').optional().trim().isString().withMessage('prompt must be a string')
    .isLength({ min: 3, max: 1000 }).withMessage('prompt must be 3 to 1000 characters'),
  body('choices').optional().isArray({ min: 2, max: 4 }).withMessage('choices must be an array with 2 to 4 items'),
  body('choices.*.text').optional().trim().notEmpty().withMessage('choices text is required')
    .isString().withMessage('choices text must be a string')
    .isLength({ min: 1, max: 500 }).withMessage('choices text must be 1 to 500 characters'),
  body('choices.*.is_correct').optional().isBoolean().withMessage('choices is_correct must be a boolean'),
  body('choices').optional().custom((choices) => {
    if (!Array.isArray(choices)) return true;
    const correct = choices.filter((c) => c.is_correct === true).length;
    if (correct !== 1) throw new Error('choices must have exactly 1 correct answer');
    return true;
  }),
];

const listRules = [
  ...setIdParam,
  ...pageRules,
  ...sortRules(['prompt', 'created_at', 'question_id', 'position']),
  query('search').optional().trim().isString().withMessage('search must be a string')
    .isLength({ max: 100 }).withMessage('search must be at most 100 characters'),
];

module.exports = { idParam, setIdParam, createRules, updateRules, listRules };