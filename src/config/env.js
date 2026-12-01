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
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'g1_tower_conquest',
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
  corsOrigins: process.env.CORS_ORIGINS || 'http://localhost:5173',
  hubApiKey: process.env.HUB_API_KEY || 'dev-hub-key',
};