import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { duration, exitDuration, easing, TAKEN_OPACITY } from '@kaki/ui';
import { chromium } from 'playwright';
import { build } from 'vite';
it('PLAT-035 waiting panel fits both TVs, retains keyboard controls, and reduces countdown motion', async () => {
  const source = (path: string) => fileURLToPath(new URL(path, import.meta.url));
  const fixture = source('./c29-panel-fixture.tsx');
  const bundle = await build({ configFile: false, build: { write: false, minify: false, lib: { entry: fixture, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } }, esbuild: { jsx: 'automatic', jsxImportSource: 'preact' }, plugins: [{
    name: 'c29-panel', resolveId: id => id === fixture ? id : undefined,
    load(id) { if (id === fixture) return `import {render} from 'preact'; import {PausePanel} from '${source('./pause-panel.tsx')}'; import {RejoinNotice} from '${source('./rejoin-notice.tsx')}'; import {hostSound} from '${source('./host-sound.ts')}'; const audio=hostSound(); let paused=true; let waiting=true; window.setWaiting = value => {waiting=value; window.showCount(null);}; window.setPaused = value => {paused=value; window.showCount(null);}; window.showCount = countdown => render(<><header class="screen"><p>Question 1 of 10</p></header><RejoinNotice notice={{id:1,text:"Randy is back on a new phone"}}/><PausePanel paused={paused} sound={audio.sound} resume={()=>{}} quit={()=>{}} codeGroups={['BCDF','2345']} joinLink="https://arcade.example/play" waiting={waiting ? {message:'Waiting for Mei and Randy to rejoin',countdown} : undefined}/></>,document.getElementById('app')); window.showCount(null);`; return undefined; },
  }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('Missing fixture bundle');
  const chunk = output.output.find(item => item.type === 'chunk'); if (!chunk) throw new Error('Missing script');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage(); await page.setContent('<div id="app"></div>');
    for (const path of ['../../../packages/ui/tokens.css', './style.css']) await page.addStyleTag({ content: await readFile(source(path), 'utf8') });
    for (const asset of output.output) if (asset.type === 'asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({ content: String(asset.source) });
    await page.addScriptTag({ type: 'module', content: chunk.code });
    const normalisedOut = await page.evaluate(value => new KeyframeEffect(document.body, [], { easing: value }).getTiming().easing, easing.out);
    const entrance = await page.locator('.host-pause').evaluate(el => el.getAnimations({ subtree: true }).map(a => ({ duration: a.effect?.getTiming().duration, easing: a.effect?.getTiming().easing, pseudo: a.effect instanceof KeyframeEffect ? a.effect.pseudoElement : null })));
    expect(entrance.some(a => a.pseudo === '::before' && a.duration === duration.base && a.easing === normalisedOut)).toBe(true);
    await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished)));
    for (const waiting of [false, true]) {
      // Inspect in the render frame, before the short fade can finish.
      const transition = await page.evaluate(async value => {
        (Reflect.get(window, 'setWaiting') as (value: boolean) => void)(value);
        await new Promise<void>(resolve => requestAnimationFrame(() => { resolve(); }));
        const el = document.querySelector('.host-pause');
        return el?.getAnimations({ subtree: true }).map(a => ({
          duration: a.effect?.getTiming().duration, easing: a.effect?.getTiming().easing,
          pseudo: a.effect instanceof KeyframeEffect ? a.effect.pseudoElement : null,
          frames: a.effect instanceof KeyframeEffect ? a.effect.getKeyframes().map(frame => frame.opacity) : [],
        }));
      }, waiting);
      expect(transition?.some(a => a.pseudo === '::before' && a.duration === (waiting ? duration.base : exitDuration('base')) && a.easing === normalisedOut && (Number(a.frames[0]) < Number(a.frames[1])) === waiting)).toBe(true);
      await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished)));
      expect(await page.locator('.host-pause').evaluate(el => Number(getComputedStyle(el, '::before').opacity))).toBe(waiting ? TAKEN_OPACITY : 0);
    }
    for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => { document.documentElement.style.setProperty('--screen-scale', String(innerWidth / 1920)); });
      const columns = await page.locator('.host-pause section').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').map(Number.parseFloat));
      expect((columns[0] ?? 0) / (columns[1] ?? 1)).toBeCloseTo(1.618, 2);
      for (const countdown of [null, 3]) {
        await page.evaluate(count => { (Reflect.get(window, 'showCount') as (value: number | null) => void)(count); }, countdown);
        await page.getByRole('button', { name: countdown === null ? 'Carry on without them' : 'Resume', exact: true }).waitFor();
        await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished)));
        expect(await page.locator('.host-pause section, .host-pause section *').evaluateAll(nodes => nodes.flatMap(el => {
          const r = el.getBoundingClientRect();
          return r.width && r.height && (r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) ? [el.getAttribute('class') ?? el.tagName] : [];
        }))).toEqual([]);
        await page.getByRole('status').filter({hasText:'Randy is back on a new phone'}).waitFor();
        expect(await page.locator('.host-rejoin-notice p').evaluate(notice => {
          const box = notice.getBoundingClientRect();
        if (Math.abs(parseFloat(getComputedStyle(notice).fontSize) * innerWidth / 1920 - 34) > 0.01) return false;
          const intersects = (r: DOMRect) => r.width > 0 && r.height > 0 && box.left < r.right && box.right > r.left && box.top < r.bottom && box.bottom > r.top;
          const panel = document.querySelector('.host-pause section');
          if (!panel || intersects(panel.getBoundingClientRect())) return false;
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            const node = walker.currentNode;
            if (!node.textContent?.trim() || notice.contains(node) || node.parentElement?.closest('script, style, .host-rejoin-notice')) continue;
            const range = document.createRange(); range.selectNodeContents(node);
            if (Array.from(range.getClientRects()).some(intersects)) return false;
          }
          const scale = innerWidth / 1920;
          return box.left >= 55 * scale - 0.5 && box.right <= innerWidth - 55 * scale + 0.5 && box.bottom <= innerHeight - 55 * scale + 0.5;
        })).toBe(true);
        expect(await page.locator('.room-code').evaluate(el => getComputedStyle(el).fontSize)).toBe('144px');
      }
    }
    await page.evaluate(() => { (Reflect.get(window, 'setPaused') as (value: boolean) => void)(false); });
    const exit = await page.locator('.host-pause').evaluate(el => el.getAnimations({ subtree: true }).map(a => ({ duration: a.effect?.getTiming().duration, pseudo: a.effect instanceof KeyframeEffect ? a.effect.pseudoElement : null })));
    expect(exit.some(a => a.pseudo === '::before' && a.duration === exitDuration('base'))).toBe(true);
    await page.locator('.host-pause').waitFor({ state: 'detached' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => { (Reflect.get(window, 'setPaused') as (value: boolean) => void)(true); });
    for (const waiting of [false, true]) {
      await page.evaluate(value => { (Reflect.get(window, 'setWaiting') as (value: boolean) => void)(value); }, waiting);
      await expect.poll(() => page.locator('.host-pause section').getAttribute('data-waiting')).toBe(String(waiting));
      expect(await page.locator('.host-pause').evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
      await expect.poll(() => page.locator('.host-pause').evaluate(el => Number(getComputedStyle(el, '::before').opacity))).toBe(waiting ? TAKEN_OPACITY : 0);
    }
    for (const count of [3, 2, 1]) {
      await page.evaluate(count => { (Reflect.get(window, 'showCount') as (value: number) => void)(count); }, count);
      await page.locator('.rejoin-countdown').filter({ hasText: String(count) }).waitFor();
      expect(await page.locator('.host-pause').evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
      expect(await page.locator('.rejoin-countdown').evaluate(el => el.getAnimations().length)).toBe(0);
    }
  } finally { await browser.close(); }
});
