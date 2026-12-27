const fs = require('fs');
const path = require('path');
const { query, pool } = require('./db');

const initDatabase = async () => {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf-8');
  await query(sql);
};

if (require.main === module) {
  initDatabase()
    .then(() => {
      console.log('Database schema initialized successfully.');
      return pool?.end();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Failed to initialize database schema:', err.message);
      process.exit(1);
    });
}

module.exports = { initDatabase };
