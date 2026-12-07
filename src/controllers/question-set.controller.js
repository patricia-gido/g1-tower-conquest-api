const service = require('../services/question-set.service');
const { envelope } = require('../utils/paginate');

function handleError(err, res) {
  console.error('LIST ERROR:', err);
  if (err.status === 404) {
    return res.status(404).json({ error: { code: err.code || 'NOT_FOUND', message: err.message } });
  }
  if (err.status === 403) {
    return res.status(403).json({ error: { code: err.code || 'FORBIDDEN', message: err.message } });
  }
  if (err.status === 409) {
    return res.status(409).json({ error: { code: err.code || 'CONFLICT', message: err.message } });
  }
  if (err.status === 400) {
    return res.status(400).json({ error: { code: err.code || 'BAD_REQUEST', message: err.message } });
  }
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
}

async function create(req, res) {
  try {
    const created = await service.create(req.validated, req.user);
    return res.status(201).json(created);
  } catch (err) {
    return handleError(err, res);
  }
}

// Step 2 - Lists: envelope(rows, count, { page, limit })
async function list(req, res) {
  try {
    const q = req.validated || req.query;
    const { rows, count, page, limit } = await service.list(q);
    return res.json(envelope(rows, count, { page, limit }));
  } catch (err) {
    return handleError(err, res);
  }
}

// Step 3 - include=questions: ?include=questions - FIXED, pinapasa na yung query
async function get(req, res) {
  try {
    const q = req.validated || req.query;
    const row = await service.get(req.params.id, q);
    return res.json(row);
  } catch (err) {
    return handleError(err, res);
  }
}

async function update(req, res) {
  try {
    const row = await service.update(req.params.id, req.validated, req.user);
    return res.json(row);
  } catch (err) {
    return handleError(err, res);
  }
}

async function remove(req, res) {
  try {
    await service.remove(req.params.id, req.user);
    return res.status(204).send();
  } catch (err) {
    return handleError(err, res);
  }
}

// Step 4 - Upload cover
async function uploadCover(req, res) {
  try {
    const row = await service.get(req.params.id);
    if (!req.file) {
      return res.status(400).json({ error: { code: 'NO_FILE', message: 'No cover file uploaded' } });
    }
    row.picture = `/uploads/${req.file.filename}`;
    await row.save();
    return res.json(row);
  } catch (err) {
    return handleError(err, res);
  }
}

module.exports = { create, list, get, update, remove, uploadCover };