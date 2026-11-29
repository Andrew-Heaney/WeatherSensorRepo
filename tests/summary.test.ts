import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildApp } from '../src/app.ts';

describe('GET /api/v1/summary', () => {
  it('calculates average within a custom date range', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });

    await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-1',
        timestamp: '2026-11-22T10:00:00.000Z',
        metrics: { temperature: 10, humidity: 60 },
      },
    });

    await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-1',
        timestamp: '2026-11-25T10:00:00.000Z',
        metrics: { temperature: 20, humidity: 80 },
      },
    });

    // Outside the custom range — should be excluded
    await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-1',
        timestamp: '2026-11-10T10:00:00.000Z',
        metrics: { temperature: 100, humidity: 100 },
      },
    });

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/summary?period=custom&from=2026-11-20&to=2026-11-28&metric=temperature&metric=humidity&statistic=avg',
    });

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), [
      { metric: 'humidity', statistic: 'avg', value: 70 },
      { metric: 'temperature', statistic: 'avg', value: 15 },
    ]);

    await app.close();
  });

  it('calculates min, max, and sum statistics', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });

    await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-1',
        timestamp: '2026-11-22T10:00:00.000Z',
        metrics: { temperature: 10 },
      },
    });

    await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-1',
        timestamp: '2026-11-25T10:00:00.000Z',
        metrics: { temperature: 20 },
      },
    });

    const baseUrl =
      '/api/v1/summary?period=custom&from=2026-11-20&to=2026-11-28&metric=temperature';

    const minRes = await app.inject({ method: 'GET', url: `${baseUrl}&statistic=min` });
    assert.equal(minRes.statusCode, 200);
    assert.deepEqual(minRes.json(), [
      { metric: 'temperature', statistic: 'min', value: 10 },
    ]);

    const maxRes = await app.inject({ method: 'GET', url: `${baseUrl}&statistic=max` });
    assert.equal(maxRes.statusCode, 200);
    assert.deepEqual(maxRes.json(), [
      { metric: 'temperature', statistic: 'max', value: 20 },
    ]);

    const sumRes = await app.inject({ method: 'GET', url: `${baseUrl}&statistic=sum` });
    assert.equal(sumRes.statusCode, 200);
    assert.deepEqual(sumRes.json(), [
      { metric: 'temperature', statistic: 'sum', value: 30 },
    ]);

    await app.close();
  });

  it('filters across multiple sensorIds and excludes other sensors', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });

    await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-1',
        timestamp: '2026-11-25T10:00:00.000Z',
        metrics: { temperature: 10 },
      },
    });

    await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-2',
        timestamp: '2026-11-25T10:00:00.000Z',
        metrics: { temperature: 30 },
      },
    });

    await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-3',
        timestamp: '2026-11-25T10:00:00.000Z',
        metrics: { temperature: 100 },
      },
    });

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/summary?period=custom&from=2026-11-20&to=2026-11-28&sensorId=sensor-1&sensorId=sensor-2&metric=temperature&statistic=avg',
    });

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), [
      { metric: 'temperature', statistic: 'avg', value: 20 },
    ]);

    await app.close();
  });

  it('matches sensorId and metric case-insensitively and excludes unrequested metrics', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });

    await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-1',
        timestamp: '2026-11-25T10:00:00.000Z',
        metrics: { temperature: 14.5, humidity: 70 },
      },
    });

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/summary?period=custom&from=2026-11-20&to=2026-11-28&sensorId=SENSOR-1&metric=Temperature&statistic=avg',
    });

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), [
      { metric: 'temperature', statistic: 'avg', value: 14.5 },
    ]);

    await app.close();
  });

  it('includes only recent readings when using a relative period like week', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
    const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();

    await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-1',
        timestamp: twoDaysAgo,
        metrics: { temperature: 12 },
      },
    });

    await app.inject({
      method: 'POST',
      url: '/api/v1/readings',
      payload: {
        sensorId: 'sensor-1',
        timestamp: tenDaysAgo,
        metrics: { temperature: 99 },
      },
    });

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/summary?period=week&sensorId=sensor-1&metric=temperature&statistic=avg',
    });

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), [
      { metric: 'temperature', statistic: 'avg', value: 12 },
    ]);

    await app.close();
  });

  it('returns an empty array when no readings match the filter', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/summary?period=custom&from=2026-11-20&to=2026-11-28&sensorId=unknown-sensor&metric=temperature&statistic=avg',
    });

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), []);

    await app.close();
  });

  it('rejects an invalid period with 400', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/summary?period=decade&metric=temperature&statistic=avg',
    });

    assert.equal(response.statusCode, 400);

    await app.close();
  });

  it('rejects a missing statistic with 400', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/summary?period=week&metric=temperature',
    });

    assert.equal(response.statusCode, 400);

    await app.close();
  });

  it('rejects an invalid statistic with 400', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/summary?period=week&metric=temperature&statistic=median',
    });

    assert.equal(response.statusCode, 400);

    await app.close();
  });
});
