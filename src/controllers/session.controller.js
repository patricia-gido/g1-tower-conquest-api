const service = require('../services/session.service');
function handleError(err, res) {
  if (err.status) return res.status(err.status).json({ code: err.code || 'ERROR', message: err.message });
  console.error(err);
  return res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Internal server error' });
}
async function create(req, res) { try { const r = await service.create(req.body, req.user); return res.status(201).json(r); } catch (e) { return handleError(e, res); } }
async function join(req, res) { try { const r = await service.join(req.params.code, req.user); return res.json(r); } catch (e) { return handleError(e, res); } }
async function patch(req, res) { try { const r = await service.patch(req.params.code, req.body, req.user); return res.json(r); } catch (e) { return handleError(e, res); } }
async function getQuestion(req, res) { try { const r = await service.getQuestion(req.params.code, req.user); return res.json(r); } catch (e) { return handleError(e, res); } }
async function answer(req, res) { try { const r = await service.answer(req.params.code, req.body, req.user); return res.status(201).json(r); } catch (e) { return handleError(e, res); } }
async function leaderboard(req, res) { try { const r = await service.leaderboard(req.params.code, parseInt(req.query.limit || '10', 10)); return res.json(r); } catch (e) { return handleError(e, res); } }
module.exports = { create, join, patch, getQuestion, answer, leaderboard };