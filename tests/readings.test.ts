import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildApp } from '../src/app.ts';

describe('POST /api/v1/readings', () => {
  it('stores valid sensor metrics and normalizes timestamp to UTC', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });

    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-1',
        timestamp: '2026-11-25T12:00:00+01:00',
        metrics: {
          temperature: 14.5,
          humidity: 78,
        },
      },
    });

    assert.equal(response.statusCode, 201);
    assert.deepEqual(response.json(), {
      sensorId: 'sensor-1',
      recordedAt: '2026-11-25T11:00:00.000Z',
      metricsStored: 2,
    });

    await app.close();
  });

  it('rejects an empty metrics object with 400', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });

    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-1',
        metrics: {},
      },
    });

    assert.equal(response.statusCode, 400);

    await app.close();
  });
});
