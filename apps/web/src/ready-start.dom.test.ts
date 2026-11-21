import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { rabakzBank } from '@kaki/content-rabakz/vite';
import { expect, it } from 'vitest';

it('CTRL-005 CTRL-006 leader startup selection remote accepts exactly one Circle press', async () => {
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
    expect(await page.locator('[data-part="circle"] button').count()).toBe(0);
    await page.evaluate(async () => { await (Reflect.get(window, 'finish') as () => Promise<void>)(); });
    const heading = page.locator('.ka-controller-heading');
    await expect.poll(() => heading.textContent()).toBe('You are on Cap · Circle to take');
    await page.waitForSelector('.phone-game-controls[aria-busy="false"]:not([inert])');
    await page.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button').click();
    await expect.poll(() => heading.textContent()).toBe('Ready · Cross to release');
    expect(await page.evaluate(() => (Reflect.get(window, 'counts') as () => {accepted:number})().accepted)).toBe(1);
  } finally { await browser.close(); }
}, 60000);
