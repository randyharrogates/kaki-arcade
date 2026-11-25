import { TUTORIAL_LEVEL, TUTORIAL_TARGETS } from '../../../games/tabao-rush/src/rules/tutorial';
import { stationLabel } from '../../../games/tabao-rush/src/rules/route';
import { tutorialRingFixture } from '../../../games/tabao-rush/host/tutorial-ring-fixture';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

async function ringBundle() {
  const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));
  const entry = path('./tutorial-ring.fixture.ts');
  const bundle = await build({ configFile: false, build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } }, plugins: [{
    name: 'tutorial-ring-fixture',
    resolveId: id => id === entry ? id : undefined,
    load: id => id === entry ? tutorialRingFixture(path) : undefined,
  }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw Error('bundle');
  const chunk = output.output.find(c => c.type === 'chunk');
  if (!chunk) throw Error('chunk');
  return { path, code: chunk.code };
}

it('TR-055 / D-311 tutorial perimeters clear every other station label at both TV sizes', async () => {
  const { path, code } = await ringBundle();
  const browser = await chromium.launch({ headless: true });
  try {
    for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      for (const file of ['../../../packages/ui/tokens.css', '../../../games/tabao-rush/host/tutorial.css']) await page.addStyleTag({ content: await readFile(path(file), 'utf8') });
      await page.addStyleTag({ content: 'body { margin:0; }' });
      await page.addScriptTag({ type: 'module', content: code });
      await page.waitForFunction(() => Reflect.has(window, 'draw'));
      const steps = await page.evaluate(() => Reflect.get(window, 'steps') as number);
      for (const peak of [false, true]) {
        await page.emulateMedia({ reducedMotion: peak ? 'no-preference' : 'reduce' });
        for (let step = 0; step < steps; step++) {
          await page.evaluate(async ({ step, peak }) => { await (Reflect.get(window, 'draw') as (step: number, peak: boolean) => Promise<void>)(step, peak); }, { step, peak });
          const result = await page.evaluate(() => {
            const ring = document.querySelector('.tr-tutorial-ring')?.getBoundingClientRect();
            if (!ring) throw Error('Missing ring');
            const node = document.querySelector<HTMLElement>('.tr-tutorial-ring');
            if (!node) throw Error('Missing ring');
            const stroke = parseFloat(getComputedStyle(node).borderLeftWidth) * ring.width / parseFloat(node.style.width);
            const labels = [...document.querySelectorAll<HTMLElement>('[data-label]')];
            return {
              tiles: [...new Set(labels.map(label => Number(label.dataset.tile)))],
              collisions: labels.filter(label => {
                const r = label.getBoundingClientRect();
                const overlaps = ring.left <= r.right && ring.right >= r.left && ring.top <= r.bottom && ring.bottom >= r.top;
                const inside = r.left > ring.left + stroke && r.right < ring.right - stroke && r.top > ring.top + stroke && r.bottom < ring.bottom - stroke;
                return overlaps && !inside;
              }).map(label => label.dataset.label),
            };
          });
          expect(result.tiles).toEqual([9, 11, 12, 13, 14, 30, 41, 42, 43, 44]);
          expect(result.collisions, `${String(width)}×${String(height)}, step ${String(step + 1)}, tile ${String(TUTORIAL_TARGETS[step])} (${stationLabel(TUTORIAL_LEVEL, TUTORIAL_TARGETS[step] ?? 9)}), pulse peak ${String(peak)}`).toEqual([]);
        }
      }
      await page.close();
    }
  } finally { await browser.close(); }
}, 60000);


it('TR-055 interrupted ring starts its next arc at the sampled mid-arc position', async () => {
  const { code } = await ringBundle();
  const browser = await chromium.launch({ headless: true });
  try {
    for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'no-preference' });
      await page.addScriptTag({ type: 'module', content: code });
      await page.waitForFunction(() => Reflect.has(window, 'advance'));
      const result = await page.evaluate(async () => {
        await (Reflect.get(window, 'draw') as (step: number) => Promise<void>)(0);
        const advance = Reflect.get(window, 'advance') as (step: number) => void;
        const ring = document.querySelector<HTMLElement>('.tr-tutorial-ring');
        if (!ring) throw Error('Missing ring');
        advance(1);
        const arc = ring.getAnimations()[0];
        if (!arc) throw Error('Missing first arc');
        arc.pause(); arc.currentTime = Number(arc.effect?.getTiming().duration) / 2;
        const middle = ring.getBoundingClientRect();
        advance(2);
        const next = ring.getAnimations()[0];
        if (!next) throw Error('Missing interrupted arc');
        next.pause(); next.currentTime = 0;
        const start = ring.getBoundingClientRect();
        return { middle: { x: middle.x, y: middle.y }, start: { x: start.x, y: start.y } };
      });
      expect(Math.abs(result.start.x - result.middle.x), `${String(width)}px x`).toBeLessThanOrEqual(1);
      expect(Math.abs(result.start.y - result.middle.y), `${String(width)}px y`).toBeLessThanOrEqual(1);
      await page.close();
    }
  } finally { await browser.close(); }
}, 60000);
