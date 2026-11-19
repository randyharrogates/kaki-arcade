import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
it('PLAT-034 all code options stay inside TV safe margins in the DOM at both sizes', async () => {
  const path = (name: string) => fileURLToPath(new URL(name, import.meta.url));
  const entry = path('./c29d-fixture.tsx');
  const result = await build({ configFile: false, define: { 'import.meta.env.DEV': 'true' }, build: { write: false, lib: { entry, formats: ['es'] } }, plugins: [{ name: 'c29d-fixture', resolveId: id => id === entry ? id : undefined, load: id => id === entry ? `
    import {h,render} from 'preact';
    import {DesignOptions} from '${path('./design-options.tsx')}';
    const displays={get:()=>({gameId:'rabakz',Screen:()=>null}),subscribe:()=>()=>{}};
    render(h(DesignOptions,{displays,codeGroups:['ABCD','EFGH'],joinLink:'http://192.168.100.100:5105/play',playing:true}),document.body);
  ` : undefined }] });
  const bundle = Array.isArray(result) ? result[0] : result;
  if (!bundle || !('output' in bundle)) throw Error('Missing bundle');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent('<!doctype html><html><body></body></html>');
    for (const name of ['../../../packages/ui/tokens.css', './style.css']) await page.addStyleTag({ content: await readFile(path(name), 'utf8') });
    for (const asset of bundle.output) if (asset.type === 'asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({ content: String(asset.source) });
    const chunk = bundle.output.find(asset => asset.type === 'chunk');
    if (!chunk) throw Error('Missing JS');
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => Boolean(Reflect.get(window, '__kakiDesign')));
    for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
      await page.setViewportSize({ width, height });
      await page.evaluate(scale => { document.documentElement.style.setProperty('--screen-scale', String(scale)); }, width / 1920);
      for (const game of ['tabao-rush', 'peek-poker', 'rabakz']) for (const code of ['x', 'y', 'z'] as const) {
        await page.evaluate(({ code, game }) => {
          (Reflect.get(window, '__kakiDesign') as { set(value: { code: string }): void }).set({ code });
          document.querySelector('.design-code-layer')?.setAttribute('data-theme', game);
        }, { code, game });
        const chip = page.locator(`[data-code-variant="${code}"]`);
        await chip.waitFor();
        const box = await chip.boundingBox(); if (!box) throw Error('Missing chip');
        const margin = 55 * width / 1920;
        expect(box.x).toBeGreaterThanOrEqual(margin - 0.5);
        expect(box.y).toBeGreaterThanOrEqual(margin - 0.5);
        expect(box.x + box.width).toBeLessThanOrEqual(width - margin + 0.5);
        expect(box.y + box.height).toBeLessThanOrEqual(height - margin + 0.5);
        expect(await chip.evaluate(el => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight)).toBe(true);
      }
    }
  } finally { await browser.close(); }
}, 60_000);
