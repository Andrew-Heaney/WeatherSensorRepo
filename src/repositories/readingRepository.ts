import type { DatabaseSync } from 'node:sqlite';

export interface ReadingRow {
  sensorId: string;
  metric: string;
  value: number;
  recordedAt: string;
}

export interface WeatherDataSummary {
  metric: string;
  min: number;
  max: number;
  avg: number;
}

export class ReadingRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  insertMany(rows: ReadingRow[]): void {
    const stmt = this.db.prepare(`
      INSERT INTO readings (sensor_id, metric, value, recorded_at)
      VALUES (?, ?, ?, ?)
    `);

    this.db.exec('BEGIN');
    try {
      for (const row of rows) {
        stmt.run(row.sensorId, row.metric, row.value, row.recordedAt);
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  getAll(): ReadingRow[] {
    const stmt = this.db.prepare('SELECT * FROM readings;');

    return stmt.all().map((row) => ({
      metric: String(row.metric),
      sensorId: String(row.sensor_id),
      recordedAt: String(row.recorded_at),
      value: Number(row.value),
    }));
  }

  getSummary(from: string, to: string) : WeatherDataSummary[] {
    const stmt  = this.db.prepare(`SELECT 
                                    metric,
                                    MIN(value) AS min,
                                    MAX(value) AS max,
                                    AVG(value) AS avg
                                   FROM readings
                                   WHERE recorded_at >= ?
                                   AND recorded_at <= ?
                                   GROUP BY metric`);
    
    const result = stmt.all(from, to);

    return result.map((row) => ({
      metric: String(row.metric),
      min: Number(row.min),
      max: Number(row.max),
      avg: Number(row.avg)
      }));
      
  }
}
