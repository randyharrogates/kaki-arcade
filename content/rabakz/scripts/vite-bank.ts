import type { BuildOutput } from '../src/build';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { registerHooks } from 'node:module';
function required<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('Missing validated bank asset');
  return value;
}
/** Build validated, hashed bank bytes in memory for Vite; never ship the validator to phones. */
export function rabakzBank() {
  const id = 'virtual:rabakz-bank';
  const indexId = 'virtual:rabakz-bank-index';
  const downloadPath = '/rabakz/questions.json';
  let bank: BuildOutput | undefined;
  const images = new Map<string, Buffer>();
  const download = () => JSON.stringify({
    questions: bank?.chunks.flatMap(chunk => chunk.questions).filter(question => question.id.startsWith('otdb-')),
    credits: bank?.index.credits,
  }) + '\n';
  const plugin = {
    name: 'rabakz-bank',
    generateBundle(this: { emitFile: (asset: { type: 'asset'; fileName: string; source: string | Uint8Array }) => unknown }, _options: unknown, bundle: Record<string, { type: string; modules?: Record<string, unknown> }>) {
      if (!Object.values(bundle).some(file => file.type === 'chunk' && file.modules && ('\0' + id) in file.modules)) return;
      if (!bank) throw new Error('Missing Rabakz bank');
      this.emitFile({ type: 'asset', fileName: downloadPath.slice(1), source: download() });
      this.emitFile({ type: 'asset', fileName: 'assets/rabakz-pictures.json', source: JSON.stringify({
        pictures: [...images].map(([path, bytes]) => ({ file: path.slice(1), bytes: bytes.length })),
      }) + '\n' });
      for (const [path, bytes] of images) this.emitFile({ type: 'asset', fileName: path.slice(1), source: bytes });
    },
    configureServer(server: { middlewares: { use: (path: string, handler: (request: IncomingMessage, response: ServerResponse, next: (error?: unknown) => void) => void) => void } }) {
      server.middlewares.use('/rabakz/pictures/', (request, response, next) => {
        void plugin.load('\0' + id).then(() => {
          const bytes = images.get('/rabakz/pictures' + (request.url ?? ''));
          if (!bytes) { next(); return; }
          response.setHeader('Content-Type', bytes[0] === 0x89 ? 'image/png' : 'image/jpeg');
          response.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          response.end(bytes);
        }).catch(next);
      });
      server.middlewares.use(downloadPath, (request, response, next) => {
        if (request.url !== '/') { next(); return; }
        void plugin.load('\0' + id).then(() => {
          response.setHeader('Content-Type', 'application/json');
          response.setHeader('Content-Disposition', 'attachment; filename="kaki-arcade-rabakz-questions.json"');
          response.end(download());
        }).catch(next);
      });
    },
    resolveId(source: string) { return (source === id || source === indexId) ? '\0' + source : undefined; },
    async load(source: string) {
      if (source !== '\0' + id && source !== '\0' + indexId) return;
      if (bank) return `export default ${JSON.stringify(source === '\0' + indexId ? bank.index : { index: bank.index, files: bank.files })}`;
      const directory = fileURLToPath(new URL('../', import.meta.url));
      // Like the content package's CLI, resolve its extensionless TS imports in Node 24.
      // Scope the hook to that package and remove it once the tools entry has loaded.
      const hooks = registerHooks({ resolve(specifier, context, nextResolve) {
        if (context.parentURL?.startsWith(new URL('../', import.meta.url).href) && /^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier)) return nextResolve(`${specifier}.ts`, context);
        return nextResolve(specifier, context);
      } });
      const [tools, { readFacts }] = await Promise.all([import('@kaki/content-rabakz/tools'), import('./facts-io')]).finally(() => { hooks.deregister(); });
      const pictures = new Map(readdirSync(`${directory}/pictures`).map(name => {
        const bytes = readFileSync(`${directory}/pictures/${name}`);
        const format = tools.imageFormat(bytes);
        return [name, { bytes: bytes.length, format }] as const;
      }));
      const result = tools.buildBank({
        facts: readFacts(`${directory}/facts`),
        files: readdirSync(`${directory}/src/questions`).filter(name => name.endsWith('.json')).map(name => ({ name, text: readFileSync(`${directory}/src/questions/${name}`, 'utf8') })),
        blocklist: tools.parseBlocklist(readFileSync(`${directory}/blocklist.txt`, 'utf8')),
        pictures, hash: text => createHash('sha256').update(text).digest('hex'),
      });
      if (!result.output) throw new Error('Rabakz bank validation failed');
      // Rewrite picture references before re-hashing each unchanged category chunk structure.
      const paths = new Map(result.output.pictures.map(name => {
        const bytes = readFileSync(`${directory}/pictures/${name}`);
        const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
        const path = `/rabakz/pictures/${hash}/${name}`;
        images.set(path, bytes);
        return [name, path];
      }));
      const chunks = result.output.chunks.map(chunk => ({ ...chunk, questions: chunk.questions.map(q => q.picture ?
        { ...q, picture: { ...q.picture, file: required(paths.get(q.picture.file)) } } : q) }));
      const files = chunks.map(chunk => {
        const text = JSON.stringify(chunk) + '\n';
        const hash = createHash('sha256').update(text).digest('hex');
        return { name: `${chunk.category}.${hash.slice(0, 12)}.json`, text, hash };
      });
      const index = { ...result.output.index, categories: result.output.index.categories.map((entry, i) => ({
        ...entry, file: required(files[i]).name, hash: required(files[i]).hash, bytes: Buffer.byteLength(required(files[i]).text),
        pictures: entry.pictures.map(picture => ({ ...picture, file: required(paths.get(picture.file)) })),
      })) };
      bank = { ...result.output, index, chunks, files: [...files, { name: 'index.json', text: JSON.stringify(index) + '\n' }] };
      return `export default ${JSON.stringify(source === '\0' + indexId ? bank.index : { index: bank.index, files: bank.files })}`;
    },
  };
  return plugin;
}

