import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import test from 'node:test';
import app from '../api/index.js';

test('vercel.json uses unified single-project config with API priority before SPA fallback', () => {
  const raw = fs.readFileSync('vercel.json', 'utf8');
  const config = JSON.parse(raw) as {
    services?: unknown;
    framework?: string;
    buildCommand?: string;
    outputDirectory?: string;
    rewrites?: { source: string; destination: string }[];
  };

  assert.equal(config.services, undefined, 'Must not use experimental multi-service mode');
  assert.equal(config.framework, 'vite');
  assert.equal(config.buildCommand, 'npm run build');
  assert.equal(config.outputDirectory, 'dist');
  assert.ok(Array.isArray(config.rewrites) && config.rewrites.length >= 3);

  const apiIdx = config.rewrites!.findIndex((r) => r.source === '/api/(.*)');
  const spaIdx = config.rewrites!.findIndex((r) => r.source === '/(.*)');
  assert.ok(apiIdx >= 0 && spaIdx > apiIdx, '/api/(.*) rewrite must come before /(.*) SPA fallback');
  assert.equal(config.rewrites![apiIdx].destination, '/api/index');
  assert.equal(config.rewrites![spaIdx].destination, '/index.html');
});

test('api/index.ts exports stateless Express app serving /api/* without returning HTML', async () => {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const base = `http://127.0.0.1:${address.port}`;

  try {
    const healthRes = await fetch(`${base}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as { ok: boolean; service: string };
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.service, 'sahayata-path-api');

    const schemesRes = await fetch(`${base}/api/schemes?q=Health`);
    assert.equal(schemesRes.status, 200);
    const schemesJson = (await schemesRes.json()) as { count: number; schemes: { id: string }[] };
    assert.equal(schemesJson.count, 1);
    assert.equal(schemesJson.schemes[0].id, 'swasthya-sathi');

    const notFoundRes = await fetch(`${base}/api/schemes/does-not-exist`);
    assert.equal(notFoundRes.status, 404);
    assert.ok((notFoundRes.headers.get('content-type') || '').includes('application/json'));
  } finally {
    await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
});
