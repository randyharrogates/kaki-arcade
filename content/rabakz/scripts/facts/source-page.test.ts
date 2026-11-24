import { expect, it } from 'vitest';
import { fetchSourcePage } from './source-page';
import { politeFetch } from './resolve';
import type { Fetch } from './resolve';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const sources = [{ domain: 'example.org', org: 'a', tier: 1 as const }, { domain: 'other.org', org: 'b', tier: 1 as const }, { domain: 'worse.org', org: 'a', tier: 2 as const }];
it.each(['https://evil.test/x', 'https://other.org/x', 'http://example.org/x', 'https://worse.org/x'])('refuses redirect to %s before fetching it', async (target) => {
  const calls: string[] = [];
  const client: Fetch = (url, init) => { calls.push(url); expect(init.redirect).toBe('manual'); return Promise.resolve({ ok: false, status: 302, headers: { get: () => target }, json: () => Promise.resolve('') }); };
  await expect(fetchSourcePage('https://example.org/start', sources, client)).rejects.toThrow(target);
  expect(calls).toEqual(['https://example.org/start']);
});
it('follows same-organisation relative redirects and records the final URL with every hop limited', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'r26-redirect-')); let time = 0; const starts: number[] = [];
  try {
    const client = politeFetch((url, init) => { starts.push(time); expect(init.redirect).toBe('manual'); return Promise.resolve(url.endsWith('/start') ? { ok: false, status: 301, headers: { get: () => '/end' }, json: () => Promise.resolve('') } : { ok: true, status: 200, json: () => Promise.resolve('page') }); }, () => time, (ms) => { time += ms; return Promise.resolve(); }, dir);
    expect(await fetchSourcePage('https://example.org/start', sources, client)).toEqual({ body: 'page', finalUrl: 'https://example.org/end' });
    expect(starts).toEqual([0, 1000]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
it('allows three redirects but refuses the fourth hop and names its target', async () => {
  let calls = 0;
  const client: Fetch = () => Promise.resolve({ ok: false, status: 302, headers: { get: () => `/${String(++calls)}` }, json: () => Promise.resolve('') });
  await expect(fetchSourcePage('https://example.org/0', sources, client)).rejects.toThrow('https://example.org/4');
  expect(calls).toBe(4);
});

it('reports an unparseable Location as a source-fetch refusal', async () => {
  await expect(fetchSourcePage('https://example.org/start', sources, () => Promise.resolve({ ok: false, status: 302, headers: { get: () => 'http://[' }, json: () => Promise.resolve('') }))).rejects.toThrow('source-fetch: refused redirect to http://[');
});

it('Node fetch exposes a real 302 and Location through the source-page fetch path', async () => {
  const { createServer } = await import('node:http');
  const requests: string[] = [];
  const server = createServer((req, res) => { requests.push(req.url ?? ''); res.writeHead(302, { Location: 'https://evil.test/followed' }); res.end(); });
  try {
    await new Promise<void>((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
    const address = server.address(); if (!address || typeof address === 'string') throw new Error('Missing address');
    const client: Fetch = async (_url, init) => {
      expect(init.redirect).toBe('manual');
      const response = await fetch(`http://127.0.0.1:${String(address.port)}/start`, init);
      expect(response.status).toBe(302); expect(response.headers.get('location')).toBe('https://evil.test/followed');
      return { status: response.status, headers: response.headers, ok: response.ok, json: () => response.text() };
    };
    // The real transport is loopback; source-page still validates the logical approved URL.
    await expect(fetchSourcePage('https://example.org/start', sources, client)).rejects.toThrow('source-fetch: refused redirect to https://evil.test/followed');
    expect(requests).toEqual(['/start']);
  } finally { if (server.listening) await new Promise<void>((done, reject) => { server.close((error) => { if (error) reject(error); else done(); }); }); }
});
