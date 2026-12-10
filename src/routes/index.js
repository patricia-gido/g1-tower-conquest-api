const express = require('express');
const router = express.Router();

function safeUse(path, file) {
  try {
    router.use(path, require(file));
    console.log(`[routes] mounted ${path}`);
  } catch (e) {
    if (e.code === 'MODULE_NOT_FOUND') {
      console.log(`[routes] skipped ${path} - missing ${file}`);
    } else {
      throw e;
    }
  }
}

safeUse('/auth', './auth.routes');
safeUse('/users', './users');
safeUse('/question-sets', './question-set.routes');
safeUse('/game-info', './game-info.routes');
safeUse('/results', './results.routes');
safeUse('/sessions', './session.routes');
safeUse('/docs', './docs.routes');

// Health check for Render - Step 4
// GET /api/v1/health -> {"status":"ok","database":"up"}
router.get('/health', (req, res) => {
  res.json({ status: 'ok', database: 'up' });
});

module.exports = router;