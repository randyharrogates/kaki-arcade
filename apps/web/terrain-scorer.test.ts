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

it('returns only the score selected by Gemma within its judged band', async () => {
  upstream.mockResolvedValueOnce(judgment('EQUIVALENT')).mockResolvedValueOnce(judgment('{"score":99}'));
  expect(await request()).toEqual({ status: 200, body: { score: 99 } });
});
it('requires the named model for readiness and valid judgments for both scoring calls', async () => {
  upstream.mockRejectedValueOnce(new Error('offline'));
  expect((await request('ready')).status).toBe(503);
  upstream.mockResolvedValueOnce(judgment('UNRELATED', 'different-model'));
  expect((await request()).status).toBe(503);
  upstream.mockResolvedValueOnce(judgment('UNKNOWN'));
  expect((await request()).status).toBe(503);
  upstream.mockResolvedValueOnce(judgment('IDENTIFYING')).mockResolvedValueOnce(judgment('{"score":5}'));
  expect((await request()).status).toBe(503);
  upstream.mockResolvedValueOnce(judgment('ASSOCIATED')).mockRejectedValueOnce(new Error('offline'));
  expect((await request()).status).toBe(503);
});
