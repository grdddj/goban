import Database from 'better-sqlite3';
import { drizzle, BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { mkdirSync, existsSync, unlinkSync } from 'fs';
import { dirname } from 'path';
import * as schema from './schema.js';
import { sql } from 'drizzle-orm';

function getDatabasePath(): string {
  return process.env.DATABASE_PATH ?? './data/goban.db';
}

function ensureDirectoryExists(filePath: string): void {
  const dir = dirname(filePath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
}

let sqliteDb: Database.Database | null = null;
let drizzleDb: BetterSQLite3Database<typeof schema> | null = null;

export function initDatabase(): BetterSQLite3Database<typeof schema> {
  if (drizzleDb) {
    return drizzleDb;
  }

  const dbPath = getDatabasePath();
  ensureDirectoryExists(dbPath);
  sqliteDb = new Database(dbPath);
  sqliteDb.pragma('journal_mode = WAL');

  drizzleDb = drizzle(sqliteDb, { schema });

  // Run migrations/create tables
  drizzleDb.run(sql`
    CREATE TABLE IF NOT EXISTS shared_games (
      share_id TEXT PRIMARY KEY,
      board_size INTEGER NOT NULL CHECK (board_size IN (9, 13, 19)),
      moves_json TEXT NOT NULL,
      title TEXT,
      description TEXT,
      created_at TEXT NOT NULL,
      owner_token_hash TEXT NOT NULL
    )
  `);

  drizzleDb.run(sql`
    CREATE INDEX IF NOT EXISTS idx_created_at ON shared_games(created_at)
  `);

  return drizzleDb;
}

export function getDb(): BetterSQLite3Database<typeof schema> {
  if (!drizzleDb) {
    return initDatabase();
  }
  return drizzleDb;
}

export function closeDatabase(): void {
  if (sqliteDb) {
    sqliteDb.close();
    sqliteDb = null;
    drizzleDb = null;
  }
}

export function resetDatabase(): void {
  closeDatabase();

  const dbPath = getDatabasePath();
  const walPath = `${dbPath}-wal`;
  const shmPath = `${dbPath}-shm`;

  // Delete database files if they exist
  if (existsSync(dbPath)) unlinkSync(dbPath);
  if (existsSync(walPath)) unlinkSync(walPath);
  if (existsSync(shmPath)) unlinkSync(shmPath);

  // Re-initialize with fresh schema
  initDatabase();
}

export { schema };
