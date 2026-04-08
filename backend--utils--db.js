const mysql = require('mysql2/promise');
require('dotenv').config();

// Aiven and other cloud MySQL providers require SSL
// If DB_SSL=true in your .env, SSL is enabled automatically
const useSSL = process.env.DB_SSL === 'true';

const pool = mysql.createPool({
  host:     process.env.DB_HOST || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 3306,
  user:     process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'frabetco_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  ...(useSSL && {
    ssl: { rejectUnauthorized: false }
  }),
});

pool.getConnection()
  .then(conn => {
    console.log('✅ MySQL connected to:', process.env.DB_HOST || 'localhost');
    conn.release();
  })
  .catch(err => {
    console.error('❌ MySQL connection FAILED:', err.message);
    console.error('   Check your .env: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_SSL');
  });

module.exports = pool;
