import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

it('PLAT-022 CTRL-005 D-312 Results content and controls fit supported phone viewports', async () => {
  const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
  const entry = path('./phone-results-fit-fixture.tsx');
  const phone = path('./phone.ts');
  const built = await build({ configFile: false, define: { 'import.meta.env.DEV': 'false' }, plugins: [preact(), {
    name: 'phone-results-fit-fixture',
    resolveId: id => id === entry ? id : undefined,
    load(id) {
      if (id === entry) return `import {render} from 'preact'; import {PhonePage} from '${path('./phone-route.tsx')}'; render(<PhonePage/>,document.body);`;
      if (id.endsWith('/phone-browser.ts')) return 'export const phoneBrowserDependencies = () => ({});';
      if (id.endsWith('/phone-demo.ts')) return 'export const phoneDemo = () => null;';
      if (id !== phone) return;
      return `let presentView;
        const view = {connected:true,seat:1,name:'Cloud Noodle',colour:'var(--ka-seat-1)',leader:true,
          phase:'results',theme:'console',title:'',detail:'',picker:{screen:'start',reason:null},
          resultStats:[],teamSetup:{screen:'choice',enabled:false,teamsOffered:true}};
        window.draw = (game,leader,teams,starting,teamsOffered) => presentView({...view,leader,seat:leader?1:2,
          picker:{screen:starting?'starting':'start',reason:null},
          teamSetup:{...view.teamSetup,enabled:teams,teamsOffered},
          resultStats:[{label:'Place',value:'=1st'},{label:'Score',value:999999},
            ...(game === 'peek-poker'?[{label:'Best',value:999999}]:[])]});
        export const phoneView = () => view;
        export {phoneController} from '${path('./phone.ts')}?real-controller';
        export const offersTeamChoice = v => v.leader && v.teamSetup?.screen === 'choice' && v.teamSetup.teamsOffered;
        export const createPhone = (_deps,_code,present) => {presentView=present;present(view);window.resultsReady=true;return {stop(){}};};`;
    },
  }], build: { write: false, minify: false, lib: { entry, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } } });
  const output = Array.isArray(built) ? built[0] : built;
  if (!output || !('output' in output)) throw new Error('Missing Results bundle');
  // The page injects one module: splitting would leave unresolved chunk imports.
  expect(output.output.filter(item => item.type === 'chunk')).toHaveLength(1);
  const chunk = output.output.find(item => item.type === 'chunk');
  if (!chunk) throw new Error('Missing Results code');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const file of ['../../../packages/ui/tokens.css', './style.css', './team-setup.css']) {
      await page.addStyleTag({ content: await readFile(path(file), 'utf8') });
    }
    for (const asset of output.output) {
      if (asset.type === 'asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({ content: String(asset.source) });
    }
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => Reflect.get(window, 'resultsReady') === true);
    const failures: string[] = [];
    for (const [width, height] of [[667, 375], [844, 390], [932, 430], [390, 844]] as const) {
      await page.setViewportSize({ width, height });
      // Wait for the fixed controller page to match the resized viewport.
      await page.waitForFunction(h => Math.abs((document.querySelector('.phone-game-page')?.getBoundingClientRect().height ?? 0) - h) < 1, height);
      for (const game of ['peek-poker', 'rabakz']) for (const leader of [true, false]) for (const teams of [false, true]) for (const starting of [false, true]) for (const teamsOffered of leader ? [true, false] : [true]) {
        await page.evaluate(args => {
          (Reflect.get(window, 'draw') as (game: string, leader: boolean, teams: boolean, starting: boolean, teamsOffered: boolean) => void)(...args);
        }, [game, leader, teams, starting, teamsOffered] as const);
        const context = `${game} ${String(width)}x${String(height)} leader=${String(leader)} teams=${String(teams)} starting=${String(starting)} teamsOffered=${String(teamsOffered)}`;
        try {
          await expect.poll(() => page.locator('.phone-menu-status').textContent(), { message: context }).toBe(leader ? starting ? '○ Continue' : '○ Play again · ✕ Game picker' : 'The leader chooses');
          await expect.poll(() => page.locator('.phone-menu-stats').textContent(), { message: context }).toBe(game === 'peek-poker' ? 'Place =1st · Score 999999 · Best 999999' : 'Place =1st · Score 999999');
          await expect.poll(() => page.locator('.phone-menu-actions button').allTextContents(), { message: context }).toEqual(['Leave']); // D-355: Teams is a TV game-settings row (game-setup.dom.test.ts).
          // D-454(3): Results uses menu commands, but is not a portrait remote.
          await expect.poll(() => page.locator('.ka-controller-portrait').isVisible()).toBe(width < height);
          await expect.poll(() => page.locator('.phone-game-controls').isVisible()).toBe(width > height);
          if (width < height) {
            expect(await page.locator('.ka-controller-portrait').textContent()).toContain('Turn your phone sideways');
            expect(await page.locator('.phone-game-controls').evaluate(node => getComputedStyle(node).display)).toBe('none');
          }
          // Exclude only the four intentionally hidden standard faces; every
          // visible control still receives the original complete geometry checks.
          expect(await page.locator('.phone-game-page button:not(:visible)').count(), context).toBe(width < height ? 4 : 0);
          expect(await page.locator('.phone-game-page button:not(:visible)').evaluateAll(nodes => nodes.every(node => node.closest('.phone-game-controls') !== null)), context).toBe(true);
          const badButtons = await page.locator('.phone-game-page button:visible').evaluateAll(nodes => nodes.flatMap(node => {
            // C-58/D-407: header actions draw inside the 50 px bar; their hit area includes ::after.
            const box = node.getBoundingClientRect(), after = getComputedStyle(node, '::after');
            const extra = after.content !== 'none' && after.position === 'absolute' ? { top: box.top + parseFloat(after.top || '0'), height: parseFloat(after.height) } : null;
            const hitTop = extra ? Math.min(box.top, extra.top) : box.top, hitBottom = extra ? Math.max(box.bottom, extra.top + extra.height) : box.bottom;
            const r = box;
            return hitBottom - hitTop >= 55 && r.width >= 55 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight &&
              node.scrollWidth <= node.clientWidth && (extra ? (() => { const range = document.createRange(); range.selectNodeContents(node); const t = range.getBoundingClientRect(); return t.top >= box.top - 0.5 && t.bottom <= box.bottom + 0.5; })() : node.scrollHeight <= node.clientHeight) ? [] : [`${node.textContent} ${JSON.stringify({ x: r.left, y: r.top, w: r.width, h: r.height, hit: hitBottom - hitTop, sw: node.scrollWidth, cw: node.clientWidth, sh: node.scrollHeight, ch: node.clientHeight, after: after.content, pos: after.position })}`];
          }));
          if (badButtons.length) throw new Error(`${context}: ${badButtons.join(' | ')}`);
          // Only transparent D-407 pointer extensions are disabled for content measurement.
          // The real hit areas and labels were checked above with the extensions enabled.
          const measurementStyle = await page.addStyleTag({ content: '.ka-controller-header :is(.phone-menu-actions > button, .phone-menu-actions > div > button, .phone-session-button, .phone-header-action)::after { content: none !important; }' });
          // Check every ancestor that could clip a control, and all the visible copy.
          try { await page.locator('.phone-game-page, .ka-controller-shell, .ka-controller-header, .ka-controller-heading, .phone-menu-actions, .phone-menu-actions button, .phone-menu-status, .phone-menu-stats, .phone-results-summary, .ka-controller-portrait:visible').evaluateAll(nodes => nodes.flatMap(node => {
            const r = node.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight &&
              (getComputedStyle(node).textOverflow === 'ellipsis' && getComputedStyle(node).overflowX === 'hidden' || node.scrollWidth <= node.clientWidth + 1) &&
              (node.tagName === 'H2' && getComputedStyle(node).overflowY === 'visible' || node.scrollHeight <= node.clientHeight + 1) ? [] :
              [{ element: node.getAttribute('class') ?? node.tagName, top: r.top, bottom: r.bottom, left: r.left, right: r.right, sw: node.scrollWidth, cw: node.clientWidth, text: node.textContent,
                height: r.height, scrollHeight: node.scrollHeight, clientHeight: node.clientHeight }];
          })).then(found => { if (found.length) throw new Error(`${context}: ${JSON.stringify(found)}`); });
          } finally { await measurementStyle.evaluate(node => node.parentNode?.removeChild(node)); }
          expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth), context).toBe(true);
        } catch (error) {
          failures.push(`${context}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    }
    expect(failures, failures.join('\n\n')).toEqual([]);
  } finally { await browser.close(); }
}, 120000);
