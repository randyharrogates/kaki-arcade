import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

it('PLAT-022 CTRL-001 CTRL-002 CTRL-005 RZ-012 TR-064 C-96 cook-long Cloud Noodle priority, cook-picker, selection, scoreboard and results headers contain every part', async () => {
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
        window.draw = ({leader,screen,teams}) => {
          const cook = screen === 'cook' || screen === 'cook-long';
          const theme = cook ? 'tabao-rush' : screen === 'ali-selection' ? 'peek-poker' : 'rabakz';
          const view = {connected:true,seat:leader?1:2,name:screen === 'cook-long' ? 'Cloud Noodle' : 'R19Mango',colour:'var(--ka-seat-1)',leader,
            phase:screen === 'results' ? 'results' : screen.endsWith('selection') ? 'lobby' : 'playing',theme,title:'',detail:'',
            picker:{game:{id:theme},screen:screen.endsWith('selection') ? 'start' : undefined},
            resultStats:[{label:'Score',value:999999}],
            gameLayout:{revision:1,controls:[{kind:'options',id:'continue',audience:'leader',options:[{id:'next',label:'Continue'}]}]},
            gamePrivateView:{revision:1,blocks:[],...(teams ? {headerBadge:{text:'Red team',colour:'seat-1'}} : {})}};
          if(screen === 'scoreboard' && !leader) view.gameLayout = {revision:1,controls:[{kind:'text',id:'header-heading',audience:'not-leader',text:'Watch the TV'}]};
          if(screen === 'gameplay') view.gameLayout = {revision:1,controls:[{kind:'stick',id:'move'}]};
          if(cook) view.gameLayout = {revision:1,controls:[
            {kind:'text',id:'header-heading',text:screen === 'cook-long' ? 'Songkok · ○ to take' : 'Cap · ○ to take'},
            {kind:'stick',id:'move'},
            {kind:'button',id:'circle',button:'face-right',label:'Control'},
            {kind:'button',id:'cross',button:'face-bottom',label:'Control'}]};
          render(<GameController controller={{seat:view.seat,name:view.name,theme,link:'connected'}} view={view} send={()=>{}} sessionCommand={()=>{}} leave={()=>{}}/>,document.body);
        };`;
    },
  }], build: { write: false, minify: false, lib: { entry, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } } });
  const output = Array.isArray(built) ? built[0] : built;
  if (!output || !('output' in output)) throw new Error('Missing header bundle');
  // The page injects one module: splitting would leave unresolved chunk imports.
  expect(output.output.filter(item => item.type === 'chunk')).toHaveLength(1);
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
    for (const [width, height] of [[568, 320], [667, 375], [844, 390], [932, 430], [390, 844], [375, 667], [360, 780]] as const) for (const leader of [true, false]) for (const screen of ['cook', 'cook-long', 'rabakz-selection', 'ali-selection', 'scoreboard', 'results', 'gameplay']) for (const teams of [false, true]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(input => { (Reflect.get(window, 'draw') as (input: {leader: boolean; screen: string; teams: boolean}) => void)(input); }, {leader, screen, teams});
      const header = page.locator('.ka-controller-header');
      // Gameplay has Menu; selection/results have Leave; scoreboard leaders have both.
      await expect.poll(() => header.locator('button').allTextContents()).toEqual(screen === 'scoreboard' && leader ? ['Menu', 'Leave'] : screen === 'results' || screen.endsWith('selection') ? ['Leave'] : ['Menu']);
      await page.evaluate(() => document.fonts.ready);
      if (screen === 'scoreboard') {
        await expect.poll(() => header.locator('.ka-controller-heading').allTextContents()).toEqual(['Watch the TV']);
        expect(await header.locator('.ka-controller-badge').allTextContents()).toEqual(teams ? ['Red team'] : []);
      }
      if (screen === 'cook-long' && (width === 390 || ((width === 375 || width === 360) && teams))) {
        const heading = await header.locator('.ka-controller-heading').evaluate(node => {
          const box = node.getBoundingClientRect(), parent = node.closest('.ka-controller-header');
          if (!parent) throw Error('Missing header');
          const frame = parent.getBoundingClientRect();
          const rect = (r: DOMRect) => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height });
          const style = getComputedStyle(node);
          return { scrollWidth: node.scrollWidth, clientWidth: node.clientWidth, scrollHeight: node.scrollHeight,
            clientHeight: node.clientHeight, lineHeight: style.lineHeight, whiteSpace: style.whiteSpace,
            rect: rect(box), frame: rect(frame),
            fits: node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight &&
              box.height <= parseFloat(style.lineHeight) && box.left >= frame.left && box.right <= frame.right && box.top >= frame.top && box.bottom <= frame.bottom };
        });
        expect(heading.fits, JSON.stringify({ screen, width, height, leader, teams, heading })).toBe(true);
        const nickname = header.locator('.ka-controller-player strong');
        expect(await nickname.getAttribute('title')).toBe('Cloud Noodle');
        expect(await nickname.evaluate(node => node.scrollWidth > node.clientWidth && getComputedStyle(node).textOverflow === 'ellipsis' && getComputedStyle(node).overflowX === 'hidden')).toBe(true);
      }
      if (evidenceDir) await page.screenshot({ path: join(evidenceDir, `${screen}-header-${String(width)}x${String(height)}-${leader ? 'leader' : 'follower'}-${teams ? 'teams' : 'players'}.png`) });
      await expect.poll(() => header.evaluate(header => {
        const failures: string[] = [];
        if (header.getBoundingClientRect().height !== 50) failures.push('header height');
        const frame = header.getBoundingClientRect();
        const elements = [...header.querySelectorAll<HTMLElement>('.ka-controller-seat, .ka-controller-player strong, .ka-controller-badge, .ka-controller-heading, .ka-controller-link, button')];
        const present = elements.filter(node => {
          for (let ancestor: HTMLElement | null = node; ancestor; ancestor = ancestor.parentElement) {
            const style = getComputedStyle(ancestor);
            if (style.display === 'none' || style.visibility === 'hidden') return false;
          }
          return true;
        });
        for (const node of present) {
          const box = node.getBoundingClientRect();
          const label = node.getAttribute('class') ?? node.textContent;
          if (box.width <= 0 || box.height <= 0 || box.left < frame.left || box.right > frame.right || box.top < frame.top || box.bottom > frame.bottom) failures.push(`invisible ${label}`);
          let left = box.left, right = box.right, top = box.top, bottom = box.bottom;
          for (let ancestor = node.parentElement; ancestor; ancestor = ancestor.parentElement) {
            const style = getComputedStyle(ancestor), clip = ancestor.getBoundingClientRect();
            if (['hidden', 'clip', 'scroll', 'auto'].includes(style.overflowX)) {
              left = Math.max(left, clip.left + ancestor.clientLeft);
              right = Math.min(right, clip.left + ancestor.clientLeft + ancestor.clientWidth);
            }
            if (['hidden', 'clip', 'scroll', 'auto'].includes(style.overflowY)) {
              top = Math.max(top, clip.top + ancestor.clientTop);
              bottom = Math.min(bottom, clip.top + ancestor.clientTop + ancestor.clientHeight);
            }
          }
          if (right <= left || bottom <= top) failures.push(`fully clipped ${label}`);
          if (node.matches('.ka-controller-seat, .ka-controller-badge') && (left > box.left || right < box.right || top > box.top || bottom < box.bottom)) failures.push(`clipped identity ${label}`);
          const copy = node.querySelector<HTMLElement>('.phone-menu-status, .phone-session-pill') ?? node;
          const style = getComputedStyle(copy);
          const collapsed = style.textOverflow === 'ellipsis' && style.overflowX === 'hidden' && (Boolean(copy.getAttribute('aria-label')) || Boolean(copy.title));
          if (copy.scrollWidth > copy.clientWidth + 1 && !collapsed) failures.push(`clipped ${label}`);
          if (node.matches('.ka-controller-link')) {
            const word = node.querySelector('.ka-controller-word');
            if (word && getComputedStyle(word).display === 'none' && !node.getAttribute('aria-label')) failures.push('unnamed status glyph');
          }
          if (node.matches('.ka-controller-heading') && node.textContent.endsWith(' · ○ to take')) {
            if (style.textOverflow !== 'ellipsis' || style.overflowX !== 'hidden' || style.whiteSpace !== 'nowrap') failures.push('unbounded cook status');
            if (node.title !== node.textContent) failures.push('missing full cook status');
            if (node.scrollWidth > node.clientWidth && node.clientWidth < 13) failures.push('no room for cook ellipsis');
          }
          if (node.matches('button')) {
            const after = getComputedStyle(node, '::after');
            const top = box.top + node.clientTop + parseFloat(after.top);
            const left = box.left + node.clientLeft + parseFloat(after.left);
            const hitTop = Math.min(box.top, top), hitLeft = Math.min(box.left, left);
            const hitBottom = Math.max(box.bottom, top + parseFloat(after.height));
            const hitRight = Math.max(box.right, left + parseFloat(after.width));
            for (const control of document.querySelectorAll<HTMLElement>('.ka-layout-part')) {
              const play = control.getBoundingClientRect();
              if (play.right > hitLeft - 21 + 0.01 && play.left < hitRight + 21 - 0.01 && play.bottom > hitTop - 21 + 0.01 && play.top < hitBottom + 21 - 0.01) failures.push(`header clearance ${label}/${control.dataset.part ?? ''}`);
            }
            if (after.content === 'none' || hitRight - hitLeft < 89 || hitBottom - hitTop < 68 || hitTop < 0 || hitLeft < 0 || hitRight > innerWidth || hitBottom > innerHeight) failures.push(`target ${label}`);
          }
        }
        for (let i = 0; i < present.length; i++) for (const other of present.slice(i + 1)) {
          const node = present[i];
          if (!node) continue;
          const a = node.getBoundingClientRect(), b = other.getBoundingClientRect();
          if (Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top)) failures.push(`overlap ${node.className}/${other.className}`);
        }
        return failures;
      }), { message: `${String(width)}x${String(height)} leader=${String(leader)} screen=${screen} teams=${String(teams)}` }).toEqual([]);
    }
  } finally { await browser.close(); }
}, 120000);
