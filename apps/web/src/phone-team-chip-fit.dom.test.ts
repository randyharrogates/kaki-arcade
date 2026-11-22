import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

it('RZ-012 CTRL-002 D-200 phone team chips preserve padding and visible names', async () => {
  const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
  const entry = path('./phone-team-chip-fixture.tsx');
  // Match phone-results-fit.dom.test.ts: isolate browser dependencies before they
  // pull host/game sessions (and app-only virtual modules) into this fixture.
  const built = await build({ configFile: false, define: { 'import.meta.env.DEV': 'false' }, plugins: [preact(), {
    name: 'phone-team-chip-fixture',
    resolveId: id => id === entry ? id : undefined,
    load(id) {
      if (id.endsWith('/phone-browser.ts')) return 'export const phoneBrowserDependencies = () => ({});';
      if (id.endsWith('/phone-demo.ts')) return 'export const phoneDemo = () => null;';
      if (id.endsWith('/apps/web/src/controller-images.ts')) return 'export const preloadControllerImages = async () => ({});';
      if (id !== entry) return;
      return `import {render} from 'preact';
        import {GameController} from '${path('./phone-route.tsx')}';
        window.draw = team => {
          const view = {connected:true,seat:1,name:'WWWWWWWWWWWW',colour:'var(--ka-seat-1)',leader:false,
            phase:'playing',theme:'rabakz',title:'',detail:'',picker:{game:{id:'rabakz'}},
            gameLayout:{revision:1,controls:[{kind:'options',id:'answers',options:[{id:'a',label:'Malta'},{id:'b',label:'Greece'},{id:'c',label:'France'},{id:'d',label:'Spain'}]}]},
            gamePrivateView:{revision:1,blocks:[],headerBadge:{text:team,colour:'seat-1'}}};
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
    for (const [width, height] of [[844, 390], [667, 375], [390, 844]] as const) {
      await page.setViewportSize({ width, height });
      // Longest label first, then every other real Rabakz team label.
      for (const team of ['Green team', 'Gold team', 'Blue team', 'Red team']) {
        await page.evaluate(team => { (Reflect.get(window, 'draw') as (team: string) => void)(team); }, team);
        const header = page.locator('.ka-controller-header');
        await expect.poll(() => header.locator('.ka-controller-badge-label').textContent()).toBe(team);
        await expect.poll(() => header.locator('button').allTextContents()).toEqual(['Menu']);
        await page.evaluate(() => document.fonts.ready);
        if (evidenceDir) await page.screenshot({ path: join(evidenceDir, `team-${team.replace(' team', '')}-${String(width)}x${String(height)}.png`) });
        expect(await header.evaluate(header => {
          const failures: string[] = [];
          const badge = header.querySelector<HTMLElement>('.ka-controller-badge');
          const label = header.querySelector<HTMLElement>('.ka-controller-badge-label');
          const name = header.querySelector<HTMLElement>('.ka-controller-player strong');
          const player = header.querySelector<HTMLElement>('.ka-controller-player');
          if (!badge || !label || !name || !player) return ['missing identity'];
          const chip = badge.getBoundingClientRect(), inkBox = label.getBoundingClientRect();
          const padding = getComputedStyle(badge);
          const compact = matchMedia('(max-width: 667px)').matches;
          if (compact) {
            if (chip.width !== 34 || getComputedStyle(label).display !== 'none' || getComputedStyle(badge, '::after').content !== JSON.stringify(badge.title.slice(0, 1)) || badge.getAttribute('aria-label') !== badge.title) failures.push('missing compact team identity');
          }
          if (!compact && (inkBox.left < chip.left + parseFloat(padding.paddingLeft) - 0.5 || inkBox.right > chip.right - parseFloat(padding.paddingRight) + 0.5)) failures.push('label outside padding box');
          if (parseFloat(padding.paddingLeft) !== (compact ? 0 : 8) || parseFloat(padding.paddingRight) !== (compact ? 0 : 8)) failures.push('lost chip padding');
          // Range measures actual text rather than just the element. When text
          // overflows, the inline box must deliberately ellipsise within padding.
          const range = document.createRange(); range.selectNodeContents(label);
          const ink = range.getBoundingClientRect();
          const style = getComputedStyle(label);
          const truncated = label.scrollWidth > label.clientWidth + 1;
          if (!compact && truncated) failures.push('landscape label should fit in full');
          if (truncated) {
            if (style.textOverflow !== 'ellipsis' || style.overflowX !== 'hidden' || style.whiteSpace !== 'nowrap' || badge.title !== label.textContent) failures.push('hard-cut chip text');
            if (name.clientWidth > 22) failures.push('chip yielded before name');
          } else if (!compact && (ink.left < inkBox.left - 0.5 || ink.right > inkBox.right + 0.5)) failures.push('text ink outside label');
          const nameStyle = getComputedStyle(name);
          if (name.clientWidth < 21 || name.textContent !== 'WWWWWWWWWWWW' || name.title !== name.textContent || nameStyle.textOverflow !== 'ellipsis' || nameStyle.overflowX !== 'hidden') failures.push('name disappeared or hard-cut');
          if (!compact && inkBox.width <= 0) failures.push('label disappeared');
          const outer = player.getBoundingClientRect();
          const elements = [...header.querySelectorAll<HTMLElement>('.ka-controller-seat, .ka-controller-player strong, .ka-controller-badge, .ka-controller-link, button')];
          for (const node of elements) {
            const box = node.getBoundingClientRect();
            if (box.width <= 0 || box.left < 0 || box.right > innerWidth || box.top < 0 || box.bottom > 50) failures.push(`header bounds: ${node.className}`);
            if (node.parentElement === player && (box.left < outer.left - 0.5 || box.right > outer.right + 0.5)) failures.push('identity clipped by parent');
          }
          for (let i = 0; i < elements.length; i++) for (const other of elements.slice(i + 1)) {
            const node = elements[i]; if (!node) continue;
            const a = node.getBoundingClientRect(), b = other.getBoundingClientRect();
            if (Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top)) failures.push(`overlap: ${node.className}/${other.className}`);
          }
          return failures;
        }), `${String(width)}x${String(height)} ${team}`).toEqual([]);
      }
    }
  } finally { await browser.close(); }
}, 120000);
