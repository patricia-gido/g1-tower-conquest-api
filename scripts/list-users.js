require('dotenv').config();
const { Pool } = require('pg');
async function run() {
  const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });
  const res = await pool.query('SELECT school_id, full_name, role FROM users ORDER BY role, school_id');
  console.log('USERS IN DB:');
  res.rows.forEach(r => console.log(r.school_id, '|', r.full_name, '|', r.role));
  await pool.end();
}
run();