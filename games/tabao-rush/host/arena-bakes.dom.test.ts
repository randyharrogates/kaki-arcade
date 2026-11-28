// Integrator UAT: authored in A-15 round 3; deliberately not run by Codex.
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import type { IncomingMessage, ServerResponse, Server } from 'node:http';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

interface ReviewServer {
  middlewares: {use(path: string, callback: (request: IncomingMessage, response: ServerResponse, next: (error?: unknown) => void) => void): void};
  transformIndexHtml(path: string, html: string): Promise<string>;
  listen(): Promise<unknown>;
  close(): Promise<void>;
  httpServer: Server | null;
}

it('TR-052/TR-057/TR-058 shows each packed arena beneath the versus HUD at both details', async () => {
  const requireWeb = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const { createServer } = await import(pathToFileURL(requireWeb.resolve('vite')).href) as { createServer: (options: {configFile: false; root: string; server: {host: string; port: number}; plugins: {name: string; configureServer(dev: ReviewServer): void}[]}) => Promise<ReviewServer> };
  const server = await createServer({ configFile: false, root: fileURLToPath(new URL('../../../', import.meta.url)), server: { host: '127.0.0.1', port: 0 },
    plugins: [{ name: 'arena-bake-review', configureServer(dev) {
      dev.middlewares.use('/arena-bake-review', (_request, response, next) => {
        void dev.transformIndexHtml('/arena-bake-review', `<!doctype html><html><body style="margin:0">
        <main id="arena" style="width:1920px;height:1080px"></main><script type="module">
          import {createScreen} from '/games/tabao-rush/host/screen.ts';
          import {createRound} from '/games/tabao-rush/src/rules/game.ts';
          const params=new URLSearchParams(location.search),arena=params.get('arena'),detail=params.get('detail');
          const game=createRound({versus:true,levelId:arena});
          const state=game.init(808,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}],{}, {data:{},saved:null,teams:true});
          const view=game.publicView({...state,phase:'play'});
          const screen=await createScreen(document.querySelector('main'),{view,width:1920,height:1080,detail},()=>false);
          window.advanceArena=()=>screen.update({view:{...view,tick:view.tick+1},width:1920,height:1080});
          document.documentElement.dataset.ready='1';
        </script></body></html>`).then(html => { response.setHeader('Content-Type', 'text/html'); response.end(html); }).catch(next);
      });
    } }],
  });
  await server.listen();
  const browser = await chromium.launch({ headless: true });
  try {
    const address = server.httpServer?.address();
    if (!address || typeof address === 'string') throw new Error('No review server address');
    for (const arena of ['arena-1', 'arena-2', 'arena-3']) for (const detail of ['full', 'half']) {
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      const bakes: string[] = [];
      page.on('request', request => { if (/tabao-rush-level-arena-.*\.webp/.test(request.url())) bakes.push(request.url()); });
      await page.goto(`http://127.0.0.1:${String(address.port)}/arena-bake-review?arena=${arena}&detail=${detail}`);
      await page.addStyleTag({ content: await readFile(new URL('../../../packages/ui/tokens.css', import.meta.url), 'utf8') });
      await page.waitForSelector('html[data-ready="1"]');
      expect(bakes).toHaveLength(1); expect(bakes[0]).toContain(`tabao-rush-level-${arena}-${detail}.`);
      expect(await page.locator('canvas[aria-label="Wok the Fudge kitchen"]').count()).toBe(1);
      // Produces a real 1920 × 1080 review image with the bake and production HUD.
      const evidenceDir = process.env.KAKI_EVIDENCE_DIR;
      if (evidenceDir) {
        await mkdir(evidenceDir, { recursive: true });
        await page.screenshot({ path: join(evidenceDir, `A-15-${arena}-${detail}.png`) });
      }
      await page.evaluate(() => { (Reflect.get(window, 'advanceArena') as () => void)(); });
      expect(bakes).toHaveLength(1);
      await page.close();
    }
  } finally { await browser.close(); await server.close(); }
}, 120000);
