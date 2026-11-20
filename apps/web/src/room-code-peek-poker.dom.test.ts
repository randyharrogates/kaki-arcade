import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';
import { fileURLToPath } from 'node:url';
it('PLAT-034 provider equals the legacy selector measurement at both TV sizes and letterboxing', async () => {
  const entry = fileURLToPath(new URL('../../../games/peek-poker/host/content-bounds.ts', import.meta.url));
  const result = await build({ configFile: false, build: { write: false, lib: { entry, formats: ['iife'], name: 'bounds' } } });
  const bundle = Array.isArray(result) ? result[0] : result;
  if (!bundle || !('output' in bundle)) throw Error('Missing bundle');
  const chunk = bundle.output.find(item => item.type === 'chunk');
  if (!chunk) throw Error('Missing script');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent('<div class="pp-player">Player</div><div class="pp-grid">Grid</div><aside class="pp-side"><h1>Heading</h1><p>Side</p></aside><div class="pp-best">Best</div><section class="pp-results"><h1>Results</h1></section><div hidden><div class="pp-grid">Hidden</div></div>');
    await page.addScriptTag({ content: chunk.code });
    for (const [width, height] of [[1920, 1080], [1280, 720], [1600, 1200]] as const) {
      await page.setViewportSize({ width, height });
      for (const hidden of [false, true]) {
        const measured = await page.evaluate(({ selectors, hidden }) => {
          document.querySelectorAll<HTMLElement>('.tr-cook-picker, .tr-tutorial').forEach(el => { el.hidden = hidden; });
          const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
          const offsetX = (innerWidth - 1920 * scale) / 2, offsetY = (innerHeight - 1080 * scale) / 2;
          const legacy = [...document.querySelectorAll(selectors)].flatMap(el => {
            if (el.closest('[inert], [hidden], .rz-old, .rz-block-old')) return [];
            const r = el.getBoundingClientRect();
            return r.width && r.height ? [{ x: (r.x-offsetX)/scale, y: (r.y-offsetY)/scale, width:r.width/scale, height:r.height/scale }] : [];
          });
          const api = Reflect.get(window, 'bounds') as { measureContentBounds(root: ParentNode, width: number, height: number): unknown };
          return { legacy, provider: api.measureContentBounds(document, innerWidth, innerHeight) };
        }, { selectors: '.pp-player, .pp-grid, .pp-side > *, .pp-best, .pp-results > *', hidden });
        expect(measured.provider).toEqual(measured.legacy);
      }
    }
  } finally { await browser.close(); }
}, 60_000);
