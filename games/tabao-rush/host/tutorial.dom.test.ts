import { roomCodeVisibility } from '../../../tools/uat/room-code-visibility';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { TUTORIAL_STEPS } from '../src/rules/tutorial';

it('fits both leader hints and aligns every step at 720p and 1080p (TR-055)', async () => {
  // Vite belongs to the web app; reuse its existing build tool without a game dependency.
  const requireWeb = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  interface BuildOutput { output: { type: string; code: string }[] }
  const { build } = await import(pathToFileURL(requireWeb.resolve('vite')).href) as {
    build: (config: unknown) => Promise<BuildOutput | BuildOutput[] | { close: () => void }>;
  };
  const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));
  const entry = path('./tutorial-rail.fixture.ts');
  const bundle = await build({ configFile: false, build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } }, plugins: [{
    name: 'tutorial-rail-fixture', resolveId: (id: string) => id === entry ? id : undefined,
    load: (id: string) => id === entry ? `
      import {createTutorial} from '${path('./tutorial.ts')}';
      import {TUTORIAL_LEVEL} from '${path('../src/rules/tutorial.ts')}';

      import {roomCodeFixture} from '${path('../../../apps/web/src/room-code-test-fixture.ts')}';
      import {measureContentBounds} from '${path('./content-bounds.ts')}';
      const showCode=roomCodeFixture(()=>measureContentBounds(document.body,innerWidth,innerHeight));
      window.showCode=showCode;
       window.hiddenCalls=0;
       const tutorial=createTutorial(document.body,()=>{window.hiddenCalls++;window.hiddenAtCallback=document.querySelector('.tr-tutorial').hidden;});
       window.hideTutorial=()=>tutorial.update({phase:'play',level:TUTORIAL_LEVEL},innerWidth,innerHeight);
      window.draw=(step,localLeader)=>tutorial.update({phase:'tutorial',tutorial:{step},level:TUTORIAL_LEVEL},innerWidth,innerHeight,localLeader);
    ` : undefined,
  }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw Error('bundle');
  const chunk = output.output.find(c => c.type === 'chunk');
  if (!chunk) throw Error('chunk');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      for (const url of ['../../../packages/ui/tokens.css', './tutorial.css','../../../apps/web/src/style.css','../../../apps/web/src/room-code.css']) await page.addStyleTag({ content: readFileSync(new URL(url, import.meta.url), 'utf8') });
      await page.addStyleTag({ content: 'body { margin:0; }' });
      await page.addScriptTag({ type: 'module', content: chunk.code });
      await page.waitForFunction(() => Reflect.has(window, 'draw'));
      for (const step of TUTORIAL_STEPS.keys()) {
        for (const localLeader of [false, true]) {
          const result = await page.evaluate(({ step, localLeader }) => {
            (Reflect.get(window, 'draw') as (step: number, leader: boolean) => void)(step, localLeader);
            const required = (selector: string): HTMLElement => { const node = document.querySelector<HTMLElement>(selector); if (!node) throw new Error(selector); return node; };
            const node = required('.tr-tutorial-hint');
            const rail = required('.tr-tutorial-rail').getBoundingClientRect();
            const hintRange = document.createRange(); hintRange.selectNodeContents(node);
            const hintBounds = hintRange.getBoundingClientRect(), hintBox = node.getBoundingClientRect();
            return { hintRight: hintBounds.right, availableRight: hintBox.right, size: getComputedStyle(node).fontSize, count: getComputedStyle(required('.tr-tutorial-count')).fontSize, bottom: node.getBoundingClientRect().bottom, railBottom: rail.bottom, starts: [...document.querySelectorAll('li')].map(row => {
              const label = [...row.childNodes].find(child => child.nodeType === Node.TEXT_NODE);
              if (!label) throw Error('Missing real row label text node');
              const range = document.createRange(); range.selectNodeContents(label);
              return range.getBoundingClientRect().left;
            }), hint: node.textContent };
          }, { step, localLeader });
          await page.evaluate(phase=>{(Reflect.get(window,'showCode') as (phase:string)=>void)(phase);}, 'tutorial');
          await page.waitForSelector('.room-code-chip:not([data-outgoing])');
          await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>undefined))));
          const probeStyle = await page.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
          try {
            expect(await page.evaluate(roomCodeVisibility)).toEqual({present:true,visible:true,uncovered:true,readable:true});
          } finally { await probeStyle.evaluate(node => node.parentNode?.removeChild(node)); }
          const checklist = page.locator('.tr-tutorial-steps li');
          const labels = ['Pick up and chop satay', 'Grill satay', 'Pick up and chop cucumber', 'Plate', 'Serve'];
          const current = [0, 0, 1, 2, 2, 3, 3, 3, 4][step];
          if (current === undefined) throw Error('Missing checklist expectation for lesson ' + String(step));
          expect(await checklist.evaluateAll(rows => rows.map(row => [row.lastChild?.textContent, row.getAttribute('data-state')]))).toEqual(
            labels.map((label, index) => [label, index < current ? 'done' : index === current ? 'current' : 'next'])
          );
          expect(result.hint).toBe(localLeader ? 'Leader: press K or Back to skip' : 'Leader: Skip at the top of your phone');
          // DESIGN §6: the visible TV step counter is required in-play text.
          expect(result.size).toBe('34px'); expect(result.count).toBe('34px');
          expect(result.hintRight).toBeLessThanOrEqual(result.availableRight);
          expect(result.bottom).toBeLessThanOrEqual(result.railBottom);
          expect(new Set(result.starts).size).toBe(1);
        }
      }
      // Exercise the real exit animation and its completion callback.
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.evaluate(() => { (Reflect.get(window, 'hideTutorial') as () => void)(); });
      expect(await page.locator('.tr-tutorial').evaluate(el => (el as HTMLElement).hidden)).toBe(false);
      expect(await page.evaluate(() => Reflect.get(window, 'hiddenCalls') as number)).toBe(0);
      await page.waitForFunction(() => Reflect.get(window, 'hiddenCalls') === 1);
      expect(await page.evaluate(() => Reflect.get(window, 'hiddenAtCallback') as boolean)).toBe(true);
      expect(await page.locator('.tr-tutorial').evaluate(el => (el as HTMLElement).hidden)).toBe(true);
      // Changing to reduced motion also finishes a pending exit and notifies the screen.
      await page.evaluate(() => { (Reflect.get(window, 'draw') as (step: number, leader: boolean) => void)(0, true); });
      await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => undefined))));
      await page.evaluate(() => { (Reflect.get(window, 'hideTutorial') as () => void)(); });
      await page.evaluate(() => { for (const animation of document.getAnimations()) animation.pause(); });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      // MediaQueryList change delivery can follow emulateMedia's acknowledgement.
      // The exit stays paused, so only the reduced-motion handler can notify.
      await page.waitForFunction(() => Reflect.get(window, 'hiddenCalls') === 2);
      expect(await page.evaluate(() => Reflect.get(window, 'hiddenCalls') as number)).toBe(2);
      expect(await page.evaluate(() => Reflect.get(window, 'hiddenAtCallback') as boolean)).toBe(true);
      await page.close();
    }
  } finally { await browser.close(); }
}, 60000);
