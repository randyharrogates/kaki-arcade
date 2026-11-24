import { mkdtempSync, rmSync, readFileSync, writeFileSync, utimesSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { politeFetch, resolve, USER_AGENT } from './resolve';
const dirs: string[] = [];
const rate = () => { const dir = mkdtempSync(join(tmpdir(), 'r25-http-')); dirs.push(dir); let time = 0; return { dir, now: () => time, wait: (ms: number) => { time += ms; return Promise.resolve(); } }; };
afterEach(() => { for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true }); });
it('uses local aliases without fetching, then recorded English Wikidata search', async () => {
  const fixture: unknown = JSON.parse(readFileSync(new URL('../../fixtures/http/wikidata-search-canberra.recorded.json', import.meta.url), 'utf8'));
  const fetch = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(fixture) }));
  const entity = { id: 'wd:Q3114', label: 'Canberra', aliases: ['Capital city'], type: 'city' };
  expect(await resolve(' capital CITY ', [entity], fetch)).toEqual({ source: 'local', entities: [entity] });
  expect(fetch).not.toHaveBeenCalled();
  const result = await resolve('Canberra', [], fetch, rate());
  expect(result).toHaveProperty('entities.length', 7);
  const recorded = fixture as { search: { id: string; label: string; description: string }[] };
  expect(result).toMatchObject({ entities: recorded.search.map((e) => ({ id: `wd:${e.id}`, label: e.label, description: e.description })) });
  expect(result).toHaveProperty('entities.0.id', 'wd:Q3114');
  expect(result).toMatchObject({ source: 'wikidata', entities: recorded.search.map((e) => ({ id: `wd:${e.id}` })) });
  expect(fetch).toHaveBeenCalledWith('https://www.wikidata.org/w/api.php?action=wbsearchentities&search=Canberra&language=en&format=json&type=item&limit=50', { redirect: 'manual', headers: { 'User-Agent': USER_AGENT } });
});
it('serialises concurrent starts at least one second apart per domain', async () => {
  let time = 0; const starts: number[] = [];
  const dir = mkdtempSync(join(tmpdir(), 'r25-limit-'));
  const raw = () => { starts.push(time); return Promise.resolve({ ok: true, json: () => Promise.resolve({}) }); };
  const sleep = (ms: number) => { if (ms > 10) time += ms; return Promise.resolve(); };
  const fetch = politeFetch(raw, () => time, sleep, dir);
  const other = politeFetch(raw, () => time, sleep, dir);
  await Promise.all([fetch('https://wikidata.org/a', { headers: {} }), other('https://wikidata.org/b', { headers: {} }), fetch('https://wikidata.org/c', { headers: {} })]);
  expect(starts).toEqual([0, 1000, 2000]); rmSync(dir, { recursive: true });
});
it('surfaces HTTP failure and malformed results', async () => {
  await expect(resolve('x', [], () => Promise.resolve({ ok: false, json: () => Promise.resolve({}) }), rate())).rejects.toThrow('failed');
  await expect(resolve('x', [], () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }), rate())).rejects.toThrow('Malformed');
});

it('retains every real candidate and prefers the exact chwee kueh label over the first alias', async () => {
  const fixture: unknown = JSON.parse(readFileSync(new URL('../../fixtures/http/wikidata-search-chwee-kueh.recorded.json', import.meta.url), 'utf8'));
  const result = await resolve('chwee kueh', [], () => Promise.resolve({ ok: true, json: () => Promise.resolve(fixture) }), rate());
  expect(result).toMatchObject({ exactMatches: ['wd:Q997361'], entities: [ { id: 'wd:Q5162437', label: 'Serabi', description: 'Indonesian traditional of rice pancake', exactLabel: false, exactAlias: true }, { id: 'wd:Q997361', exactLabel: true } ] });
});

it('resolves several names in one call', async () => {
  const entity = { id: 'wd:Q3114', label: 'Canberra', aliases: ['Capital city'], type: 'city' };
  expect(await resolve(['Canberra', 'Capital city'], [entity], vi.fn())).toEqual([{ source: 'local', entities: [entity] }, { source: 'local', entities: [entity] }]);
});
it('clears a stale lock and honours persisted request times', async () => {
  const config = rate(); let time = Date.now(); const sleeps: number[] = [];
  const file = join(config.dir, 'wikidata.org');
  writeFileSync(`${file}.lock`, ''); utimesSync(`${file}.lock`, new Date(time - 31_000), new Date(time - 31_000));
  writeFileSync(file, String(time));
  const client = politeFetch(() => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }), () => time, (ms) => { sleeps.push(ms); time += ms; return Promise.resolve(); }, config.dir);
  await client('https://wikidata.org/a', { headers: {} });
  expect(sleeps).toEqual([10, 990]); expect(readFileSync(file, 'utf8')).toBe(String(time)); expect(existsSync(`${file}.lock`)).toBe(false);
});

it.each(['9999999999999', 'NaN', 'Infinity'])('bounds an unsafe persisted timestamp %s', async (last) => {
  const config = rate(); const waits: number[] = []; let time = 100;
  writeFileSync(join(config.dir, 'wikidata.org'), last);
  const client = politeFetch(() => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }), () => time, (ms) => { waits.push(ms); time += ms; return Promise.resolve(); }, config.dir);
  await client('https://wikidata.org/a', { headers: {} });
  expect(waits).toEqual([1000]);
});
it('clears a stale lock with another caller waiting', async () => {
  const config = rate(); let time = Date.now(); const file = join(config.dir, 'wikidata.org');
  writeFileSync(`${file}.lock`, 'stale'); utimesSync(`${file}.lock`, new Date(time - 31000), new Date(time - 31000));
  writeFileSync(file, String(time));
  const starts: number[] = [];
  const raw = () => { starts.push(time); return Promise.resolve({ ok: true, json: () => Promise.resolve({}) }); };
  const wait = (ms: number) => { time += ms; return Promise.resolve(); };
  await Promise.all([politeFetch(raw, () => time, wait, config.dir)('https://wikidata.org/a', { headers: {} }), politeFetch(raw, () => time, wait, config.dir)('https://wikidata.org/b', { headers: {} })]);
  expect(starts).toHaveLength(2); expect((starts[1] ?? 0) - (starts[0] ?? 0)).toBeGreaterThanOrEqual(1000);
  expect(existsSync(`${file}.lock`)).toBe(false);
});
it('does not release a lock now owned by someone else', async () => {
  const config = rate(); const file = join(config.dir, 'wikidata.org');
  writeFileSync(file, '0');
  const client = politeFetch(() => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }), () => 0, () => { expect(readFileSync(`${file}.lock`, 'utf8')).not.toBe(''); writeFileSync(`${file}.lock`, 'other-owner'); return Promise.resolve(); }, config.dir);
  await client('https://wikidata.org/a', { headers: {} });
  expect(readFileSync(`${file}.lock`, 'utf8')).toBe('other-owner');
});
it('waits for each name to finish before resolving the next', async () => {
  const order: string[] = [];
  const fetch = async (url: string) => { const name = new URL(url).searchParams.get('search') ?? ''; order.push(`start ${name}`); await Promise.resolve(); order.push(`end ${name}`); return { ok: true, json: () => Promise.resolve({ search: [] }) }; };
  await resolve(['first', 'second'], [], fetch, rate());
  expect(order).toEqual(['start first', 'end first', 'start second', 'end second']);
});

it('refuses Wikidata search redirects without reading the body', async () => {
  const json = vi.fn();
  const client = vi.fn((_url: string, init: { redirect?: string }) => { expect(init.redirect).toBe('manual'); return Promise.resolve({ ok: true, status: 302, json }); });
  await expect(resolve('redirect', [], client, rate())).rejects.toThrow('Wikidata search failed');
  expect(client).toHaveBeenCalledTimes(1); expect(json).not.toHaveBeenCalled();
});

it('reports search-continue as truncated, including zero', async () => {
  for (const continuation of [0, 7]) expect(await resolve('x', [], () => Promise.resolve({ ok: true, json: () => Promise.resolve({ search: [], 'search-continue': continuation }) }), rate())).toMatchObject({ truncated: true });
  expect(await resolve('x', [], () => Promise.resolve({ ok: true, json: () => Promise.resolve({ search: [] }) }), rate())).toMatchObject({ truncated: false });
});
it('backs off on 429, honouring Retry-After, then succeeds (integrator fix, live run 2026-11-24)', async () => {
  const fixture: unknown = JSON.parse(readFileSync(new URL('../../fixtures/http/wikidata-search-canberra.recorded.json', import.meta.url), 'utf8'));
  const limited = { ok: false, status: 429, headers: { get: (h: string) => (h === 'retry-after' ? '7' : null) }, json: () => Promise.resolve({}) };
  const fetch = vi.fn().mockResolvedValueOnce(limited).mockResolvedValueOnce({ ok: true, status: 200, json: () => Promise.resolve(fixture) });
  const r = rate(); const waits: number[] = []; const wait = (ms: number) => { waits.push(ms); return r.wait(ms); };
  const result = await resolve('Canberra', [], fetch, { ...r, wait });
  expect(result).toHaveProperty('entities.0.id', 'wd:Q3114');
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(waits).toContain(7000);
});
it('gives up after four 429 answers', async () => {
  const limited = { ok: false, status: 429, headers: { get: () => null }, json: () => Promise.resolve({}) };
  const fetch = vi.fn(() => Promise.resolve(limited));
  const config = rate(); const waits: number[] = [];
  await expect(resolve('Canberra', [], fetch, { ...config, wait: (ms) => { waits.push(ms); return config.wait(ms); } })).rejects.toThrow('Wikidata search failed');
  expect(waits).toEqual([5000, 10000, 15000]);
  expect(fetch).toHaveBeenCalledTimes(4);
});

it.each([
  { code: 'ratelimited', info: 'slow down' },
  { code: 'maxlag', info: 'lagged' },
  { code: 'other-code', info: 'Rate limit exceeded' },
])('backs off on HTTP 200 Wikidata error $code, preserves its code on give-up', async (error) => {
  const limited = { ok: true, status: 200, json: () => Promise.resolve({ error }) };
  const fetch = vi.fn(() => Promise.resolve(limited));
  const config = rate(); const waits: number[] = [];
  await expect(resolve('x', [], fetch, { ...config, wait: (ms) => { waits.push(ms); return config.wait(ms); } })).rejects.toThrow(error.code);
  expect(fetch).toHaveBeenCalledTimes(4); expect(waits).toEqual([5000, 10000, 15000]);
  const recovery = vi.fn().mockResolvedValueOnce(limited).mockResolvedValueOnce({ ok: true, status: 200, json: () => Promise.resolve({ search: [] }) });
  expect(await resolve('x', [], recovery, rate())).toMatchObject({ entities: [] });
  expect(recovery).toHaveBeenCalledTimes(2);
});
