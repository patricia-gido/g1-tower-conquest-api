const service = require('../services/question.service');
function handleError(err, res) {
  if (err.status === 404) return res.status(404).json({ code: err.code || 'NOT_FOUND', message: err.message });
  if (err.status === 403) return res.status(403).json({ code: err.code || 'FORBIDDEN', message: err.message });
  return res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Internal server error' });
}
async function create(req, res) {
  try { const created = await service.create(req.params.setId, req.validated || req.body, req.user); return res.status(201).json(created); }
  catch (e) { return handleError(e, res); }
}
async function list(req, res) {
  try { return res.json(await service.list(req.params.setId)); }
  catch (e) { return handleError(e, res); }
}
async function get(req, res) {
  try { return res.json(await service.get(req.params.setId, req.params.id)); }
  catch (e) { return handleError(e, res); }
}
async function update(req, res) {
  try { return res.json(await service.update(req.params.setId, req.params.id, req.validated || req.body, req.user)); }
  catch (e) { return handleError(e, res); }
}
async function remove(req, res) {
  try { await service.remove(req.params.setId, req.params.id, req.user); return res.status(204).send(); }
  catch (e) { return handleError(e, res); }
}
module.exports = { create, list, get, update, remove };