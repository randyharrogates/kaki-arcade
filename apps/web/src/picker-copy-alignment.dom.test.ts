import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';
import preact from '@preact/preset-vite';
import { rabakzBank } from '@kaki/content-rabakz/vite';

it('PLAT-005 PLAT-006 PLAT-025 top-aligns expanded copy and keeps Who’s in 13 design px below both columns (C-89)', async () => {
  const source = (name: string) => fileURLToPath(new URL(name, import.meta.url));
  const fixture = source('./picker-copy-alignment-fixture.tsx');
  const images = source('./shell-images.ts');
  const bundle = await build({ configFile: false, plugins: [rabakzBank(), preact(), {
    name: 'picker-copy-alignment-fixture',
    resolveId: id => id === fixture ? id : undefined,
    load(id) {
      // The real CSS reserves the picture ratio independently of decoded image content.
      if (id === images) return 'export const shellPictures = {}; export const shellPicturesReady = () => true; export const preloadShellPictures = async () => {};';
      if (id !== fixture) return;
      return `import {render} from 'preact';
        import {GamePicker} from '${source('./picker-route.tsx')}';
        import {freezePickerContent} from '${source('./picker-content.ts')}';
        import {createRoom,initialPicker} from '@kaki/platform';
        import {gameMetas} from '${source('./game-registry.ts')}';
        window.gameIds = gameMetas.map(game => game.id);
        window.showPicker = (focus, count, screen, error) => {
          document.querySelectorAll('[data-snapshot]').forEach(node => node.remove());
          const players = Array.from({length:count}, (_,i) => ({id:'p'+i,connectionId:'phone'+i,seat:i+1,name:'Player '+(i+1),colour:'seat-'+(i+1),disconnectedAt:null}));
          render(<GamePicker room={{...createRoom(),leader:1,players}} state={{...initialPicker(gameMetas),focus,screen,error}}/>, document.getElementById('app'));
        };
        window.freezeExpanded = () => {
          const content = document.querySelector('.game-tile[data-expanded="true"] > .game-tile-content');
          content.parentElement.append(freezePickerContent(content));
        };`;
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
    for (const path of ['../../../packages/ui/tokens.css', './style.css', './game-setup.css']) await page.addStyleTag({ content: await readFile(source(path), 'utf8') });
    await page.addScriptTag({ type: 'module', content: script.code });
    const ids = await page.evaluate(() => Reflect.get(window, 'gameIds') as string[]);
    for (const [width, height] of [[1920, 1080], [1280, 720], [3840, 2160]] as const) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => { document.documentElement.style.setProperty('--screen-scale', String(innerWidth / 1920)); });
      for (const focus of ids) for (const count of [1, 2, 8]) for (const [screen, error] of [
        ['start', null], ['starting', null], ['start', 'Could not start the game. Try again.'],
      ] as const) {
        await page.evaluate(args => {
          (Reflect.get(window, 'showPicker') as (focus: string, count: number, screen: string, error: string | null) => void)(...args);
        }, [focus, count, screen, error] as const);
        await expect.poll(() => page.locator('.game-tile[data-expanded="true"]').getAttribute('data-game')).toBe(focus);
        // Measure settled line boxes, never a transformed intermediate animation frame.
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => undefined)));
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          (Reflect.get(window, 'freezeExpanded') as () => void)();
        });
        const geometry = await page.locator('.game-tile[data-expanded="true"] > .game-tile-content').evaluateAll(nodes => nodes.map(content => {
          const rect = (selector: string) => {
            const node = content.querySelector(selector);
            if (!node) throw new Error(`Missing ${selector}`);
            return node.getBoundingClientRect();
          };
          const picture = rect('.game-picture-slot'), title = rect('.game-metadata h2');
          const copy = rect('.game-copy'), heading = rect('.game-start-content h3');
          const scale = innerWidth / 1920;
          return { topDelta: title.top - picture.top,
            gap: (heading.top - Math.max(picture.bottom, copy.bottom)) / scale,
            inset: (picture.top - content.getBoundingClientRect().top) / scale };
        }));
        expect(geometry).toHaveLength(2); // Live expanded content and its frozen expansion snapshot.
        for (const result of geometry) {
          const context = `${focus}, ${String(count)} players, ${screen}, ${String(width)}, ${String(error)}`;
          expect(Math.abs(result.topDelta), context).toBeLessThanOrEqual(1);
          expect(Math.abs(result.gap - 13), context).toBeLessThanOrEqual(1);
          expect(Math.abs(result.inset - 13), context).toBeLessThanOrEqual(1);
        }
      }
    }
  } finally { await browser.close(); }
}, 120000);
