import { expect, it } from 'vitest';
import { duration } from '@kaki/ui';
import { chromium } from 'playwright';
import { build } from 'vite';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
it('PLAT-034 production chip stays inside TV safe margins in the DOM at both sizes', async () => {
  const path = (name: string) => fileURLToPath(new URL(name, import.meta.url));
  const entry = path('./c29d-fixture.tsx');
  const result = await build({ configFile: false, build: { write: false, lib: { entry, formats: ['es'] } }, plugins: [{ name: 'c29d-fixture', resolveId: id => id === entry ? id : undefined, load: id => id === entry ? `
    import {h,render,options} from 'preact';
    import {contentBoundsRegistration} from '${path('./room-code-measure.ts')}';
    import {measureContentBounds} from '${path('../../../games/rabakz/host/content-bounds.ts')}';
    const bounds=contentBoundsRegistration(); bounds.register(()=>measureContentBounds(document,innerWidth,innerHeight));
    Reflect.set(window,'withdrawBounds',()=>bounds.register(null));
    import {RoomCode} from '${path('./room-code.tsx')}';
    let view={phase:'question',round:1,tick:0}; let listener=()=>{}; let gameId='rabakz'; let waiting; let playing=true;
    let renders=0; const beforeRender=options.__r; options.__r=vnode=>{beforeRender?.(vnode); if(vnode.type===RoomCode) renders++;};
    Reflect.set(window,'chipRenders',()=>renders);
    const current=()=>({gameId,waiting,Screen:()=>null,view});
    const displays={get:current,subscribe:next=>{listener=next;return ()=>{};}};
    Reflect.set(window,'publishScreen',phase=>{view={...view,phase,tick:view.tick+1};listener(current());});
    Reflect.set(window,'setChipState',state=>{gameId=state.gameId??gameId; playing=state.playing??playing; waiting=state.waiting; listener(current()); mount();});
    const mount=()=>render(h(RoomCode,{displays,codeGroups:['ABCD','EFGH'],joinLink:'http://192.168.100.100:5105/play',playing}),document.body); mount();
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
    await page.locator('.room-code-chip').waitFor();
    await page.waitForTimeout(700);
    const before = await page.evaluate(() => (Reflect.get(window, 'chipRenders') as () => number)());
    for (let i = 0; i < 100; i++) {
      await page.evaluate(() => { (Reflect.get(window, 'publishScreen') as (phase: string) => void)('question'); });
    }
    expect(await page.evaluate(() => (Reflect.get(window, 'chipRenders') as () => number)()) - before).toBeLessThanOrEqual(1);
    for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
      await page.setViewportSize({ width, height });
      await page.evaluate(scale => { document.documentElement.style.setProperty('--screen-scale', String(scale)); }, width / 1920);
      for (const game of ['tabao-rush', 'peek-poker', 'rabakz']) {
        await page.evaluate(({ game }) => {
          document.querySelector('.room-code-chip-layer')?.setAttribute('data-theme', game);
        }, { game });
        const chip = page.locator('.room-code-chip:not([data-outgoing])');
        await chip.waitFor();
        await page.waitForTimeout(700);
        const box = await chip.boundingBox(); if (!box) throw Error('Missing chip');
        const margin = 55 * width / 1920;
        expect(box.x).toBeGreaterThanOrEqual(margin - 0.5);
        expect(box.y).toBeGreaterThanOrEqual(margin - 0.5);
        expect(box.x + box.width).toBeLessThanOrEqual(width - margin + 0.5);
        expect(box.y + box.height).toBeLessThanOrEqual(height - margin + 0.5);
        expect(await chip.locator('strong').evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(34);
        expect(await chip.locator('span').count()).toBe(0);
        expect(await chip.evaluate(el => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight)).toBe(true);
      }
    }
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.evaluate(() => { document.documentElement.style.setProperty('--screen-scale', '1'); });
    await page.waitForTimeout(700);
    const active = page.locator('.room-code-chip:not([data-outgoing])');
    expect(await active.getAttribute('data-corner')).toBe('top-right');
    await page.evaluate(() => {
      const obstacle = document.createElement('div'); obstacle.className = 'rz-card-box';
      const box = document.querySelector('.room-code-chip:not([data-outgoing])')?.getBoundingClientRect();
      if (!box) throw Error('Missing code');
      Object.assign(obstacle.style, { position: 'absolute', left: `${String(box.x)}px`, top: `${String(box.y)}px`, width: `${String(box.width)}px`, height: `${String(box.height)}px` });
      document.body.append(obstacle);
      (Reflect.get(window, 'publishScreen') as (phase: string) => void)('question');
    });
    await page.waitForTimeout(700);
    expect(await active.getAttribute('data-corner')).toBe('top-right'); // publication alone cannot move it
    await page.evaluate(() => { (Reflect.get(window, 'publishScreen') as (phase: string) => void)('reveal'); });
    await page.waitForTimeout(700);
    expect(await active.getAttribute('data-corner')).toBe('bottom-right');
    await page.evaluate(() => {
      Reflect.set(window, 'chipBefore', document.querySelector('.room-code-chip:not([data-outgoing])'));
      Reflect.set(window, 'outgoingAdded', 0);
      new MutationObserver(records => {
        for (const record of records) for (const node of record.addedNodes) {
          if (node instanceof HTMLElement && node.hasAttribute('data-outgoing')) Reflect.set(window, 'outgoingAdded', Number(Reflect.get(window, 'outgoingAdded')) + 1);
        }
      }).observe(document.body, { subtree: true, childList: true });
    });
    for (const phase of ['question', 'reveal', 'question', 'reveal']) {
      await page.evaluate(phase => { (Reflect.get(window, 'publishScreen') as (phase: string) => void)(phase); }, phase);
      await page.waitForTimeout(400);
      expect(await page.locator('.room-code-chip').count()).toBe(1);
      expect(await active.evaluate(el => el === Reflect.get(window, 'chipBefore') && el.getAnimations().length === 0)).toBe(true);
    }
    expect(await page.evaluate(() => Reflect.get(window, 'outgoingAdded') as number)).toBe(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => {
      document.querySelectorAll('.rz-card-box').forEach(el => { el.remove(); });
      (Reflect.get(window, 'publishScreen') as (phase: string) => void)('reduced');
    });
    await page.waitForTimeout(400);
    expect(await active.getAttribute('data-corner')).toBe('top-right');
    expect(await page.locator('[data-outgoing]').count()).toBe(0);
    expect(await active.evaluate(el => el.getAnimations().length)).toBe(0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => {
      document.querySelectorAll('.rz-card-box').forEach(el => { el.remove(); });
      for (const rect of [{ x: 360, y: 98, width: 1200, height: 728 }, { x: 55, y: 881, width: 1810, height: 144 }]) {
        const obstacle = document.createElement('div'); obstacle.className = 'rz-card-box';
        Object.assign(obstacle.style, { position: 'absolute', left: `${String(rect.x)}px`, top: `${String(rect.y)}px`, width: `${String(rect.width)}px`, height: `${String(rect.height)}px` });
        document.body.append(obstacle);
      }
      (Reflect.get(window, 'publishScreen') as (phase: string) => void)('compact');
    });
    await page.waitForTimeout(700);
    expect(await active.getAttribute('data-compact')).toBe('true');
    expect(await active.locator('span').count()).toBe(0);
    expect(await active.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.evaluate(() => {
      const obstacle = document.createElement('div'); obstacle.className = 'rz-card-box';
      Object.assign(obstacle.style, { position: 'absolute', inset: '0' }); document.body.append(obstacle);
      (Reflect.get(window, 'publishScreen') as (phase: string) => void)('blocked');
    });
    await page.waitForTimeout(700);
    expect(await active.isVisible()).toBe(true);
    expect(await active.getAttribute('data-corner')).toBe('top-right');
    expect(await active.getAttribute('data-compact')).toBe('true');
    expect(await active.getAttribute('data-fit')).toBe('fallback');
    // PLAT-034: a new screen with no provider hides first, then settles to fallback.
    await page.evaluate(() => {
      (Reflect.get(window, 'withdrawBounds') as () => void)();
      (Reflect.get(window, 'publishScreen') as (phase: string) => void)('no-provider');
    });
    expect(await active.isVisible()).toBe(false);
    await page.waitForTimeout(duration.slow + duration.base);
    expect(await active.isVisible()).toBe(true);
    expect(await active.getAttribute('data-fit')).toBe('fallback');
    expect(await active.getAttribute('data-compact')).toBe('true');
    await page.evaluate(() => { (Reflect.get(window, 'setChipState') as (state: object) => void)({ playing: false }); });
    expect(await page.locator('.room-code-chip').count()).toBe(0);
    await page.evaluate(() => { (Reflect.get(window, 'setChipState') as (state: object) => void)({ playing: true, gameId: 'peek-poker' }); });
    expect(await page.locator('.room-code-chip').count()).toBe(0);
    expect(await page.locator('[data-outgoing]').count()).toBe(0);
    await active.waitFor();
    expect(await page.locator('[data-outgoing]').count()).toBe(0);
    await page.evaluate(() => { (Reflect.get(window, 'setChipState') as (state: object) => void)({ waiting: { message: 'Waiting' } }); });
    await page.waitForTimeout(300);
    expect(await page.locator('.room-code-chip').count()).toBe(0);
    // Production ends waiting by publishing nulls, not by removing it: the chip must come back.
    await page.evaluate(() => { (Reflect.get(window, 'setChipState') as (state: object) => void)({ waiting: { message: null, countdown: null } }); });
    await active.waitFor();
    await page.evaluate(() => { (Reflect.get(window, 'setChipState') as (state: object) => void)({ waiting: { message: null, countdown: 3 } }); });
    await page.waitForTimeout(300);
    expect(await page.locator('.room-code-chip').count()).toBe(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => { (Reflect.get(window, 'setChipState') as (state: object) => void)({ waiting: { message: null, countdown: null } }); });
    await active.waitFor();
    expect(await active.evaluate(el => el.getAnimations().length)).toBe(0);
  } finally { await browser.close(); }
}, 60_000);
