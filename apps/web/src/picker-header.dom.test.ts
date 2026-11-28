import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';
import preact from '@preact/preset-vite';
import { rabakzBank } from '@kaki/content-rabakz/vite';

it('PLAT-020 keeps heading, count, controls and real room chip disjoint at both TV sizes', async () => {
  const source = (name: string) => fileURLToPath(new URL(name, import.meta.url));
  const fixture = source('./picker-header-fixture.tsx');
  const images = source('./shell-images.ts');
  const bundle = await build({ configFile: false, plugins: [rabakzBank(), preact(), {
    name: 'picker-header-fixture',
    resolveId: id => id === fixture ? id : undefined,
    load(id) {
      // Pictures do not affect header geometry; avoid asset decoding in this layout test.
      if (id === images) return 'export const shellPictures = {}; export const shellPicturesReady = () => true; export const preloadShellPictures = async () => {};';
      if (id !== fixture) return;
      return `import {render} from 'preact';
        import {RoomCode} from '${source('./room-code.tsx')}';
        import {sessionDisplayStore} from '${source('./session-display.ts')}';
        const displays = sessionDisplayStore();
        import {GamePicker} from '${source('./picker-route.tsx')}';
        import {createRoom,initialPicker} from '@kaki/platform';
        import {gameMetas} from '${source('./game-registry.ts')}';
        window.showPicker = (expanded, name = 'WWWWWWWWWWWW', localDevice = 'keyboard', error) => render(<><RoomCode displays={displays} codeGroups={['ABCD','EFGH']} joinLink="https://kaki.example/play?code=ABCDEFGH" playing={false} showJoin/><GamePicker localDevice={localDevice} room={{...createRoom(),leader:1,players:[{id:'p1',connectionId:localDevice === 'keyboard' ? 'host-local-player' : 'phone',seat:1,name,colour:'seat-1',disconnectedAt:null},...Array.from({length:7},(_,i)=>({id:'p'+(i+2),connectionId:'phone'+i,seat:i+2,name:'Player '+(i+2),colour:'seat-'+(i+2),disconnectedAt:null}))]}} state={{...initialPicker(gameMetas),screen:expanded?'start':'picker',error}}/></>, document.getElementById('app'));
        window.showPicker(false);`;
    },
  }], build: { write: false, minify: false, lib: { entry: fixture, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } } });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('Missing picker bundle');
  const script = output.output.find(item => item.type === 'chunk');
  if (!script) throw new Error('Missing picker script');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setContent('<div id="app"></div>');
    for (const asset of output.output) if (asset.type === 'asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({ content: String(asset.source) });
    for (const path of ['../../../packages/ui/tokens.css', './style.css']) await page.addStyleTag({ content: await readFile(source(path), 'utf8') });
    await page.addScriptTag({ type: 'module', content: script.code });
    for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
      await page.setViewportSize({ width, height });
      await page.evaluate(width => { document.documentElement.style.setProperty('--screen-scale', String(width / 1920)); }, width);
      for (const expanded of [false, true]) for (const name of ['WWWWWWWWWWWW', 'WWWWWWWWWWWWWW', 'Abcdefghijkl']) for (const localDevice of ['keyboard', 'controller']) for (const error of expanded ? [undefined, 'Could not load Wok the Fudge. Try again.', 'Could not start the game. Please try again.', 'Ali Bomb needs a phone. Go back and scan the code in the lobby to join.'] : [undefined]) {
        await page.evaluate(({ expanded, name, localDevice, error }) => { (Reflect.get(window, 'showPicker') as (expanded: boolean, name: string, localDevice: string, error?: string) => void)(expanded, name, localDevice, error); }, { expanded, name, localDevice, error });
        const heading = page.locator('.picker-screen header .incoming h1');
        await expect.poll(() => heading.textContent()).toBe(expanded ? `${name} starts with ${localDevice === 'keyboard' ? 'Enter' : '○'}` : 'Pick a game');
        await page.evaluate(() => document.fonts.ready);
        if (!expanded) await expect.poll(() => page.evaluate(() => {
          const heading = document.querySelector('.picker-screen header .incoming h1');
          const count = document.querySelector('.picker-screen .player-count');
          if (!heading || !count) return Infinity;
          // Same measurement and one physical pixel tolerance as C-09 assertTileFrame.
          return Math.abs(heading.getBoundingClientRect().top - count.getBoundingClientRect().top);
        })).toBeLessThanOrEqual(1);
        expect(await heading.evaluate(node => {
          const header = node.closest('header');
          if (!header) throw Error('Missing header');
          const scale = innerWidth / 1920;
          const range = document.createRange(); range.selectNodeContents(node);
          const h = header.getBoundingClientRect(), ink = range.getBoundingClientRect();
          return h.height / scale <= 175.2 + 0.01 && ink.bottom <= h.bottom && ink.right <= h.right;
        })).toBe(true);
        const chipClear = await page.evaluate(() => {
          const chip = document.querySelector('.room-code-chip')?.getBoundingClientRect();
          if (!chip) throw Error('Real room chip missing');
          return [...document.querySelectorAll('.picker-header-side .player-count, .picker-header-side .host-hints span, header .incoming h1, header .incoming p')].every(node => {
            const r = document.createRange(); r.selectNodeContents(node);
            return [...r.getClientRects()].every(b => b.right <= chip.left || b.left >= chip.right || b.bottom <= chip.top || b.top >= chip.bottom);
          });
        });
        expect(chipClear).toBe(true);
        if (expanded && localDevice === 'controller') {
          expect(await page.locator('.picker-screen header .host-hints').textContent()).toBe('↑ ↓ focus · ← → change○ Start · × Back');
        }
        expect(await page.evaluate(() => {
          const nodes = [...document.querySelectorAll('.picker-screen header .incoming h1, .picker-screen header .player-count, .picker-screen header .host-hints span, .picker-screen header .incoming > p[data-error="true"]')];
          const ink = nodes.map(node => { const range = document.createRange(); range.selectNodeContents(node); return [...range.getClientRects()]; });
          const chip = document.querySelector('.room-code-chip')?.getBoundingClientRect();
          const header = document.querySelector('.picker-screen header')?.getBoundingClientRect();
          if (!chip || !header) throw Error('Missing real header or chip');
          ink.push([chip]);
          const separate = (a: DOMRect, b: DOMRect) => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
          return ink.every((rects, i) => rects.every(a =>
            (i === ink.length - 1 || (a.top >= header.top && a.bottom <= header.bottom)) &&
            ink.slice(i + 1).every(others => others.every(b => separate(a, b)))));
        })).toBe(true);
        if (!expanded) expect(await page.locator('.picker-screen header .host-hints span').evaluateAll(nodes =>
          nodes.filter(node => getComputedStyle(node, '::after').content.includes('·')).length)).toBe(localDevice === 'keyboard' ? 2 : 1);
        expect(await page.locator('.picker-screen header .host-hints span').evaluateAll(nodes => {
          const margin = 55 * innerWidth / 1920;
          return nodes.length > 1 && nodes.every((node, index) => {
            const box = node.getBoundingClientRect(), next = nodes[index + 1]?.getBoundingClientRect();
            const after = getComputedStyle(node, '::after');
            const sameRow = !!next && box.top < next.bottom && next.top < box.bottom;
            if (!['none', '""', 'normal'].includes(getComputedStyle(node, '::before').content) || node.textContent.trimStart().startsWith('·')) return false;
            if (!sameRow) return ['none', '""', 'normal'].includes(after.content);
            const left = box.right, right = left + parseFloat(after.width) * innerWidth / 1920;
            return after.content.includes('·') && left >= margin && right <= innerWidth - margin && right <= next.left + 0.01;
          });
        })).toBe(true);
        if (error) expect(await page.locator('.picker-screen header .incoming > p').evaluate(node => {
          const css = getComputedStyle(node);
          return css.whiteSpace === 'normal' && css.textOverflow === 'clip' && css.overflow === 'visible';
        })).toBe(true);
        if (!expanded) {
          const geometry = await page.evaluate(() => {
            const header = document.querySelector('.picker-screen > header');
            const count = header?.querySelector('.player-count');
            const hints = header?.querySelector('.host-hints');
            const subtitle = header?.querySelector('.incoming p');
            if (!header || !count || !hints || !subtitle) throw new Error('Missing picker header geometry');
            const scale = window.innerWidth / 1920;
            const h = header.getBoundingClientRect(), c = count.getBoundingClientRect();
            const hint = hints.getBoundingClientRect(), sub = subtitle.getBoundingClientRect();
            return {
              height: h.height / scale,
              hintGap: (hint.top - c.bottom) / scale,
              subtitleClearance: Math.max(hint.left - sub.right, sub.left - hint.right,
                hint.top - sub.bottom, sub.top - hint.bottom) / scale,
            };
          });
          // Pre-fix d4a3cf11^ style.css: --picker-copy-band fixes the overlap/header
          // at 89 * 1 + 34 * 1.3 + 21 + 21 = 175.2 board px (tokens.css line heights).
          expect(geometry.height).toBeCloseTo(175.2, 1);
          expect(geometry.hintGap).toBeCloseTo(21, 1);
          expect(geometry.subtitleClearance).toBeGreaterThanOrEqual(21);
        }
        // Production uses nowrap with an 89 -> 55 fitter; a two-line case is unsupported.
        expect(await heading.evaluate(node => {
          const range = document.createRange(); range.selectNodeContents(node);
          return { whiteSpace: getComputedStyle(node).whiteSpace, lines: new Set([...range.getClientRects()].map(rect => rect.top)).size };
        })).toEqual({ whiteSpace: 'nowrap', lines: 1 });
      }
      for (const error of [undefined, 'Could not load Wok the Fudge. Try again.']) {
        await page.evaluate(error => {
          (Reflect.get(window, 'showPicker') as (expanded: boolean, name: string, device: string, error?: string) => void)(true, 'Abcdefghijkl', 'keyboard', error);
        }, error);
        await page.locator('.picker-header-side').evaluate(node => {
          (node as HTMLElement).style.maxWidth = 'calc(var(--ka-space-377) * 2 + var(--ka-space-233))';
        });
        await expect.poll(() => page.locator('.host-hints span').evaluateAll(nodes => {
          const boxes = nodes.map(node => node.getBoundingClientRect());
          const wraps = boxes.some((box, index) => {
            const previous = boxes[index - 1];
            return !!previous && !(previous.top < box.bottom && box.top < previous.bottom);
          });
          const dots = nodes.filter(node => getComputedStyle(node, '::after').content.includes('·')).length;
          const margin = 55 * innerWidth / 1920;
          return wraps && dots > 0 && nodes.every((node, index) => {
            const box = node.getBoundingClientRect(), next = nodes[index + 1]?.getBoundingClientRect();
            const after = getComputedStyle(node, '::after');
            const visible = !!next && box.top < next.bottom && next.top < box.bottom;
            const right = box.right + parseFloat(after.width) * innerWidth / 1920;
            return ['none', '""', 'normal'].includes(getComputedStyle(node, '::before').content) &&
              (visible ? after.content.includes('·') && box.right >= margin && right <= innerWidth - margin && right <= next.left + 0.01 : ['none', '""', 'normal'].includes(after.content));
          });
        })).toBe(true);
        await page.locator('.picker-header-side').evaluate(node => { (node as HTMLElement).style.removeProperty('max-width'); });
      }
      // Observe real outgoing layers while motion is active, in both directions.
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      for (const expanded of [false, true]) {
        await page.evaluate(expanded => { (Reflect.get(window, 'showPicker') as (expanded: boolean) => void)(expanded); }, expanded);
        await page.evaluate(async () => { await Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => undefined))); });
        const before = await page.locator('header .incoming').evaluate(node => ({
          heading: node.querySelector('h1')?.getBoundingClientRect().top,
          textTop: (() => { const h1 = node.querySelector('h1'); if (!h1) throw Error('Missing heading'); const range = document.createRange(); range.selectNodeContents(h1); return range.getBoundingClientRect().top; })(),
          subtitle: node.querySelector('p')?.getBoundingClientRect().top,
        }));
        await page.evaluate(expanded => { (Reflect.get(window, 'showPicker') as (expanded: boolean) => void)(!expanded); }, expanded);
        const outgoing = page.locator('header .outgoing');
        expect(await outgoing.count()).toBe(1);
        const during = await outgoing.evaluate(node => ({
          heading: node.querySelector('h1')?.getBoundingClientRect().top,
          textTop: (() => { const h1 = node.querySelector('h1'); if (!h1) throw Error('Missing heading'); const range = document.createRange(); range.selectNodeContents(h1); return range.getBoundingClientRect().top; })(),
          subtitle: node.querySelector('p')?.getBoundingClientRect().top,
        }));
        expect(before.heading).toBeTypeOf('number');
        expect(before.textTop).toBeTypeOf('number');
        expect(during).toEqual(before);
        await page.evaluate(async () => { await Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => undefined))); });
      }
      await page.emulateMedia({ reducedMotion: 'reduce' });
    }
  } finally { await browser.close(); }
}, 120000);
