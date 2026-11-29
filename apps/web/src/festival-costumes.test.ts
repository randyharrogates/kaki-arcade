import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { knownFestivalCook } from './festival-costumes';

afterEach(() => { vi.unstubAllGlobals(); });

it('publishes only the digests in the encrypted model filenames', () => {
  const folder = new URL('../public/festival/', import.meta.url);
  const checks: unknown = JSON.parse(readFileSync(new URL('checks.json', folder), 'utf8'));
  const files = readdirSync(folder).filter(file => /^[0-9a-f]{64}\.bin$/.test(file)).sort();
  expect(files).toHaveLength(8);
  expect(checks).toEqual(files.map(file => file.slice(0, -4)));
});

it('validates keys against a shared small digest list and retries a failed load', async () => {
  const token = 'ab'.repeat(32);
  const digest = createHash('sha256').update(Buffer.from(token, 'hex')).digest('hex');
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json([digest]));
  vi.stubGlobal('isSecureContext', true);
  vi.stubGlobal('fetch', fetch);
  expect(await knownFestivalCook('invalid')).toBe(false);
  await expect(knownFestivalCook(token)).rejects.toThrow('unavailable');
  expect(await Promise.all([knownFestivalCook(token), knownFestivalCook('12'.repeat(32))])).toEqual([true, false]);
  expect(fetch.mock.calls).toEqual([['/festival/checks.json'], ['/festival/checks.json']]);
});

it('uses a bodyless acknowledgement in the HTTP LAN preview', async () => {
  const token = 'cd'.repeat(32);
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(new Response(null, { status: 403 }));
  vi.stubGlobal('isSecureContext', false);
  vi.stubGlobal('fetch', fetch);
  expect(await knownFestivalCook(token)).toBe(true);
  expect(await knownFestivalCook(token)).toBe(false);
  expect(fetch).toHaveBeenCalledWith('/local-festival-check', {
    method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: token,
  });
});
