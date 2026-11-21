import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';
import preact from '@preact/preset-vite';
import { rabakzBank } from '@kaki/content-rabakz/vite';

it('PLAT-020 keeps the picker count level with the first heading line at both TV sizes', async () => {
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
        import {GamePicker} from '${source('./picker-route.tsx')}';
        import {createRoom,initialPicker} from '@kaki/platform';
        import {gameMetas} from '${source('./game-registry.ts')}';
        window.showPicker = expanded => render(<GamePicker room={{...createRoom(),leader:1,players:[{id:'p1',connectionId:'phone',seat:1,name:'WWWWWWWWWWWW',colour:'seat-1',disconnectedAt:null}]}} state={{...initialPicker(gameMetas),screen:expanded?'start':'picker'}}/>, document.getElementById('app'));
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
      for (const expanded of [false, true]) {
        await page.evaluate(expanded => { (Reflect.get(window, 'showPicker') as (expanded: boolean) => void)(expanded); }, expanded);
        const heading = page.locator('.picker-screen header .incoming h1');
        await expect.poll(() => heading.textContent()).toBe(expanded ? 'WWWWWWWWWWWW starts on their phone' : 'Pick a game');
        await page.evaluate(() => document.fonts.ready);
        await expect.poll(() => page.evaluate(() => {
          const heading = document.querySelector('.picker-screen header .incoming h1');
          const count = document.querySelector('.picker-screen .player-count');
          if (!heading || !count) return Infinity;
          // Same measurement and one physical pixel tolerance as C-09 assertTileFrame.
          return Math.abs(heading.getBoundingClientRect().top - count.getBoundingClientRect().top);
        })).toBeLessThanOrEqual(1);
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
    }
  } finally { await browser.close(); }
}, 120000);
