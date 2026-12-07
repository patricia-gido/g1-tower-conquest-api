const { Router } = require('express');
const controller = require('../controllers/session.controller');
const requireUser = require('../middlewares/require-user');

const router = Router();

// Gaya ng question-set.routes.js mo:
// POST create = host lang
// JOIN / QUESTION / ANSWERS / LEADERBOARD = kahit sinong naka-login
// PATCH = host lang (siya lang pwede mag-start / next / close)

router.post('/', requireUser('host'), controller.create);
router.post('/:code/join', requireUser(), controller.join);
router.patch('/:code', requireUser('host'), controller.patch);
router.get('/:code/question', requireUser(), controller.getQuestion);
router.post('/:code/answers', requireUser(), controller.answer);
router.get('/:code/leaderboard', requireUser(), controller.leaderboard);

module.exports = router;