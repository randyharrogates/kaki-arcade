import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { build } from 'vite';
import { rabakzBank } from '@kaki/content-rabakz/vite';
import { expect, it } from 'vitest';
import { placeController } from '@kaki/platform/private-placement';
import { layoutFixtures } from './layout-fixtures';

it('TR-020 resizes the mounted controller from 844 × 390 to 932 × 430 with clear rings', async () => {
  const path = (name: string) => fileURLToPath(new URL(name, import.meta.url));
  const entry = path('./phone-controller-resize-fixture.ts');
  const bundle = await build({ configFile: false, esbuild: { jsx: 'automatic', jsxImportSource: 'preact' },
    build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } }, plugins: [rabakzBank(), {
      name: 'phone-controller-resize', resolveId(id) { if (id === entry) return id; return undefined; },
      load(id) { if (id !== entry) return; return `
        import {h,render} from 'preact';
        import {GameController} from '${path('./phone-route.tsx')}';
        import {phoneView} from '${path('./phone.ts')}';
        const stale=document.createElement('div');stale.className='ka-controller-play';
        stale.style.cssText='position:absolute;width:844px;height:322px';document.body.append(stale);
        const app=document.createElement('div');document.body.append(app);
        const controls=[{kind:'stick',id:'move'},...['bottom','right','left','top'].map((face,i)=>({kind:'button',id:['cross','circle','square','triangle'][i],button:'face-'+face,label:['Pick up','Act','Dash','Throw'][i]}))];
        const view={...phoneView('lobby',{seat:1,leader:true,phase:'playing'}),connected:true,gameLayout:{revision:1,controls},gamePrivateView:null};
        render(h(GameController,{controller:{seat:1,name:'Cook',theme:'tabao-rush',link:'connected'},view,send(){},sessionCommand(){}}),app);
      `; },
    }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw Error('Missing bundle');
  // The page injects one module: splitting would leave unresolved chunk imports.
  expect(output.output.filter(item => item.type === 'chunk')).toHaveLength(1);
  const chunk = output.output.find(c => c.type === 'chunk');
  if (!chunk) throw Error('Missing script');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
    for (const css of ['../../../packages/ui/tokens.css', './style.css']) await page.addStyleTag({ content: await readFile(path(css), 'utf8') });
    for (const asset of output.output) if (asset.type === 'asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({ content: String(asset.source) });
    await page.addScriptTag({ type: 'module', content: chunk.code });
    // The first transition is the reported regression; subsequent steps cover the interval and rotation.
    for (const [width,height] of [[844,390],[932,430],[900,415],[875,400],[800,385],[667,375],[390,844],[844,390]] as const) {
      await page.setViewportSize({ width,height });
      if (width < height) continue;
      await page.waitForSelector('.ka-layout-engine[data-fits="true"]');
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => { resolve(null); }))));
      await page.waitForFunction(() => {
        const engine = document.querySelector('.ka-layout-engine')?.getBoundingClientRect();
        const play = document.querySelector('.phone-game-controls')?.closest('.ka-controller-play')?.getBoundingClientRect();
        if (!engine || !play) return false;
        return engine.width === play.width && engine.height === play.height;
      });
      const geometry = await page.locator('.phone-game-controls').evaluate(node => {
        const play = node.closest('.ka-controller-play')?.getBoundingClientRect();
        if (!play) throw Error('Missing play area');
        return { area: { width: play.width, height: play.height }, boxes: [...node.querySelectorAll('.ka-layout-face, .ka-stick-slot')].map(control => {
          const box = control.getBoundingClientRect();
          return { name: control.closest('[data-part]')?.getAttribute('data-part') ?? control.className, face: control.classList.contains('ka-layout-face'), width: box.width, height: box.height, left: box.left, top: box.top,
            clearances: [box.left-play.left,box.top-play.top,play.right-box.right,play.bottom-box.bottom] };
        }) };
      });
      const layout = layoutFixtures['stick-faces'];
      if (!layout) throw Error('Missing standard controller fixture');
      const placement = placeController(layout, null, geometry.area, true, {}, { width, height });
      expect(placement.fits).toBe(true);
      expect(geometry.boxes.filter(box => box.face)).toHaveLength(4);
      for (const box of geometry.boxes) {
        // Edge rects are fractional after flex layout; 0.5 px absorbs sub-pixel rounding only. Pair gaps below take no allowance.
        for (const clearance of box.clearances) expect(clearance).toBeGreaterThanOrEqual(placement.margin - 0.5);
        if (box.face) {
          expect(box.width).toBeGreaterThanOrEqual(width >= 844 ? 110 : 89);
          expect(box.height).toBeGreaterThanOrEqual(width >= 844 ? 110 : 89);
        }
      }
      // Faces are circles; the visible stick occupies its rectangular slot.
      for (const [index, a] of geometry.boxes.entries()) for (const b of geometry.boxes.slice(index + 1)) {
        const face = a.face ? a : b, slot = a.face ? b : a;
        const radius = Math.min(face.width, face.height) / 2;
        const gap = a.face && b.face
          ? Math.hypot(a.left + a.width / 2 - b.left - b.width / 2,
            a.top + a.height / 2 - b.top - b.height / 2) - Math.min(a.width, a.height) / 2 - Math.min(b.width, b.height) / 2
          : Math.hypot(Math.max(slot.left - face.left - face.width / 2, 0, face.left + face.width / 2 - slot.left - slot.width),
            Math.max(slot.top - face.top - face.height / 2, 0, face.top + face.height / 2 - slot.top - slot.height)) - radius;
        expect(gap, JSON.stringify({ pair: [a.name, b.name], viewport: { width, height }, a, b, gap, required: placement.gap })).toBeGreaterThanOrEqual(placement.gap);
      }
    }
  } finally { await browser.close(); }
}, 120_000);
