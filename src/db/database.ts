import { DatabaseSync } from 'node:sqlite';

export function createDatabase(dbPath = './weather.db'): DatabaseSync {
  const db = new DatabaseSync(dbPath);

  // Enable Write-Ahead Logging for better concurrent read/write performance on disk
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sensor_id TEXT NOT NULL,
      metric TEXT NOT NULL,
      value REAL NOT NULL,
      recorded_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_readings_lookup
      ON readings  (recorded_at, sensor_id, metric);
  `);

  return db;
}
