const { Pool } = require('pg');

function getDbConfig() {
  const password = process.env.DB_PASSWORD;

  if (password === undefined || password === null) {
    throw new Error(
      'DB_PASSWORD is missing. Add it to your .env file in the project root.'
    );
  }

  if (typeof password !== 'string') {
    throw new Error('DB_PASSWORD must be a string.');
  }

  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'hukuk_burosu_db',
    user: process.env.DB_USER || 'postgres',
    password,
  };
}

function logDbConnectionConfig() {
  const config = getDbConfig();
  console.log('DB connection config:', {
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    passwordDefined: config.password.length > 0,
  });

  if (config.password === 'YOUR_POSTGRES_PASSWORD') {
    console.warn(
      'WARNING: DB_PASSWORD is still the placeholder. Update .env with your real PostgreSQL password.'
    );
  }

  return config;
}

function createPool() {
  const config = getDbConfig();
  const pool = new Pool(config);

  pool.on('error', (err) => {
    console.error('Unexpected PostgreSQL pool error:', err);
  });

  return pool;
}

const pool = createPool();

async function verifyConnection() {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
  } finally {
    client.release();
  }
}

pool.logDbConnectionConfig = logDbConnectionConfig;
pool.verifyConnection = verifyConnection;

module.exports = pool;
