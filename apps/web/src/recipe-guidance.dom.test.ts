import { createRequire } from 'node:module';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';
import type { ControllerLayout } from '@kaki/platform';
import { createRound } from '../../../games/tabao-rush/src/rules/game';
import { prepareStations } from '../../../games/tabao-rush/src/rules/stations';
import { loadFixtureFonts } from '../../../tools/uat/fixture-fonts';

it('TR-032 shows complete private instructions alongside landscape gameplay controls', async () => {
  const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));
  const entry = path('./recipe-guidance.fixture.ts');
  const bundle = await build({
    configFile: false, resolve: { alias: [{ find: /^preact$/, replacement: createRequire(import.meta.url).resolve('preact') }] },
    build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } },
    plugins: [{
      name: 'recipe-phone', resolveId: id => id === entry ? id : undefined,
      load: id => id.endsWith('/phone-browser.ts') ? 'export const phoneBrowserDependencies = () => ({});' :
        id.endsWith('/phone-demo.ts') ? 'export const phoneDemo = () => null;' :
          id.endsWith('apps/web/src/controller-images.ts') ? 'export const preloadControllerImages = () => Promise.resolve({});' : id === entry ? `
          import {h,render} from 'preact';
          import {GameController} from '${path('./phone-route.tsx')}';
          window.events=[];
          window.draw=(gameLayout,leader)=>render(h(GameController,{
            controller:{seat:1,name:'Cook 1',link:'connected',theme:'tabao-rush'},
            view:{connected:true,phase:'playing',leader,gameLayout,gamePrivateView:null,picker:null},
            send:event=>window.events.push(event),sessionCommand:()=>{}
          }),document.body);
        ` : undefined
    }]
  });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  const chunk = output && 'output' in output && output.output.find(c => c.type === 'chunk');
  if (!chunk) throw Error('Missing phone fixture bundle');
  const game = createRound({ levelId: 'zi-char-full-house' });
  const base = prepareStations(game.init(73, [{ id: 'p1', name: 'Cook 1', seat: 1, colour: 'seat-1' }], {}, { data: {}, saved: null, teams: false }));
  const counter = Object.values(base.stations ?? {}).find(s => s.type === 'plating');
  if (!counter) throw Error('Missing plating counter');
  const cup = { id: 731, kind: 'plate' as const, container: 'cup' as const, place: { kind: 'held' as const, cook: 'p1' } };
  const fruit = ['pineapple', 'turnip', 'cucumber'].map((ingredient, id) => ({ id, ingredient, kind: 'chopped' as const, processes: ['chop' as const] }));
  const cases = [
    { name: 'cup', label: 'Set cup on plating counter', state: { ...base, inventory: { ...base.inventory, held: { p1: cup } } } },
    { name: 'mix', label: 'Hold ○ to mix rojak', state: { ...base, stations: { ...base.stations, [counter.tile]: { ...counter, content: { ...cup, kind: 'dish' as const, container: 'plate' as const, contents: fruit } } } } },
    { name: 'busy', label: 'Park cup. Free plating counter', state: { ...base, stations: Object.fromEntries(Object.entries(base.stations ?? {}).map(([key, s]) => [key, s.type === 'plating' ? { ...s, content: cup } : s])), inventory: { ...base.inventory, held: { p1: cup } } } },
  ] as const;
  const dir = process.env.KAKI_EVIDENCE_DIR;
  if (dir) await mkdir(dir, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const [width, height] of [[667, 375], [844, 390], [932, 430]] as const) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      await loadFixtureFonts(page);
      for (const file of ['../../../packages/ui/tokens.css', '../../../packages/controller-kit/src/layout.css', '../../../packages/controller-kit/src/shell.css', '../../../packages/controller-kit/src/buttons.css', '../../../packages/controller-kit/src/stick.css', './phone.css']) await page.addStyleTag({ content: await readFile(path(file), 'utf8') });
      await page.addStyleTag({ content: 'body { margin:0; }' });
      await page.addScriptTag({ type: 'module', content: chunk.code });
      await page.waitForFunction(() => Reflect.has(window, 'draw'));
      let wire = 0;
      for (const { name, label, state } of cases) for (const leader of [true, false]) {
        const source = game.controllerLayout({ ...state, phase: 'play', cooks: state.cooks.map(c => ({ ...c, targetTile: name === 'mix' ? counter.tile : null })) }, 'p1');
        const layout = { ...source, revision: ++wire };
        await page.evaluate(({ layout, leader }) => { (Reflect.get(window, 'draw') as (layout: ControllerLayout, leader: boolean) => void)(layout, leader); }, { layout, leader });
        await page.locator('.ka-layout-engine[data-fits="true"]').waitFor();
        const heading = page.locator('.ka-controller-heading');
        expect(await heading.textContent()).toBe(label);
        expect(await heading.evaluate(n => n.clientWidth >= n.scrollWidth), label + ' at ' + String(width)).toBe(true);
        expect(await page.locator('.ka-layout-face').count()).toBe(4);
        expect(await page.locator('.ka-layout-part').evaluateAll(parts => parts.every(p => {
          const box = p.getBoundingClientRect(), header = document.querySelector('.ka-controller-header')?.getBoundingClientRect();
          return !!header && box.y >= header.bottom && box.bottom <= innerHeight + 1 && box.left >= 0 && box.right <= innerWidth + 1;
        }))).toBe(true);
        if (dir && leader && width === 667) await page.screenshot({ path: join(dir, 'phone-' + name + '.png') });
      }
      // Keep each gesture physically held while the session delivers new header text.
      const changed = { ...game.controllerLayout({ ...cases[0].state, phase: 'play', cooks: base.cooks.map(c => ({ ...c, targetTile: null })) }, 'p1'), revision: ++wire };
      const draw = async (revision: number) => page.evaluate(layout => { (Reflect.get(window, 'draw') as (l: ControllerLayout, b: boolean) => void)(layout, true); }, { ...changed, revision });
      for (const control of ['circle', 'move']) {
        const element = page.locator(control === 'circle' ? 'button[data-control="circle"]' : '.ka-stick');
        const box = await element.boundingBox();
        if (!box) throw Error('Missing ' + control);
        const x = box.x + box.width / 2, y = box.y + box.height / 2;
        await page.evaluate(() => { Reflect.set(window, 'events', []); });
        await page.mouse.move(x, y); await page.mouse.down();
        if (control === 'move') await page.mouse.move(x + 34, y);
        await draw(++wire);
        await page.waitForFunction(() => document.querySelector('.ka-controller-heading')?.textContent === 'Set cup on plating counter');
        expect(await element.getAttribute('data-held')).toBe('true');
        const during = await page.evaluate(() => Reflect.get(window, 'events') as { phase: string; value: { x?: number } }[]);
        expect(control === 'circle' ? during.map(e => e.phase) : during.map(e => e.value.x).at(-1)).toEqual(control === 'circle' ? ['press'] : expect.any(Number));
        if (control === 'move') expect(during.at(-1)?.value.x).toBeGreaterThan(0);
        await page.mouse.up();
        const end = await page.evaluate(() => Reflect.get(window, 'events') as { phase: string; value: unknown }[]);
        if (control === 'circle') expect(end.map(e => e.phase)).toEqual(['press', 'release']);
        else expect(end.at(-1)?.value).toMatchObject({ x: 0, y: 0 });
        // Restore the other real prompt for the next gesture.
        const busy = game.controllerLayout({ ...cases[2].state, phase: 'play', cooks: base.cooks.map(c => ({ ...c, targetTile: null })) }, 'p1');
        await page.evaluate(layout => { (Reflect.get(window, 'draw') as (l: ControllerLayout, b: boolean) => void)(layout, true); }, { ...busy, revision: ++wire });
      }
      await page.close();
    }
  } finally { await browser.close(); }
}, 60000);
