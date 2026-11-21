import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

it('PLAT-022 CTRL-001 CTRL-005 scoreboard headers reserve status and D-407 targets', async () => {
  const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
  const entry = path('./phone-leader-header-fixture.tsx');
  // Match phone-results-fit.dom.test.ts: isolate browser dependencies before they
  // pull host/game sessions (and app-only virtual modules) into this fixture.
  const built = await build({ configFile: false, define: { 'import.meta.env.DEV': 'false' }, plugins: [preact(), {
    name: 'phone-leader-header-fixture',
    resolveId: id => id === entry ? id : undefined,
    load(id) {
      if (id.endsWith('/phone-browser.ts')) return 'export const phoneBrowserDependencies = () => ({});';
      if (id.endsWith('/phone-demo.ts')) return 'export const phoneDemo = () => null;';
      if (id.endsWith('/apps/web/src/controller-images.ts')) return 'export const preloadControllerImages = async () => ({});';
      if (id !== entry) return;
      return `import {render} from 'preact';
        import {GameController} from '${path('./phone-route.tsx')}';
        window.draw = leader => {
          const view = {connected:true,seat:leader?1:2,name:'R19Mango',colour:'var(--ka-seat-1)',leader,
            phase:'playing',theme:'rabakz',title:'',detail:'',picker:{game:{id:'rabakz'}},
            gameLayout:{revision:1,controls:[{kind:'options',id:'continue',audience:'leader',options:[{id:'next',label:'Continue'}]}]},
            gamePrivateView:{revision:1,blocks:[]}};
          render(<GameController controller={{seat:view.seat,name:view.name,theme:'rabakz',link:'connected'}} view={view} send={()=>{}} sessionCommand={()=>{}} leave={()=>{}}/>,document.body);
        };`;
    },
  }], build: { write: false, minify: false, lib: { entry, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } } });
  const output = Array.isArray(built) ? built[0] : built;
  if (!output || !('output' in output)) throw new Error('Missing header bundle');
  const chunk = output.output.find(item => item.type === 'chunk');
  if (!chunk) throw new Error('Missing header code');
  const browser = await chromium.launch({ headless: true });
  try {
    const evidenceDir = process.env.KAKI_EVIDENCE_DIR;
    if (evidenceDir) await mkdir(evidenceDir, { recursive: true });
    const page = await browser.newPage();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const file of ['../../../packages/ui/tokens.css', './style.css', './team-setup.css']) {
      await page.addStyleTag({ content: await readFile(path(file), 'utf8') });
    }
    for (const asset of output.output) if (asset.type === 'asset' && asset.fileName.endsWith('.css')) {
      await page.addStyleTag({ content: String(asset.source) });
    }
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => typeof Reflect.get(window, 'draw') === 'function');
    for (const [width, height] of [[667, 375], [844, 390], [390, 844]] as const) for (const leader of [true, false]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(leader => { (Reflect.get(window, 'draw') as (leader: boolean) => void)(leader); }, leader);
      const header = page.locator('.ka-controller-header');
      // Followers retain their gameplay Menu; only the scoreboard leader has Leave.
      await expect.poll(() => header.locator('button').allTextContents()).toEqual(leader ? ['Menu', 'Leave'] : ['Menu']);
      await page.evaluate(() => document.fonts.ready);
      if (evidenceDir) await page.screenshot({ path: join(evidenceDir, `header-${String(width)}x${String(height)}-${leader ? 'leader' : 'follower'}.png`) });
      await expect.poll(() => header.evaluate(header => {
        const failures: string[] = [];
        if (header.getBoundingClientRect().height !== 50) failures.push('header height');
        const elements = [...header.querySelectorAll<HTMLElement>('.ka-controller-heading, .ka-controller-link, button')];
        for (const node of elements) {
          const box = node.getBoundingClientRect();
          const label = node.getAttribute('class') ?? node.textContent;
          if (box.width <= 0 || box.height <= 0 || box.left < 0 || box.right > innerWidth || box.top < 0 || box.bottom > innerHeight) failures.push(`invisible ${label}`);
          const copy = node.querySelector<HTMLElement>('.phone-menu-status, .phone-session-pill') ?? node;
          const style = getComputedStyle(copy);
          const collapsed = style.textOverflow === 'ellipsis' && style.overflowX === 'hidden' && (Boolean(copy.getAttribute('aria-label')) || Boolean(copy.title));
          if (copy.scrollWidth > copy.clientWidth + 1 && !collapsed) failures.push(`clipped ${label}`);
          if (node.matches('.ka-controller-link')) {
            const word = node.querySelector('.ka-controller-word');
            if (word && getComputedStyle(word).display === 'none' && !node.getAttribute('aria-label')) failures.push('unnamed status glyph');
          }
          if (node.matches('button')) {
            const after = getComputedStyle(node, '::after');
            const top = box.top + node.clientTop + parseFloat(after.top);
            const left = box.left + node.clientLeft + parseFloat(after.left);
            const hitTop = Math.min(box.top, top), hitLeft = Math.min(box.left, left);
            const hitBottom = Math.max(box.bottom, top + parseFloat(after.height));
            const hitRight = Math.max(box.right, left + parseFloat(after.width));
            if (after.content === 'none' || hitRight - hitLeft < 89 || hitBottom - hitTop < 68 || hitTop < 0 || hitLeft < 0 || hitRight > innerWidth || hitBottom > innerHeight) failures.push(`target ${label}`);
          }
        }
        for (let i = 0; i < elements.length; i++) for (const other of elements.slice(i + 1)) {
          const node = elements[i];
          if (!node) continue;
          const a = node.getBoundingClientRect(), b = other.getBoundingClientRect();
          if (Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top)) failures.push(`overlap ${node.className}/${other.className}`);
        }
        return failures;
      }), { message: `${String(width)}x${String(height)} leader=${String(leader)}` }).toEqual([]);
    }
  } finally { await browser.close(); }
}, 120000);
