const { sequelize } = require('./src/models');

async function run() {
  await sequelize.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      session_id SERIAL PRIMARY KEY,
      host_id INTEGER NOT NULL,
      set_id INTEGER NOT NULL,
      join_pin VARCHAR(20) UNIQUE NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'LOBBY',
      current_position INTEGER NOT NULL DEFAULT 0,
      question_started_at TIMESTAMP NULL,
      started_at TIMESTAMP NULL,
      ended_at TIMESTAMP NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
  console.log('sessions OK');

  await sequelize.query(`
    CREATE TABLE IF NOT EXISTS players (
      player_id SERIAL PRIMARY KEY,
      session_id INTEGER NOT NULL REFERENCES sessions(session_id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL,
      joined_at TIMESTAMP NOT NULL DEFAULT NOW(),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE(session_id, user_id)
    );
  `);
  console.log('players OK');

  await sequelize.query(`
    CREATE TABLE IF NOT EXISTS answers (
      answer_id SERIAL PRIMARY KEY,
      player_id INTEGER NOT NULL REFERENCES players(player_id) ON DELETE CASCADE,
      session_id INTEGER NOT NULL REFERENCES sessions(session_id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL,
      choice_id INTEGER NOT NULL,
      is_correct BOOLEAN NOT NULL DEFAULT FALSE,
      points INTEGER NOT NULL DEFAULT 0,
      elapsed_ms INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE(player_id, question_id)
    );
  `);
  console.log('answers OK');
  console.log('TAPOS NA! MAY TABLE KA NA!');
  process.exit(0);
}

run().catch(e => { console.error(e.message); process.exit(1); });