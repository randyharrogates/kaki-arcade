import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Connect, ViteDevServer } from 'vite';
import { afterEach, expect, it, vi } from 'vitest';
import { terrainScorer } from './terrain-scorer';

const upstream = vi.fn<typeof fetch>();
afterEach(() => { vi.unstubAllGlobals(); upstream.mockReset(); });

function judgment(content: string, model = 'gemma3:4b') {
  return Response.json({ model, done: true, done_reason: 'stop', message: { content } });
}

async function request(path = 'score') {
  vi.stubGlobal('fetch', upstream);
  let middleware!: Connect.NextHandleFunction;
  const server = { middlewares: { use(fn: Connect.NextHandleFunction) { middleware = fn; } } };
  const configure = terrainScorer().configureServer;
  if (typeof configure !== 'function') throw new Error('Missing scorer middleware');
  await configure.call({} as never, server as ViteDevServer);
  const req = Object.assign(Readable.from([JSON.stringify({ secret: 'zebra', clue: 'striped equid' })]), {
    url: '/api/turing-terrain/' + path, method: path === 'ready' ? 'GET' : 'POST', headers: { 'content-type': 'application/json' },
  });
  return new Promise<{ status: number; body: unknown }>(resolve => {
    const res = { statusCode: 200, setHeader: vi.fn(), end(raw: string) { resolve({ status: res.statusCode, body: JSON.parse(raw) }); } };
    middleware(req as IncomingMessage, res as unknown as ServerResponse, () => { throw new Error('Unhandled route'); });
  });
}

it.each([1, 25, 26, 50, 51, 75, 76, 90, 91, 97, 100])('returns the single Gemma semantic similarity score at %i', async score => {
  upstream.mockResolvedValueOnce(judgment(JSON.stringify({ score })));
  expect(await request()).toEqual({ status: 200, body: { score } });
  expect(upstream).toHaveBeenCalledTimes(1);
  const body = upstream.mock.calls[0]?.[1]?.body;
  if (typeof body !== 'string') throw new Error('Expected Gemma scoring request');
  const payload = JSON.parse(body) as { messages: { role: string; content: string }[]; format: { properties: { score: unknown } } };
  const prompt = payload.messages[0]?.content;
  for (const term of ['semantic similarity', '1-25%', '26-50%', '51-75%', '76-90%', '91-100%']) {
    expect(prompt).toContain(term);
  }
  expect(payload.messages[1]).toEqual({ role: 'user', content: JSON.stringify({ secret: 'zebra', clue: 'striped equid' }) });
  expect(payload.format.properties.score).toEqual({ type: 'integer', minimum: 1, maximum: 100 });
});

it('requires the named model for readiness and a valid scoring response', async () => {
  upstream.mockRejectedValueOnce(new Error('offline'));
  expect((await request('ready')).status).toBe(503);
  upstream.mockResolvedValueOnce(judgment('{"score":95}', 'different-model'));
  expect((await request()).status).toBe(503);
  for (const content of ['UNKNOWN', '{"score":101}', '{"score":0}', '{"score":80.5}']) {
    upstream.mockResolvedValueOnce(judgment(content));
    expect((await request()).status).toBe(503);
  }
  upstream.mockRejectedValueOnce(new Error('offline'));
  expect((await request()).status).toBe(503);
});

it('preloads the same context size used to judge the first clue', async () => {
  upstream.mockResolvedValueOnce(Response.json({ model: 'gemma3:4b', done: true, done_reason: 'load' }));
  expect((await request('ready')).status).toBe(200);
  upstream.mockResolvedValueOnce(judgment('{"score":86}'));
  expect((await request()).status).toBe(200);
  for (const [, init] of upstream.mock.calls) {
    if (typeof init?.body !== 'string') throw new Error('Expected a JSON body');
    expect(JSON.parse(init.body)).toMatchObject({ options: { num_ctx: 1024 } });
  }
});
