const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');
const { pool, testConnection } = require('./config/db');
const { initDatabase } = require('./config/initDb');

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    await testConnection();
    console.log('Connected to PostgreSQL database successfully.');

    if (process.env.AUTO_INIT_DB !== 'false') {
      await initDatabase();
      console.log('Database schema verified/initialized.');
    }
  } catch (err) {
    console.error('Database startup warning:', err.message);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`SCMS Backend server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });

  const gracefulShutdown = (signal) => {
    console.log(`${signal} received. Closing HTTP server and database pool...`);
    server.close(async () => {
      if (pool) {
        await pool.end();
      }
      console.log('Graceful shutdown complete.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
};

startServer();
