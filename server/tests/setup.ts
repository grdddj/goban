import { beforeEach, afterAll } from 'vitest';
import { unlinkSync, existsSync } from 'fs';
import { initDatabase, closeDatabase } from '../src/db/index.js';

const TEST_DB_PATH = './data/test.db';

// Set test environment
process.env.DATABASE_PATH = TEST_DB_PATH;
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';

export function setupTestDb() {
  beforeEach(() => {
    // Close any existing connection
    closeDatabase();

    // Delete test database if it exists
    if (existsSync(TEST_DB_PATH)) {
      unlinkSync(TEST_DB_PATH);
    }
    if (existsSync(`${TEST_DB_PATH}-wal`)) {
      unlinkSync(`${TEST_DB_PATH}-wal`);
    }
    if (existsSync(`${TEST_DB_PATH}-shm`)) {
      unlinkSync(`${TEST_DB_PATH}-shm`);
    }

    // Initialize fresh database
    initDatabase();
  });

  afterAll(() => {
    closeDatabase();

    // Clean up test database
    if (existsSync(TEST_DB_PATH)) {
      unlinkSync(TEST_DB_PATH);
    }
    if (existsSync(`${TEST_DB_PATH}-wal`)) {
      unlinkSync(`${TEST_DB_PATH}-wal`);
    }
    if (existsSync(`${TEST_DB_PATH}-shm`)) {
      unlinkSync(`${TEST_DB_PATH}-shm`);
    }
  });
}
