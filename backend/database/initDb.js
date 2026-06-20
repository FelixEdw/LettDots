import mysql from 'mysql2/promise';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environmental variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SCHEMA_FILE = path.join(__dirname, 'schema.sql');
const SEED_FILE = path.join(__dirname, 'seed.sql');

async function init() {
  let connection;
  try {
    console.log('[MySQL Init] Connecting to MySQL server...');
    // Connect to MySQL server (without specifying DB in case it does not exist yet)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    const dbName = process.env.DB_NAME || 'letterdots';
    console.log(`[MySQL Init] Creating database \`${dbName}\` if not exists...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await connection.query(`USE \`${dbName}\``);

    console.log('[MySQL Init] Resetting tables for fresh seed...');
    await connection.query('DROP TABLE IF EXISTS likes');
    await connection.query('DROP TABLE IF EXISTS comments');
    await connection.query('DROP TABLE IF EXISTS articles');
    await connection.query('DROP TABLE IF EXISTS users');

    console.log('[MySQL Init] Reading SQL files...');
    const schemaSql = await fs.readFile(SCHEMA_FILE, 'utf8');
    const seedSql = await fs.readFile(SEED_FILE, 'utf8');

    // Re-create connection with multipleStatements support to run multiple queries in one call
    await connection.end();
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: dbName,
      multipleStatements: true
    });

    console.log('[MySQL Init] Applying database schema...');
    await connection.query(schemaSql);
    console.log('[MySQL Init] Schema applied successfully.');

    console.log('[MySQL Init] Applying dummy seed data...');
    await connection.query(seedSql);
    console.log('[MySQL Init] Seed data applied successfully.');

    console.log('[MySQL Init] Database initialization complete!');
  } catch (err) {
    console.error('[MySQL Init] Failed to initialize database:', err);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

init();
