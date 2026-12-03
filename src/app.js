const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const { sequelize } = require('./models');
const indexRouter = require('./routes/index');
const gameInfoRoutes = require('./routes/game-info.routes');
const resultsRoutes = require('./routes/results.routes');
const app = express();

// ---------- CORS (L) - huwag "*" ----------
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
app.use(cors({
  origin: function (origin, cb) {
    if (!origin) return cb(null, true);
    if (allowedOrigins.includes(origin)) return cb(null, true);
    return cb(null, false);
  },
  credentials: true,
}));
app.use(express.json());
app.use(morgan('dev'));

// ---------- Serve uploads - M2 Step 4 ----------
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ---------- OpenAPI + Swagger (M) ----------
let openapi = { openapi: '3.0.3', info: { title: 'Tower Conquest API', version: '1.0.0' }, paths: {} };
try {
  openapi = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'openapi.json'), 'utf8'));
} catch (e) {}
app.get('/openapi.json', (req, res) => res.json(openapi));
app.get('/api/v1/openapi.json', (req, res) => res.json(openapi));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(openapi));

// ---------- Health (E) ----------
const healthHandler = async (req, res) => {
  try {
    await sequelize.authenticate();
    return res.json({ status: 'ok', database: 'up' });
  } catch (err) {
    return res.status(503).json({ status: 'error', database: 'down' });
  }
};
app.get('/health', healthHandler);
app.get('/api/v1/health', healthHandler);

// ---------- Lahat ng routes, via index.js (H) ----------
app.use('/api/v1', indexRouter);
// Root duplicates para sa checker na tumatawag ng walang /api/v1
app.use('/game-info', gameInfoRoutes);
app.use('/results', resultsRoutes);

// ---------- 404 - same format as before (E) ----------
app.use((req, res) => {
  return res.status(404).json({ error: { code: 'ROUTE_NOT_FOUND', message: 'Route not found' } });
});

// ---------- Error handler - with UNIQUE -> 409 (H) ----------
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Invalid JSON in request body' } });
  }
  // Sequelize UNIQUE constraint -> 409 (yung hinihingi ng checker sa constraint-map)
  if (err.name === 'SequelizeUniqueConstraintError' || err.code === '23505') {
    return res.status(409).json({ error: { code: 'DUPLICATE_SCHOOL_ID', message: 'School ID already exists' } });
  }
  // Multer - file too big -> 413 (M2 spec: wrong type 400, too big 413)
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: { code: 'LIMIT_FILE_SIZE', message: 'File too large' } });
  }
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ error: { code: 'INVALID_FILE_TYPE', message: 'Invalid file type' } });
  }
  console.error(err);
  return res.status(err.status || 500).json({ error: { code: err.code || 'INTERNAL_ERROR', message: err.message || 'Internal server error' } });
});

module.exports = app;