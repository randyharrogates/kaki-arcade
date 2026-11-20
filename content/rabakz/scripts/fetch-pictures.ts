// RZ-002, RZ-024, RZ-025; staging only. Human photo/licence review is required before import.
import { mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FREE_LICENCE_PATTERN, LIMITS } from '../src/schema';

export interface PictureSpec {
  id: string;
  category: string;
  prompt: string;
  options: string[];
  answer: string;
  difficulty: string;
  commons: string[];
  altHint: string;
  /** Extension is selected from the downloaded thumbnail's MIME type. */
  fileName: string;
}
interface Info {
  url: string;
  descriptionurl: string;
  thumburl?: string;
  thumbwidth?: number;
  thumbheight?: number;
  width: number;
  height: number;
  mime: string;
  extmetadata?: Record<string, { value: string }>;
}
interface Page { title: string; index?: number; imageinfo?: Info[] }
interface ApiResult { query?: { pages?: Record<string, Page> }; error?: { info: string } }
export interface PhotoResult {
  id: string;
  status: 'saved' | 'answer leak' | 'too big' | 'no acceptable photo' | 'error';
  title?: string;
  sourceUrl?: string;
  licence?: string;
  credit?: string;
  /** Unabridged attribution retained for the integrator's licence review. */
  artistRaw?: string;
  metadata?: Info['extmetadata'];
  file?: string;
  bytes?: number;
  width?: number;
  height?: number;
  flags?: string[];
  error?: string;
}

export function mapLicence(value: string): string | null {
  const cleaned = value.trim().replace(/\s+/g, ' ');
  if (/^public domain$/i.test(cleaned)) return 'Public domain';
  if (/^CC0(?: 1\.0)?$/i.test(cleaned)) return 'CC0 1.0';
  const canonical = cleaned.toUpperCase();
  return FREE_LICENCE_PATTERN.test(canonical) ? canonical : null;
}

export function cleanCredit(value: string): string {
  const entities: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
  return value.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (_, entity: string) => {
      if (entity.startsWith('#')) {
        const code = entity.toLowerCase().startsWith('#x')
          ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
        return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ' ';
      }
      return entities[entity.toLowerCase()] ?? ' ';
    }).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80).trim();
}

export function answerLeaks(answer: string, ...values: string[]): boolean {
  const normalise = (value: string): string => {
    let decoded = value;
    try { decoded = decodeURIComponent(value); } catch { /* Keep malformed URL text for review. */ }
    return decoded.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  };
  const bare = normalise(answer.replace(/^(the|a|an) /i, ''));
  return values.some((value) => ` ${normalise(value)} `.includes(` ${bare} `));
}

const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

/** Every HTTP request, including thumbnail downloads, passes through this serial limiter. */
export function politeFetch(fetcher: typeof fetch = fetch, gapMs = 2000): typeof fetch {
  let last = 0;
  return async (input, init) => {
    const headers = new Headers(init?.headers);
    headers.set('User-Agent', 'KakiArcadeBuild/0.1 (private project)');
    for (let attempt = 0; ; attempt += 1) {
      const wait = gapMs - (Date.now() - last);
      if (wait > 0) await new Promise((done) => setTimeout(done, wait));
      last = Date.now();
      const response = await fetcher(input, {
        ...init,
        headers,
        signal: AbortSignal.timeout(30_000),
      });
      // Wikimedia rate-limits with 429: wait as told (Retry-After, else 30 s) and retry a few times.
      if (response.status === 429 && attempt < 4) {
        const told = Number(response.headers.get('retry-after'));
        const pause = Number.isFinite(told) && told > 0 ? Math.min(told, 120) * 1000 : 30_000;
        await new Promise((done) => setTimeout(done, pause));
        continue;
      }
      if (!response.ok) throw new Error(`HTTP ${String(response.status)}`);
      return response;
    }
  };
}

export async function fetchPictures(
  spec: PictureSpec,
  request: typeof fetch,
  save: (file: string, bytes: Uint8Array) => Promise<void>,
  candidates = 1,
  onSaved?: (result: PhotoResult) => void,
): Promise<PhotoResult[]> {
  if (!Number.isSafeInteger(candidates) || candidates < 1) throw new Error('--candidates must be a positive integer');
  const results: PhotoResult[] = [];
  const seen = new Set<string>();
  const query = async (search: string, width: number, title?: string): Promise<Page[]> => {
    const params = new URLSearchParams({ action: 'query', format: 'json', prop: 'imageinfo',
      iiprop: 'url|size|mime|extmetadata', iiurlwidth: String(width) });
    if (title === undefined) {
      params.set('generator', 'search'); params.set('gsrnamespace', '6');
      params.set('gsrsearch', search); params.set('gsrlimit', '10');
    } else params.set('titles', title);
    const data = await (await request(`https://commons.wikimedia.org/w/api.php?${params.toString()}`)).json() as ApiResult;
    if (data.error) throw new Error(data.error.info);
    return Object.values(data.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  };
  let tooBig = false;
  for (const search of spec.commons) {
    const pages = await query(search, 640);
    const preferred = (page: Page): number => {
      const info = page.imageinfo?.[0];
      return info && info.width >= 640 && info.width > info.height ? 1 : 0;
    };
    pages.sort((a, b) => preferred(b) - preferred(a));
    for (const page of pages) {
      if (seen.has(page.title)) continue;
      seen.add(page.title);
      let info = page.imageinfo?.[0];
      if (!info || !extensions[info.mime]) continue;
      const licence = mapLicence(info.extmetadata?.LicenseShortName?.value ?? '');
      const artistRaw = info.extmetadata?.Artist?.value ?? '';
      const credit = cleanCredit(artistRaw);
      if (!licence || !credit || !info.descriptionurl || !info.thumburl) continue;
      let response = await request(info.thumburl);
      let bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.byteLength > LIMITS.pictureBytes) {
        const smaller = (await query(search, 480, page.title))[0]?.imageinfo?.[0];
        if (!smaller?.thumburl) { tooBig = true; continue; }
        info = smaller;
        response = await request(smaller.thumburl);
        bytes = new Uint8Array(await response.arrayBuffer());
      }
      if (bytes.byteLength > LIMITS.pictureBytes) { tooBig = true; continue; }
      const mime = response.headers.get('content-type')?.split(';')[0]?.trim() ?? '';
      const ext = extensions[mime];
      if (!ext) continue;
      const width = info.thumbwidth;
      const height = info.thumbheight;
      if (!width || !height) continue;
      const file = `${spec.fileName}${candidates > 1 ? `-${String(results.length + 1)}` : ''}.${ext}`;
      const leak = answerLeaks(spec.answer, artistRaw, credit, info.descriptionurl);
      const flags = [];
      if (leak) flags.push('answer leak');
      if (cleanCredit(artistRaw).length === 80) flags.push('credit may be truncated; review full attribution');
      await save(file, bytes);
      const result: PhotoResult = { id: spec.id, status: leak ? 'answer leak' : 'saved', title: page.title,
        sourceUrl: info.descriptionurl, licence, credit, artistRaw, metadata: info.extmetadata,
        file, bytes: bytes.byteLength, width, height, flags };
      results.push(result);
      onSaved?.(result);
      if (results.length >= candidates) return results;
    }
  }
  return results.length ? results : [{ id: spec.id, status: tooBig ? 'too big' : 'no acceptable photo' }];
}

/** Compatibility helper for callers requesting one photo. */
export async function fetchPicture(
  spec: PictureSpec,
  request: typeof fetch,
  save: (file: string, bytes: Uint8Array) => Promise<void>,
): Promise<PhotoResult> {
  const result = (await fetchPictures(spec, request, save))[0];
  if (!result) throw new Error('Missing photo result');
  return result;
}

export async function main(args: string[]): Promise<void> {
  let out: string | undefined;
  let only: string[] | undefined;
  let dry = false;
  let candidates = 1;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--dry-run') dry = true;
    else if (arg === '--out' || arg === '--only' || arg === '--candidates') {
      const value = args[++i];
      if (!value || value.startsWith('--')) throw new Error(`Missing value for ${arg}`);
      if (arg === '--out') out = value;
      else if (arg === '--only') only = value.split(',');
      else {
        candidates = Number(value);
        if (!/^\d+$/.test(value) || !Number.isSafeInteger(candidates) || candidates < 1) {
          throw new Error('--candidates must be a positive integer');
        }
      }
    } else throw new Error(`Unknown argument: ${arg ?? ''}`);
  }
  const root = fileURLToPath(new URL('../', import.meta.url));
  const specs = JSON.parse(await readFile(join(root, 'picture-specs.json'), 'utf8')) as PictureSpec[];
  if (only?.some((id) => !specs.some((spec) => spec.id === id))) throw new Error('Unknown --only id');
  const selected = specs.filter((spec) => !only || only.includes(spec.id));
  if (dry) {
    for (const spec of selected) process.stdout.write(`${spec.id}: ${spec.commons.join(' | ')}\n`);
    return;
  }
  if (!out) throw new Error('--out <staging folder> is required');
  const target = resolve(out);
  const pictures = join(root, 'pictures');
  if (target === pictures || target.startsWith(`${pictures}/`)) throw new Error('Use a staging folder outside pictures');
  await mkdir(target, { recursive: true });
  const actual = await realpath(target);
  const canonicalRoot = await realpath(root);
  const forbidden = join(canonicalRoot, 'pictures');
  if (actual === forbidden || actual.startsWith(`${forbidden}/`)) throw new Error('Use a staging folder outside pictures');
  const results: PhotoResult[] = [];
  const request = politeFetch();
  for (const spec of selected) {
    const saved: PhotoResult[] = [];
    try {
      results.push(...await fetchPictures(spec, request, async (file, bytes) => {
        await writeFile(join(actual, file), bytes, { flag: 'wx' });
      }, candidates, (result) => { saved.push(result); }));
    } catch (error) {
      results.push(...saved, { id: spec.id, status: 'error', error: String(error) });
    }
    await writeFile(join(actual, 'fetch-report.json'), `${JSON.stringify({ results,
      noAcceptablePhoto: results.filter((result) => !result.file).map(({ id, status }) => ({ id, status })),
    }, null, 2)}\n`);
    process.stdout.write(`${spec.id}: ${results.at(-1)?.status ?? 'error'}\n`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error: unknown) => {
    process.stderr.write(`${String(error)}\n`); process.exitCode = 1;
  });
}
