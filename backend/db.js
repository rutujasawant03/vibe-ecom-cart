// backend/db.js
const mysql = require('mysql2/promise');
let pool = null;

async function initPool(cfg) {
  pool = mysql.createPool({
    host: cfg.host || 'localhost',
    user: cfg.user || 'root',
    password: cfg.password || '',
    database: cfg.database || 'vibe_ecom',
    port: cfg.port ? Number(cfg.port) : 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  const conn = await pool.getConnection();
  await conn.ping();
  conn.release();
  return pool;
}

function getPool() {
  if (!pool) throw new Error('DB pool not initialized');
  return pool;
}

module.exports = { initPool, getPool };
