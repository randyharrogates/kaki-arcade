import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';
import preact from '@preact/preset-vite';
import { rabakzBank } from '@kaki/content-rabakz/vite';

interface Jump { tile: number; time: number; from: number[]; to: number[]; allowed: number }
interface Frame { time: number; boxes: number[][]; animations: string[] }

/**
 * C-09 l.95–133 bound, two focus moves 60 ms apart, but timed by the frame timestamp that drives
 * Web Animations. C-64: C-09's own sampler times frames with performance.now() after the rAF
 * promise (callback jitter, and Playwright's page.clock fakes both during remotePress), which
 * flags the ease-in-out peak and blind paused-clock gaps as jumps the screen never draws.
 */
it('PLAT-020 picker tiles keep their drawn box through two focus moves 60 and 144 ms apart (C-64)', async () => {
  const source = (name: string) => fileURLToPath(new URL(name, import.meta.url));
  const fixture = source('./picker-rapid-fixture.tsx');
  const images = source('./shell-images.ts');
  const bundle = await build({ configFile: false, plugins: [rabakzBank(), preact(), {
    name: 'picker-rapid-fixture',
    resolveId: id => id === fixture ? id : undefined,
    load(id) {
      // Pictures sit inside fixed grid cells (minmax(0, 1fr)); they do not size the tiles.
      if (id === images) return 'export const shellPictures = {}; export const shellPicturesReady = () => true; export const preloadShellPictures = async () => {};';
      if (id !== fixture) return;
      return `import {render} from 'preact';
        import {GamePicker} from '${source('./picker-route.tsx')}';
        import {createRoom,initialPicker} from '@kaki/platform';
        import {gameMetas} from '${source('./game-registry.ts')}';
        const room = {...createRoom(),leader:1,players:[{id:'p1',connectionId:'phone',seat:1,name:'Cloud Noodle',colour:'seat-1',disconnectedAt:null}]};
        let revision = 0;
        window.gameIds = gameMetas.map(game => game.id);
        window.showFocus = focus => render(<GamePicker room={room} state={{...initialPicker(gameMetas),screen:'picker',focus,revision:++revision}}/>, document.getElementById('app'));
        window.showFocus(gameMetas[1].id);`;
    },
  }], build: { write: false, minify: false, lib: { entry: fixture, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } } });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('Missing picker bundle');
  const script = output.output.find(item => item.type === 'chunk');
  if (!script) throw new Error('Missing picker script');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.setContent('<div id="app"></div>');
    for (const asset of output.output) if (asset.type === 'asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({ content: String(asset.source) });
    for (const path of ['../../../packages/ui/tokens.css', './style.css']) await page.addStyleTag({ content: await readFile(source(path), 'utf8') });
    await page.addScriptTag({ type: 'module', content: script.code });
    await page.locator('.game-tile[data-focused="true"]').waitFor();
    // Each offset places the presses at a different phase of the frame, as network delivery does.
    // 60 ms is C-09's press gap; host.ts holds a second press inside duration.fast (144 ms) until then.
    for (const [gap, offset] of [60, 144].flatMap(gap => [0, 4, 8, 12].map(offset => [gap, offset] as const))) {
      await page.evaluate(() => { const ids = Reflect.get(window, 'gameIds') as string[]; (Reflect.get(window, 'showFocus') as (id: string) => void)(ids[1] ?? ''); });
      await page.waitForFunction(() => document.getAnimations().length === 0);
      await page.evaluate(() => new Promise(resolve => { setTimeout(resolve, 100); }));
      const result = await page.evaluate(async ([gap, offset]) => {
        const ids = Reflect.get(window, 'gameIds') as string[];
        const show = Reflect.get(window, 'showFocus') as (id: string) => void;
        const tiles = () => [...document.querySelectorAll<HTMLElement>('[data-game]')];
        const read = () => tiles().map(tile => { const r = tile.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
        const describe = () => tiles().flatMap((tile, index) => tile.getAnimations().map(animation => {
          const effect = animation.effect instanceof KeyframeEffect ? animation.effect : undefined;
          const frames = effect?.getKeyframes() ?? [];
          return `${String(index)}:${animation.playState}${animation.pending ? '(pending)' : ''} t=${String(Math.round(Number(animation.currentTime)))} ${frames.map(k => `[${String(k.transform ?? '')} ${String(k.width ?? '')}x${String(k.height ?? '')}]`).join('→')}`;
        }));
        const frames: Frame[] = [];
        const jumps: Jump[] = [];
        const speeds = new Map<Element, number>();
        let boxes = read();
        let previous = await new Promise<number>(requestAnimationFrame); const start = previous;
        await new Promise(resolve => { setTimeout(resolve, offset); });
        show(ids[2] ?? '');
        setTimeout(() => { show(ids[0] ?? ''); }, gap);
        while (previous - start < 1000) {
          // The rAF timestamp is the frame time every animation on the page is sampled at.
          const now = await new Promise<number>(requestAnimationFrame);
          const next = read();
          // Same bound as C-09: each tile animation's own travel × peak easing slope 2.86 / duration.
          const limits = tiles().map(tile => {
            const animation = tile.getAnimations().find(a => a.effect instanceof KeyframeEffect && a.effect.getKeyframes().some(k => k.transform));
            if (!(animation?.effect instanceof KeyframeEffect)) return (speeds.get(tile) ?? 0) * (now - previous) + 2;
            const keyframes = animation.effect.getKeyframes();
            const first = keyframes[0]; const last = keyframes.at(-1);
            const translation = new DOMMatrix(String(first?.transform ?? 'none'));
            const travel = Math.max(Math.abs(translation.m41), Math.abs(translation.m42),
              Math.abs(parseFloat(String(first?.width)) - parseFloat(String(last?.width))),
              Math.abs(parseFloat(String(first?.height)) - parseFloat(String(last?.height))));
            const speed = travel * 2.86 / Number(animation.effect.getTiming().duration);
            const bound = Math.max(speed, speeds.get(tile) ?? 0) * (now - previous) + 2;
            speeds.set(tile, speed);
            return bound;
          });
          for (let i = 0; i < next.length; i++)
            if (next[i]?.some((value, j) => Math.abs(value - (boxes[i]?.[j] ?? value)) > (limits[i] ?? 2)))
              jumps.push({ tile: i, time: Math.round(now - start), from: boxes[i]?.map(Math.round) ?? [], to: next[i]?.map(Math.round) ?? [], allowed: Math.round(limits[i] ?? 2) });
          frames.push({ time: Math.round(now - start), boxes: next.map(box => box.map(Math.round)), animations: describe() });
          boxes = next; previous = now;
        }
        return { jumps, frames };
      }, [gap, offset] as const);
      // On failure the message carries the per-frame boxes and each tile's animations.
      expect(result.jumps, `gap ${String(gap)} ms, offset ${String(offset)} ms: ${result.jumps.length ? JSON.stringify(result.frames) : ''}`).toEqual([]);
    }
  } finally {
    await browser.close();
  }
}, 60_000);
