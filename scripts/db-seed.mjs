#!/usr/bin/env node
/**
 * Apply SQL files from db/seeds/ in filename order.
 */
import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const seedsDir = path.join(process.cwd(), 'db', 'seeds');

async function main() {
  const files = fs
    .readdirSync(seedsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    console.log('No hay seeds en db/seeds/');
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

  for (const file of files) {
    const sql = fs.readFileSync(path.join(seedsDir, file), 'utf8');
    await connection.query(sql);
    console.log(`seed  ${file}`);
  }

  await connection.end();
  console.log('Seeds completados.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
