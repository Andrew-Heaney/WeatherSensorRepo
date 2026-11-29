import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildApp } from '../src/app.ts';

describe('GET /ping', () => {
  it('returns pong', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });

    const response = await app.inject({
      method: 'GET',
      url: '/ping',
    });

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { message: 'pong' });

    await app.close();
  });
  it('serves the OpenAPI spec at /docs/json', async () => {
    const app = buildApp({ dbPath: ':memory:', logger: false });

    const response = await app.inject({
      method: 'GET',
      url: '/docs/json',
    });

    assert.equal(response.statusCode, 200);
    const spec = response.json();
    assert.ok(spec.paths['/api/v1/readings']);
    assert.ok(spec.paths['/api/v1/summary']);

    await app.close();
  });
});
