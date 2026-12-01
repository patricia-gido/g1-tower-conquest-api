const { Router } = require('express');
const controller = require('../controllers/question-set.controller');
const rules = require('../validators/question-set.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');
const uploadCover = require('../middlewares/upload-cover');
const questionRoutes = require('./question.routes');
const router = Router();

// GET = public, para makita ng lahat. POST/PATCH/DELETE = host lang.
// Step 2 - Lists: listRules + validate sa GET /
// Step 3 - include=questions: getRules sa GET /:id
router.get('/', rules.listRules, validate, controller.list);
router.get('/:id', rules.getRules, validate, controller.get);
router.post('/', requireUser('host'), rules.createRules, validate, controller.create);
router.patch('/:id', requireUser('host'), rules.updateRules, validate, controller.update);
router.put('/:id', requireUser('host'), rules.updateRules, validate, controller.update);
router.delete('/:id', requireUser('host'), rules.idParam, validate, controller.remove);

// Step 4 - Upload cover
router.put('/:id/cover', requireUser('host'), rules.idParam, validate, uploadCover, controller.uploadCover);

// Step 3 - Questions, naka-nest sa ilalim ng set
// POST /api/v1/question-sets/:setId/questions
// GET /api/v1/question-sets/:setId/questions
// GET /api/v1/question-sets/:setId/questions/:id
// PATCH /api/v1/question-sets/:setId/questions/:id
// DELETE /api/v1/question-sets/:setId/questions/:id
router.use('/:setId/questions', questionRoutes);

module.exports = router;