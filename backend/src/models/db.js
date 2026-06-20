import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'letterdots',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Auto-test the connection pool
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('[Database] Connected successfully to MySQL database:', process.env.DB_NAME || 'letterdots');
    connection.release();
  } catch (err) {
    console.error('[Database] Connection to MySQL failed:', err.message);
    console.error('[Database] Please verify your MySQL server status and credentials in backend/.env');
  }
})();

export default pool;
