const service = require('../services/question.service');

function handleError(err, res) {
  if (err.status === 404) {
    return res.status(404).json({ code: err.code || 'NOT_FOUND', message: err.message });
  }
  if (err.status === 403) {
    return res.status(403).json({ code: err.code || 'FORBIDDEN', message: err.message });
  }
  if (err.status === 409) {
    return res.status(409).json({ code: err.code || 'CONFLICT', message: err.message });
  }
  if (err.status === 422) {
    return res.status(422).json({ code: err.code || 'VALIDATION_ERROR', message: err.message });
  }
  return res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Internal server error' });
}

async function create(req, res) {
  try {
    const created = await service.create(req.params.setId, req.validated, req.user);
    return res.status(201).json(created);
  } catch (err) {
    return handleError(err, res);
  }
}

// Step 2 - Lists: envelope(rows, count, { page, limit })
async function list(req, res) {
  try {
    const q = req.validated || req.query;
    const { rows, count, page, limit } = await service.list(req.params.setId, q);
    const { envelope } = require('../utils/paginate');
    return res.json(envelope(rows, count, { page, limit }));
  } catch (err) {
    return handleError(err, res);
  }
}

async function get(req, res) {
  try {
    const row = await service.get(req.params.setId, req.params.id);
    return res.json(row);
  } catch (err) {
    return handleError(err, res);
  }
}

async function update(req, res) {
  try {
    const row = await service.update(req.params.setId, req.params.id, req.validated, req.user);
    return res.json(row);
  } catch (err) {
    return handleError(err, res);
  }
}

async function remove(req, res) {
  try {
    await service.remove(req.params.setId, req.params.id, req.user);
    return res.status(204).send();
  } catch (err) {
    return handleError(err, res);
  }
}

module.exports = { create, list, get, update, remove };