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
  sum: number;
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

  getSummary(from: string, to: string, sensor_id?: string[]) : WeatherDataSummary[] {
const params: string[] = [from,to]

    let sql  = `SELECT 
                  metric,
                  MIN(value) AS min,
                  MAX(value) AS max,
                  AVG(value) AS avg,
                  SUM(value) AS sum
                  FROM readings
                  WHERE recorded_at >= ?
                  AND recorded_at <= ?`;

    if (sensor_id && sensor_id.length > 0) {
      const sensorIds = sensor_id.map(() => '?').join(', ');
      sql += ` AND sensor_id IN (${sensorIds})`

      params.push(...sensor_id);
    }

    sql += ` GROUP BY metric`;

    let stmt = this.db.prepare(sql);
    
    const result = stmt.all(...params);

    return result.map((row) => ({
      metric: String(row.metric),
      min: Number(row.min),
      max: Number(row.max),
      avg: Number(row.avg),
      sum: Number(row.sum)
      }));
      
  }
}
