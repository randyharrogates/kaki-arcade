import { roomCodeVisibility } from '../../../tools/uat/room-code-visibility';
import { levelSelectFixture } from './level-select-fixture';
// Batch UAT only: deliberately not run in the T-13 Codex round (D-344 brief).
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { IncomingMessage, ServerResponse, Server } from 'node:http';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

it('TR-054 option A keeps eight cards inside 1920 × 1080 and removes focus motion when reduced', async () => {
  const requireWeb = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  interface BuildOutput { output: { type: string; code: string; fileName?:string; source?:string }[] }
  const { build } = await import(pathToFileURL(requireWeb.resolve('vite')).href) as { build: (config: unknown) => Promise<BuildOutput | BuildOutput[] | { close: () => void }> };
  const path = (value: string) => fileURLToPath(new URL(value, import.meta.url));
  const entry = path('./level-select.fixture.ts');
  const bundle = await build({ configFile: false,
    resolve: { alias: [{ find: /^preact$/, replacement: requireWeb.resolve('preact') }] },
    build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } },
    plugins: [{ name: 'level-select-fixture', resolveId: (id: string) => id === entry ? id : undefined, load: (id: string) => id === entry ? levelSelectFixture(path).replace("screen.update(game.publicView(state), 1920, 1080);", "screen.update(game.publicView(state), innerWidth, innerHeight);") + `
      import {roomCodeFixture} from '${path('../../../apps/web/src/room-code-test-fixture.ts')}';
      import {measureContentBounds} from '${path('./content-bounds.ts')}';
      const showCode=roomCodeFixture(()=>measureContentBounds(document.body,innerWidth,innerHeight));
      window.showCode=showCode;
 ` : undefined }],
  });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('No bundle');
  const chunk = output.output.find(item => item.type === 'chunk');
  if (!chunk) throw new Error('No chunk');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const reducedMotion of ['reduce', 'no-preference'] as const) {
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion, colorScheme: 'light' });
      await page.addStyleTag({ content: await readFile(path('../../../packages/ui/tokens.css'), 'utf8') });
      await page.addStyleTag({ content: await readFile(path('../../../games/tabao-rush/host/level-select.css'), 'utf8') });
      await page.addStyleTag({ content: await readFile(path('../../../packages/controller-kit/src/layout.css'), 'utf8') });
      await page.addStyleTag({ content: 'body { margin:0; }' });
      await page.addScriptTag({ type: 'module', content: chunk.code });
      await page.waitForSelector('.tr-level-card');
      expect(await page.locator('.tr-level-card').count()).toBe(8);
      await expect.poll(() => page.locator('header').innerText()).toContain('is choosing');
      expect(await page.locator('header').innerText()).not.toContain('on their phone');
      expect(await page.locator('.tr-level-card').evaluateAll(cards => cards.every(card => {
        const rect = card.getBoundingClientRect(); return rect.x >= 55 && rect.y >= 55 && rect.right <= 1865 && rect.bottom <= 1025 && card.scrollHeight <= card.clientHeight;
      }))).toBe(true);
      expect(await page.locator('.tr-level-focus').evaluate(node => getComputedStyle(node).transitionDuration)).toBe(reducedMotion === 'reduce' ? '0s' : '0.233s');
      await page.close();
    }
    for (const [width,height] of [[1920,1080],[1280,720]] as const) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      for (const file of ['../../../packages/ui/tokens.css','./level-select.css','../../../apps/web/src/style.css','../../../apps/web/src/room-code.css']) await page.addStyleTag({content:await readFile(path(file),'utf8')});
      await page.addScriptTag({type:'module',content:chunk.code});
      await page.waitForFunction(()=>Reflect.has(window,'showCode'));
      await page.evaluate(()=>{(Reflect.get(window,'showCode') as (phase:string)=>void)('level-select');});
      await page.waitForSelector('.room-code-chip:not([data-outgoing])');
      await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>undefined))));
      const probeStyle = await page.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
      try {
        expect(await page.evaluate(roomCodeVisibility)).toEqual({present:true,visible:true,uncovered:true,readable:true});
      } finally { await probeStyle.evaluate(node => node.parentNode?.removeChild(node)); }
      await page.close();
    }
    for (const [width, height, leader] of [[844, 390, true], [844, 390, false]] as const) {
      const page = await browser.newPage({ viewport: { width, height } });
      for (const file of ['../../../packages/ui/tokens.css', '../../../packages/controller-kit/src/layout.css']) await page.addStyleTag({ content: await readFile(path(file), 'utf8') });
      await page.addStyleTag({ content: 'body { margin:0; }' });
      await page.addScriptTag({ type: 'module', content: chunk.code });
      await page.waitForFunction(() => Reflect.has(window, 'renderPhone'));
      await page.evaluate(isLeader => { (Reflect.get(window, 'renderPhone') as (value: boolean) => void)(isLeader); }, leader);
      expect(await page.locator('.ka-layout-engine').getAttribute('data-fits')).toBe('true');
      expect(await page.getByText(leader ? /Watch the TV\./ : 'Mei is choosing the level', { exact: true }).count()).toBe(1);
      expect(await page.getByRole('button', { name: 'Choose', exact: true }).count()).toBe(leader ? 1 : 0);
      await page.close();
    }

  } finally { await browser.close(); }
}, 60000);

interface ReviewServer {
  middlewares: {use(path: string, callback: (request: IncomingMessage, response: ServerResponse, next: (error?: unknown) => void) => void): void};
  transformIndexHtml(path: string, html: string): Promise<string>;
  listen(): Promise<unknown>;
  close(): Promise<void>;
  httpServer: Server | null;
}

it('TR-054 production level-select controller requires landscape at 390 × 844', async () => {
  const requireWeb = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const { createServer } = await import(pathToFileURL(requireWeb.resolve('vite')).href) as { createServer: (config: unknown) => Promise<ReviewServer> };
  // Load the app config, including Preact, the real Rabakz bank and atlas plugins.
  const server = await createServer({
    configFile: fileURLToPath(new URL('../../../apps/web/vite.config.ts', import.meta.url)),
    root: fileURLToPath(new URL('../../../', import.meta.url)),
    resolve: { alias: [{ find: /^preact$/, replacement: requireWeb.resolve('preact') }] },
    server: { host: '127.0.0.1', port: 0, strictPort: false },
    plugins: [{ name: 'level-select-portrait-review', configureServer(dev: ReviewServer) {
      dev.middlewares.use('/level-select-portrait-review', (_request, response, next) => {
        void dev.transformIndexHtml('/level-select-portrait-review', `<!doctype html><html><body style="margin:0"><script type="module">
          import '/packages/ui/tokens.css';
          import '/packages/controller-kit/src/shell.css';
          import '/packages/controller-kit/src/layout.css';
          import {h,render} from 'preact';
          import {GameController} from '/apps/web/src/phone-route.tsx';
          import {createLevelSelect} from '/games/tabao-rush/src/level-select.ts';
          const game=createLevelSelect();
          const state=game.init(808,[{id:'p1',seat:1,name:'Mei',colour:'seat-1'}],{}, {data:{},saved:null,teams:false});
          render(h(GameController,{controller:{seat:1,name:'Mei',link:'connected',theme:'console'},view:{connected:true,seat:1,name:'Mei',leader:true,phase:'playing',gameLayout:game.controllerLayout(state,'p1'),gamePrivateView:null},send:()=>{}}),document.body);
        </script></body></html>`).then(html => { response.setHeader('Content-Type', 'text/html'); response.end(html); }).catch(next);
      });
    } }],
  });
  let browser;
  try {
    await server.listen();
    const address = server.httpServer?.address();
    if (!address || typeof address === 'string') throw new Error('No review server address');
    browser = await chromium.launch({ headless: true });
    const portrait = await browser.newPage({ viewport: { width:390, height:844 } });
    await portrait.goto(`http://127.0.0.1:${String(address.port)}/level-select-portrait-review`);
    await portrait.getByText('Turn your phone sideways', {exact:true}).waitFor();
    expect(await portrait.getByText('Turn your phone sideways', {exact:true}).isVisible()).toBe(true);
    expect(await portrait.locator('.ka-controller-play').isVisible()).toBe(false);
    expect(await portrait.locator('.phone-game-page').getAttribute('data-menu')).toBe('false');
    await portrait.close();
  } finally { await browser?.close(); await server.close(); }
}, 60000);
