import { contentSelectors } from '../../../games/tabao-rush/host/content-bounds';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';
import { fileURLToPath } from 'node:url';
it('PLAT-034 provider equals the legacy selector measurement at both TV sizes and letterboxing', async () => {
  const entry = fileURLToPath(new URL('../../../games/tabao-rush/host/content-bounds.ts', import.meta.url));
  const result = await build({ configFile: false, build: { write: false, lib: { entry, formats: ['iife'], name: 'bounds' } } });
  const bundle = Array.isArray(result) ? result[0] : result;
  if (!bundle || !('output' in bundle)) throw Error('Missing bundle');
  const chunk = bundle.output.find(item => item.type === 'chunk');
  if (!chunk) throw Error('Missing script');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent('<div class="mount"><div class="tr-tutorial"><div class="tr-tutorial-rail">Rail</div><div class="tr-tutorial-ring">Ring</div></div><div class="tr-cook-picker"><header><h1>Choose</h1><span class="tr-cook-hint">Controls</span></header><div class="tr-cook-card">Cook</div><div class="tr-cook-rail">Seats</div><div class="tr-cook-team">Team size</div></div><div hidden><div class="tr-cook-card">Hidden</div></div></div><div class="tr-cook-picker"><h1>Outside root</h1><div class="tr-cook-card">Outside cook</div></div>');
    await page.addScriptTag({ content: chunk.code });
    for (const [width, height] of [[1920, 1080], [1280, 720], [1600, 1200]] as const) {
      await page.setViewportSize({ width, height });
      for (const [hidden, tutorialHidden] of [[false, false], [false, true], [true, false], [true, true]]) {
        const measured = await page.evaluate(({ selectors, hidden, tutorialHidden }) => {
          document.querySelectorAll<HTMLElement>('.tr-cook-picker, .tr-tutorial').forEach(el => { el.hidden = el.matches('.tr-tutorial') ? Boolean(tutorialHidden) : Boolean(hidden); });
          const root = document.querySelector('.mount');
          if (!root) throw Error('Missing game root');
          const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
          const offsetX = (innerWidth - 1920 * scale) / 2, offsetY = (innerHeight - 1080 * scale) / 2;
          const legacy = [...root.querySelectorAll(selectors)].flatMap(el => {
            if (el.closest('[inert], [hidden], .rz-old, .rz-block-old')) return [];
            const r = el.getBoundingClientRect();
            return r.width && r.height ? [{ x: (r.x-offsetX)/scale, y: (r.y-offsetY)/scale, width:r.width/scale, height:r.height/scale }] : [];
          });
          const api = Reflect.get(window, 'bounds') as { measureContentBounds(root: ParentNode, width: number, height: number): unknown };
          const raster = [{ x: 360, y: 98, width: 1200, height: 728 }, { x: 55, y: 34, width: 960, height: 21 }];
          // Legacy event supplied these board-space raster/HUD boxes only outside the picker.
          const old = root.querySelector('.tr-cook-picker:not([hidden])') ? legacy : [...legacy, ...raster];
          const wok = Reflect.get(api, 'wokContentBounds') as (root: ParentNode, width: number, height: number, readRaster: () => { x: number; y: number; width: number; height: number }[]) => unknown;
          return { legacy: old, provider: wok(root, innerWidth, innerHeight, () => raster) };
        }, { selectors: contentSelectors, hidden, tutorialHidden });
        expect(measured.provider).toEqual(measured.legacy);
      }
    }
  } finally { await browser.close(); }
}, 60_000);
