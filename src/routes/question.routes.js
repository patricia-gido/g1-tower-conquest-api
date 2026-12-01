const { Router } = require('express');
const controller = require('../controllers/question.controller');
const rules = require('../validators/question.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');

const router = Router({ mergeParams: true });

// GET = public, POST/PATCH/DELETE = host lang
router.get('/', rules.listRules, validate, controller.list);
router.get('/:id', rules.idParam, validate, controller.get);
router.post('/', requireUser('host'), rules.createRules, validate, controller.create);
router.patch('/:id', requireUser('host'), rules.updateRules, validate, controller.update);
router.put('/:id', requireUser('host'), rules.updateRules, validate, controller.update);
router.delete('/:id', requireUser('host'), rules.idParam, validate, controller.remove);

module.exports = router;