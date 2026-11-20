import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { rabakzBank } from '@kaki/content-rabakz/vite';
import { expect, it } from 'vitest';

it('CTRL-005 CTRL-006 TR-020 leader startup and Ready selection crossfade accept exactly one real press', async () => {
  const path = (name: string) => fileURLToPath(new URL(name, import.meta.url));
  const entry = path('./ready-start-dom.fixture.ts');
  const bundle = await build({ configFile: false, esbuild: { jsx: 'automatic', jsxImportSource: 'preact' },
    build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] }, rolldownOptions: { output: { inlineDynamicImports: true } } },
    plugins: [rabakzBank(), {
      name: 'ready-start', enforce: 'pre', resolveId(id, importer) { if (id === entry) return id; if (id === './controller-images' && importer?.includes('/apps/web/src/')) return '\0controller-images-stub'; return undefined; },
      load(id) {
        // Asset readiness is independent of the regression: stub apps/web's picture preload so it settles
        // at once ('pre', or Vite's own resolver wins and the real preload never settles here).
        if (id === '\0controller-images-stub') return 'export const preloadControllerImages = async () => ({});';
        if (id !== entry) return;
        return `
          import {h,render} from 'preact';
          import {GameController} from '${path('./phone-route.tsx')}';
          import {phoneController} from '${path('./phone.ts')}';
          import {readyStartFixture} from '${path('./ready-start.fixture.ts')}';
          import {Overlap} from '${path('./Overlap.tsx')}';
          const root=document.createElement('div');document.body.append(root);
          let fixture;
          const draw=view=>{
            const controller=phoneController(view);
            render(h(Overlap,{fade:true,identity:controller?'controller':'starting'},
              controller ? h(GameController,{controller,view,send:output=>{fixture.phone.controllerInput(output);fixture.step();}}) : h('main',null,'Starting Wok Kaki')),root);
          };
          fixture=await readyStartFixture(draw);
          draw(fixture.view);
          window.finish=async()=>{await fixture.finish();draw(fixture.view);};
          window.counts=()=>({sent:fixture.sent,accepted:fixture.accepted});
          document.body.dataset.preparing='true';
        `;
      },
    }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw Error('Missing bundle');
  const chunk = output.output.find(c => c.type === 'chunk');
  if (!chunk) throw Error('Missing script');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, reducedMotion: 'no-preference' });
    for (const css of ['../../../packages/ui/tokens.css', './style.css']) await page.addStyleTag({ content: await readFile(path(css), 'utf8') });
    for (const asset of output.output) if (asset.type === 'asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({ content: String(asset.source) });
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForSelector('body[data-preparing]');
    expect(await page.getByRole('button', { name: 'Ready', exact: true }).count()).toBe(0);
    await page.evaluate(async () => { await (Reflect.get(window, 'finish') as () => Promise<void>)(); });
    const ready = page.getByRole('button', { name: 'Ready', exact: true });
    await ready.waitFor();
    // Visibility precedes the passive picture-preload effect. Wait for its gate before pressing.
    await page.waitForSelector('.phone-game-controls[aria-busy="false"]:not([inert])');
    // Real pointer events at the button's centre. Playwright's hover() actionability wait never
    // settled in this fixture although the button is visible, unmoving and unchanged (checked per frame).
    const box = await ready.boundingBox();
    if (!box) throw new Error('Ready has no box');
    expect(box.width >= 55 && box.height >= 55).toBe(true);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    const selected = page.getByRole('button', { name: 'Ready ✓', exact: true });
    await selected.waitFor();
    expect(await selected.getAttribute('aria-pressed')).toBe('true');
    expect(await selected.getAttribute('data-held')).toBe('true');
    expect(await page.locator('button.ka-layout-ghost[inert]').count()).toBeGreaterThan(0);
    await page.mouse.up();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (Reflect.get(window, 'counts') as () => unknown)())).toEqual({ sent: 1, accepted: 1 });
    expect(await selected.getAttribute('aria-pressed')).toBe('true');
    // The selection crossfade's ghost leaves when its animation ends; wait for it, bounded.
    await expect.poll(() => page.locator('button.ka-layout-ghost').count(), { timeout: 2000 }).toBe(0);
  } finally { await browser.close(); }
}, 60000);
