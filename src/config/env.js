require('dotenv').config();

const REQUIRED = ['JWT_SECRET'];
for (const key of REQUIRED) {
  if (!process.env[key]) {
    console.warn(`Warning: ${key} is not set in .env`);
  }
}

const jwtSecret = process.env.JWT_SECRET || 'dev-secret-change-me';
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '1h';

module.exports = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  // Step 2 - M4: DATABASE_URL takes over when set
  databaseUrl: process.env.DATABASE_URL || null,
  dbSsl: process.env.DB_SSL === 'true',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    // M4: use <DB_NAME>_test when NODE_ENV=test so tests never touch real DB
    name: process.env.NODE_ENV === 'test'
      ? `${process.env.DB_NAME || 'g1_tower_conquest'}_test`
      : (process.env.DB_NAME || 'g1_tower_conquest'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  },
  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
  jwtSecret: jwtSecret,
  jwtExpiresIn: jwtExpiresIn,
  jwt: {
    secret: jwtSecret,
    expiresIn: jwtExpiresIn,
  },
  // Step 1 fix: gawing array para gumana yung .includes() sa app.js
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean),
  hubApiKey: process.env.HUB_API_KEY || 'dev-hub-key',
};