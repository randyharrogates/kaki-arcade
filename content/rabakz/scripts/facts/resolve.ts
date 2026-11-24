import { randomUUID } from 'node:crypto';
import { renameSync, mkdirSync, openSync, closeSync, statSync, unlinkSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve as pathResolve } from 'node:path';
import type { Entity } from '../../src/facts';
import { promptKey } from '../../src/text';
import { localResolve } from './graph';

export const USER_AGENT = 'KakiArcadeRabakzTools/0.1';
export type Fetch = (url: string, init: { headers: Record<string, string>; redirect?: 'manual' }) => Promise<{ status?: number; headers?: { get(name: string): string | null }; ok: boolean; json(): Promise<unknown> }>;
const defaultDir = pathResolve(import.meta.dirname, '../../.facts-cache/ratelimit');
function releaseLock(lock: string, token: string): void {
  try { if (readFileSync(lock, 'utf8') === token) unlinkSync(lock); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
}
/** The exclusive file lock shares request-start spacing across processes. */
export function politeFetch(fetch: Fetch, now = Date.now, wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms)), dir = defaultDir): Fetch {
  return async (url, init) => {
    mkdirSync(dir, { recursive: true });
    const file = join(dir, new URL(url).hostname); const lock = `${file}.lock`;
    const token = randomUUID();
    for (;;) {
      try { const fd = openSync(lock, 'wx'); try { writeFileSync(fd, token); } finally { closeSync(fd); } break; }
      catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
        try { if (now() - statSync(lock).mtimeMs > 30_000) { const stale = `${lock}.${randomUUID()}.stale`; renameSync(lock, stale); unlinkSync(stale); } } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e; }
        await wait(10);
      }
    }
    try {
      const last = existsSync(file) ? Number(readFileSync(file, 'utf8')) : undefined;
      if (last !== undefined) { const current = now(); const safeLast = Number.isFinite(last) && last <= current ? last : current; const delay = Math.min(1000, safeLast + 1000 - current); if (delay > 0) await wait(delay); }
      writeFileSync(file, String(now()));
    } finally { releaseLock(lock, token); }
    return fetch(url, init);
  };
}
export interface RateLimit { now: () => number; wait: (ms: number) => Promise<void>; dir: string }
const clients = new WeakMap<Fetch, Fetch>();
export async function resolve(name: string | readonly string[], entities: readonly Entity[], fetch: Fetch, rate?: RateLimit): Promise<unknown> {
  if (typeof name !== 'string') {
    const results: unknown[] = [];
    for (const item of name) results.push(await resolve(item, entities, fetch, rate));
    return results;
  }
  const local = localResolve(name, entities);
  if (local.length) return { source: 'local', entities: local };
  const url = new URL('https://www.wikidata.org/w/api.php');
  url.search = new URLSearchParams({ action: 'wbsearchentities', search: name, language: 'en', format: 'json', type: 'item', limit: '50' }).toString();
  let client = clients.get(fetch);
  if (!client) { client = rate ? politeFetch(fetch, rate.now, rate.wait, rate.dir) : politeFetch(fetch); clients.set(fetch, client); }
  // Wikidata answers 429 (or 503) when it wants clients to slow down: honour Retry-After
  // (seconds), else back off 5 s, 10 s, 15 s, and give up after four attempts.
  const pause = rate?.wait ?? ((ms: number) => new Promise<void>((done) => setTimeout(done, ms)));
  interface SearchBody { error?: { code?: string; info?: string }; 'search-continue'?: unknown; search?: { id: string; label?: string; description?: string; aliases?: string[]; match?: { type: string; text: string } }[] }
  let data: SearchBody = {};
  for (let attempt = 1; attempt <= 4; attempt++) {
    const response = await client(url.href, { redirect: 'manual', headers: { 'User-Agent': USER_AGENT } });
    const httpLimited = response.status === 429 || response.status === 503;
    data = response.ok && !httpLimited && !(response.status !== undefined && response.status >= 300 && response.status < 400) ? await response.json() as SearchBody : {};
    const error = data.error;
    const bodyLimited = error && (['ratelimited', 'maxlag'].includes(error.code ?? '') || /rate[ -]?limit/i.test(error.info ?? ''));
    if ((httpLimited || bodyLimited) && attempt < 4) {
      const after = Number(response.headers?.get('retry-after'));
      await pause(Math.min(60_000, Number.isFinite(after) && after > 0 ? after * 1000 : 5000 * attempt));
      continue;
    }
    if (!response.ok || (response.status !== undefined && response.status >= 300 && response.status < 400)) throw new Error('Wikidata search failed');
    if (error) throw new Error(`Wikidata search failed: ${error.code ?? 'unknown'}: ${error.info ?? ''}`);
    break;
  }
  if (!Array.isArray(data.search)) throw new Error('Malformed Wikidata search response');
  const candidates = data.search.map((e) => ({ id: `wd:${e.id}`, label: e.label ?? e.id, description: e.description ?? '', exactLabel: promptKey(e.label ?? '') === promptKey(name), exactAlias: [...(e.aliases ?? []), ...(e.match?.type === 'alias' ? [e.match.text] : [])].some((a) => promptKey(a) === promptKey(name)) }));
  const labels = candidates.filter((e) => e.exactLabel); const matches = labels.length ? labels : candidates.filter((e) => e.exactAlias);
  return { source: 'wikidata', truncated: data['search-continue'] !== undefined, entities: candidates, exactMatches: matches.map((e) => e.id) };
}
