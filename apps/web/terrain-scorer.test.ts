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

it.each([['UNRELATED', 7], ['IDENTIFYING', 52], ['ASSOCIATED', 93], ['EQUIVALENT', 100], ['UNRELATED', 1]])(
  'accepts the direct Gemma score for %s at %i', async (category, score) => {
    upstream.mockResolvedValueOnce(judgment(category)).mockResolvedValueOnce(judgment(JSON.stringify({ score })));
    expect(await request()).toEqual({ status: 200, body: { score } });
    const body = upstream.mock.calls[1]?.[1]?.body;
    if (typeof body !== 'string') throw new Error('Expected Gemma scoring request');
    const payload = JSON.parse(body) as { format: { properties: { score: unknown } } };
    expect(payload.format.properties.score).toEqual({ type: 'integer', minimum: 1, maximum: 100 });
  },
);
it('requires the named model for readiness and valid judgments for both scoring calls', async () => {
  upstream.mockRejectedValueOnce(new Error('offline'));
  expect((await request('ready')).status).toBe(503);
  upstream.mockResolvedValueOnce(judgment('UNRELATED', 'different-model'));
  expect((await request()).status).toBe(503);
  upstream.mockResolvedValueOnce(judgment('UNKNOWN'));
  expect((await request()).status).toBe(503);
  upstream.mockResolvedValueOnce(judgment('IDENTIFYING')).mockResolvedValueOnce(judgment('{"score":101}'));
  expect((await request()).status).toBe(503);
  upstream.mockResolvedValueOnce(judgment('ASSOCIATED')).mockRejectedValueOnce(new Error('offline'));
  expect((await request()).status).toBe(503);
});
