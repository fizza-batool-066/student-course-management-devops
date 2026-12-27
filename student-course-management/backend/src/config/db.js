const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const connectionString = process.env.DATABASE_URL;

const shouldUseSsl = () => {
  if (process.env.DATABASE_SSL === 'true') return true;
  if (process.env.DATABASE_SSL === 'false') return false;
  if (!connectionString) return false;
  return (
    connectionString.includes('neon.tech') ||
    connectionString.includes('sslmode=require') ||
    process.env.NODE_ENV === 'production'
  );
};

const poolConfig = connectionString
  ? {
      connectionString,
      ssl: shouldUseSsl() ? { rejectUnauthorized: false } : false,
      max: Number(process.env.DB_POOL_MAX) || 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    }
  : null;

const pool = poolConfig ? new Pool(poolConfig) : null;

if (pool) {
  pool.on('error', (err) => {
    console.error('Unexpected PostgreSQL pool error:', err.message);
  });
}

const query = async (text, params) => {
  if (!pool) {
    const error = new Error(
      'Database is not configured. Please set DATABASE_URL in your environment variables.'
    );
    error.statusCode = 500;
    throw error;
  }
  return pool.query(text, params);
};

const testConnection = async () => {
  if (!pool) {
    throw new Error('DATABASE_URL environment variable is missing.');
  }
  const result = await pool.query('SELECT NOW() AS current_time');
  return result.rows[0];
};

module.exports = {
  pool,
  query,
  testConnection,
  shouldUseSsl,
};
