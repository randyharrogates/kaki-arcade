import { roomCodeVisibility } from '../../../tools/uat/room-code-visibility';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

it('RZ-012 RZ-016 RZ-032 scoreboard headers contain their hint at both TV sizes', async () => {
  const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));
  const entry = path('./scoreboard-header-fixture.ts');
  const bundle = await build({ configFile: false, resolve: { alias: [{ find: /^preact$/, replacement: createRequire(import.meta.url).resolve('preact') }] }, oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } }, build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } }, plugins: [{ name: 'scoreboard-header', resolveId: id => id === entry ? id : undefined, load: id => id === entry ? `
    import {h,render} from 'preact';
    import {RabakzScreen} from '${path('../../../games/rabakz/host/Screen.tsx')}';
    import {scenario} from '${path('../../../games/rabakz/host/scenarios.ts')}';
    import {rabakz} from '${path('../../../games/rabakz/src/index.ts')}';
    import {detectOverflow} from '${path('../../../games/rabakz/host/overflow.ts')}';

      import {roomCodeFixture} from '${path('./room-code-test-fixture.ts')}';
      import {measureContentBounds} from '${path('../../../games/rabakz/host/content-bounds.ts')}';
      const showCode=roomCodeFixture(()=>measureContentBounds(document.body,innerWidth,innerHeight),'rabakz');
      window.showCode=showCode;
     window.overflow=detectOverflow;
    window.draw=(teams)=>{
      const view=rabakz.publicView(scenario(teams?'scoreboard-teams':'scoreboard',8));
      document.documentElement.style.setProperty('--screen-scale',String(Math.min(innerWidth/1920,innerHeight/1080)));
      render(h(RabakzScreen,{view,width:innerWidth,height:innerHeight,reduced:true}),document.body);
    };
  ` : undefined }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw Error('bundle');
  const chunk = output.output.find(c => c.type === 'chunk');
  if (!chunk) throw Error('chunk');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of [1920, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: width * 1080 / 1920 } });
      try {
        for (const p of ['../../../packages/ui/tokens.css', '../../../games/rabakz/host/screen.css', './style.css','./room-code.css']) await page.addStyleTag({ content: await readFile(path(p), 'utf8') });
        await page.addScriptTag({ type: 'module', content: chunk.code });
        await page.waitForFunction(() => Reflect.has(window, 'draw'));
        for (const teams of [true, false]) {
          await page.evaluate(teams => { (Reflect.get(window, 'draw') as (teams: boolean) => void)(teams); }, teams);
          await page.evaluate(phase=>{(Reflect.get(window,'showCode') as (phase:string)=>void)(phase);}, 'scoreboard');
          await page.waitForSelector('.room-code-chip:not([data-outgoing])');
          await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>undefined))));
          const probeStyle = await page.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
          try {
            expect(await page.evaluate(roomCodeVisibility)).toEqual({present:true,visible:true,uncovered:true,readable:true});
          } finally { await probeStyle.evaluate(node => node.parentNode?.removeChild(node)); }
          // Wait after rendering so the fonts used by the header have been requested.
          await page.evaluate(() => document.fonts.ready);
          const header = page.locator('.rz-results:not([data-final]) .rz-header');
          expect(await header.count()).toBe(1);
          expect(await header.textContent()).toContain('Leader continues · automatic after 20 s');
          expect(await page.locator('.rz-rank').count()).toBe(8);
          expect(await page.locator('.rz-team-panel').count()).toBe(teams ? 2 : 0);
          expect(await header.evaluate(n => n.scrollHeight <= n.clientHeight + 1)).toBe(true);
          // Passing the parent includes the header itself in querySelectorAll.
          expect(await header.evaluate(n => {
            if (!n.parentElement) throw Error('Header has no frame');
            return (Reflect.get(window, 'overflow') as (root: ParentNode) => { element: string }[])(n.parentElement).filter(f => f.element === 'rz-header');
          })).toEqual([]);
          expect(await page.evaluate(() => (Reflect.get(window, 'overflow') as () => unknown[])())).toEqual([]);
        }
      } finally { await page.close(); }
    }
  } finally { await browser.close(); }
}, 30000);
