#!/usr/bin/env node
/**
 * Apply SQL files from db/migrations/ in filename order.
 */
import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const migrationsDir = path.join(process.cwd(), 'db', 'migrations');

async function main() {
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    console.log('No hay migraciones en db/migrations/');
    return;
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3307),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? 'root',
    database: process.env.DB_NAME ?? 'schedder',
    multipleStatements: true,
  });

  await connection.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id VARCHAR(255) NOT NULL PRIMARY KEY,
      applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  for (const file of files) {
    const [rows] = await connection.query(
      'SELECT id FROM schema_migrations WHERE id = ? LIMIT 1',
      [file],
    );
    if (Array.isArray(rows) && rows.length > 0) {
      console.log(`skip  ${file}`);
      continue;
    }

    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    await connection.query(sql);
    await connection.query('INSERT INTO schema_migrations (id) VALUES (?)', [file]);
    console.log(`apply ${file}`);
  }

  await connection.end();
  console.log('Migraciones completadas.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
