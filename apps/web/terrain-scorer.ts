import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { createInterface } from 'node:readline';
import { resolve } from 'node:path';
import type { IncomingMessage } from 'node:http';
import type { Connect, Plugin } from 'vite';

interface Reply { ready?: boolean; revision?: string; id?: number; score?: number; error?: string }
interface Pending { resolve: (score: number) => void; reject: (reason: Error) => void; timer: ReturnType<typeof setTimeout> }
const bank = 'apps/web/src/games/turing-terrain/src/secrets.json';
const revision = '1110a243fdf4706b3f48f1d95db1a4f5529b4d41';

// Start on demand so the other three games have no Python or model requirement.
class LocalModel {
  private child: ChildProcessWithoutNullStreams | undefined;
  private loading: Promise<string> | undefined;
  private serial = 0;
  private readonly waiting = new Map<number, Pending>();

  constructor(private readonly root: string) {}

  ready(): Promise<string> {
    if (this.loading) return this.loading;
    this.loading = new Promise<string>((resolveReady, rejectReady) => {
      const child = spawn(process.env.KAKI_TERRAIN_PYTHON ?? 'python3', [
        resolve(this.root, 'tools/terrain/model.py'), resolve(this.root, bank),
      ], { stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, TOKENIZERS_PARALLELISM: 'false', HF_HUB_OFFLINE: '1' } });
      this.child = child;
      const lines = createInterface({ input: child.stdout });
      const timeout = setTimeout(() => child.kill(), 60000);
      child.stderr.on('data', (chunk: Buffer) => process.stderr.write(chunk));
      const failed = () => {
        clearTimeout(timeout);
        lines.close();
        if (this.child !== child) return;
        this.loading = undefined;
        this.child = undefined;
        const error = new Error('Local word model unavailable. See tools/terrain/README.md.');
        rejectReady(error);
        for (const task of this.waiting.values()) {
          clearTimeout(task.timer);
          task.reject(error);
        }
        this.waiting.clear();
      };
      child.once('error', failed);
      child.once('exit', failed);
      child.stdin.on('error', () => child.kill());
      lines.on('line', line => {
        let reply: Reply;
        try { reply = JSON.parse(line) as Reply; } catch { child.kill(); return; }
        if (reply.ready && reply.revision === revision) {
          clearTimeout(timeout);
          resolveReady(revision);
        } else if (typeof reply.id === 'number') {
          const task = this.waiting.get(reply.id);
          if (!task) return;
          clearTimeout(task.timer);
          this.waiting.delete(reply.id);
          if (typeof reply.score === 'number' && Number.isInteger(reply.score) && reply.score >= 0 && reply.score <= 100) task.resolve(reply.score);
          else task.reject(new Error('Unable to score this clue.'));
        }
      });
    });
    return this.loading;
  }

  async score(secret: string, clue: string): Promise<number> {
    await this.ready();
    if (!this.child || this.waiting.size >= 32) throw new Error('Model busy');
    const child = this.child;
    const id = ++this.serial;
    return new Promise((resolveScore, reject) => {
      const timer = setTimeout(() => {
        this.waiting.delete(id);
        reject(new Error('Scoring timed out'));
      }, 6000);
      this.waiting.set(id, { resolve: resolveScore, reject, timer });
      child.stdin.write(JSON.stringify({ id, secret, clue }) + '\n');
    });
  }

  close(): void { this.child?.kill(); }
}

async function readClue(req: IncomingMessage) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw new Error('Expected JSON');
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const bytes of req) {
    const chunk = Buffer.isBuffer(bytes) ? bytes : Buffer.from(String(bytes));
    size += chunk.length;
    if (size > 1024) throw new Error('Clue too long');
    chunks.push(chunk);
  }
  const value: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!value || typeof value !== 'object' || !('secret' in value) || !('clue' in value)
    || typeof value.secret !== 'string' || typeof value.clue !== 'string'
    || !value.secret.trim() || !value.clue.trim() || value.secret.length > 64 || value.clue.length > 64) throw new Error('Invalid clue');
  return { secret: value.secret, clue: value.clue };
}

/** Same-origin endpoints in both local development and locally served production builds. */
export function terrainScorer(root: string): Plugin {
  const model = new LocalModel(root);
  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    if (req.url !== '/api/turing-terrain/ready' && req.url !== '/api/turing-terrain/score') { next(); return; }
    const ready = req.url.endsWith('/ready');
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== (ready ? 'GET' : 'POST')) { res.statusCode = 405; res.end('{}'); return; }
    void (async () => {
      if (ready) return { revision: await model.ready() };
      let text;
      try { text = await readClue(req); } catch { res.statusCode = 400; return { error: 'Invalid clue.' }; }
      return { score: await model.score(text.secret, text.clue) };
    })().then(result => res.end(JSON.stringify(result)), () => {
      res.statusCode = 503;
      res.end(JSON.stringify({ error: 'The local word model is unavailable.' }));
    });
  };
  return {
    name: 'turing-terrain-local-model',
    configureServer(server) { server.middlewares.use(middleware); server.httpServer?.once('close', () => { model.close(); }); },
    configurePreviewServer(server) { server.middlewares.use(middleware); server.httpServer.once('close', () => { model.close(); }); },
  };
}
