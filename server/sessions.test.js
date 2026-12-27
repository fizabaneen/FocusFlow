import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import app from './src/app.js';

test('session API', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'focusflow-test-'));
  const keys = ['FOCUSFLOW_DATA_DIR', 'VERCEL', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN',
    'KV_REST_API_URL', 'KV_REST_API_TOKEN', 'PEXELS_API_KEY'];
  const saved = new Map(keys.map((key) => [key, process.env[key]]));
  for (const key of keys) delete process.env[key];
  process.env.FOCUSFLOW_DATA_DIR = directory;
  const server = app.listen(0, '127.0.0.1');
  t.after(async () => {
    server.close();
    for (const [key, value] of saved) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    await rm(directory, { recursive: true, force: true });
  });
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  const token = randomUUID();
  const record = { id: randomUUID(), minutes: 50, completedAt: new Date().toISOString(), category: 'Work' };
  const request = (body, credential = token) => fetch(base + '/api/sessions', {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + credential, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  await t.test('keeps health and curated wallpapers available', async () => {
    assert.equal((await fetch(base + '/api/health')).status, 200);
    const result = await fetch(base + '/api/wallpapers?theme=classic');
    assert.equal((await result.json()).source, 'curated');
  });

  await t.test('validates payloads and enforces device isolation', async () => {
    assert.equal((await request(undefined, '')).status, 401);
    for (const invalid of [{ minutes: 0 }, { minutes: 181 }, { category: 'unknown' }, { id: '.' }, { completedAt: 'no' }]) {
      assert.equal((await request({ ...record, ...invalid })).status, 400);
    }
    const results = await Promise.all([request(record), request(record)]);
    assert.deepEqual(results.map((result) => result.status).sort(), [200, 201]);
    assert.equal((await request({ ...record, minutes: 55 })).status, 409);
    assert.deepEqual((await (await request()).json()).sessions, [record]);
    assert.deepEqual((await (await request(undefined, randomUUID())).json()).sessions, []);
  });

  await t.test('serverless storage fails explicitly and supports idempotent Redis writes', async () => {
    process.env.VERCEL = '1';
    assert.equal((await request(record)).status, 503);
    process.env.UPSTASH_REDIS_REST_URL = 'https://storage.invalid';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test';
    const realFetch = globalThis.fetch;
    const rows = new Map();
    t.mock.method(globalThis, 'fetch', (url, init) => {
      if (url !== process.env.UPSTASH_REDIS_REST_URL) return realFetch(url, init);
      assert.equal(init.headers.Authorization, 'Bearer test');
      const [op, owner, id, data] = JSON.parse(init.body);
      assert.ok(!owner.includes(token));
      const key = owner + id;
      let result;
      if (op === 'HSETNX') {
        result = rows.has(key) ? 0 : 1;
        if (result) rows.set(key, data);
      } else if (op === 'HGET') result = rows.get(key);
      else if (op === 'HVALS') result = [...rows.values()];
      else throw new Error('Unexpected operation');
      return Response.json({ result });
    });
    assert.equal((await request(record)).status, 201);
    assert.equal((await request(record)).status, 200);
    assert.deepEqual((await (await request()).json()).sessions, [record]);
  });
});
