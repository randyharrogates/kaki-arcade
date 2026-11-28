import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it, vi } from 'vitest';
import { playTableAudio } from './sound';
import type { TerrainView } from '../src/view-types';

it('TT-01 paints real occupied seats, preserves every clue and reveals simultaneous awards on the TV', async () => {
  const path = (file: string) => fileURLToPath(new URL(file, import.meta.url));
  const entry = path('./table-browser-fixture.ts');
  const built = await build({
    configFile: false, logLevel: 'warn', build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } },
    plugins: [{
      name: 'terrain-host-dom-fixture',
      resolveId: id => id === entry ? entry : undefined,
      load: id => id === entry ? `
        import { h, render } from 'preact';
        import '@kaki/ui/tokens.css';
        import { TerrainScreen, prepareTerrainArt } from '${path('./index.ts')}';
        import { effect, musicBeat } from '${path('./sound.ts')}';
        window.measureAudio = async () => {
          const ctx = new OfflineAudioContext(1, 48000 * 13, 48000);
          for (let beat = 0; beat < 48; beat++) musicBeat(beat, true)(ctx, beat / 4, ctx.destination);
          const effects = ['deal','qualify','lock','reveal','forfeit','warning','countdown'];
          const peaks = await Promise.all(effects.map(async fx => {
            const one = new OfflineAudioContext(1, 48000, 48000);
            effect(fx)(one, 0, one.destination);
            const buffer = await one.startRendering();
            return buffer.getChannelData(0).reduce((peak, n) => Math.max(peak, Math.abs(n)), 0);
          }));
          const music = await ctx.startRendering();
          peaks.push(music.getChannelData(0).reduce((peak, n) => Math.max(peak, Math.abs(n)), 0));
          return peaks;
        };
        await prepareTerrainArt();
        window.paintTable = view => render(h(TerrainScreen, {view, width: innerWidth, height: innerHeight}), document.body);
      ` : undefined,
    }],
  });
  const output = Array.isArray(built) ? built[0] : built;
  if (!output || !('output' in output)) throw new Error('No table fixture bundle');
  const script = output.output.find(f => f.type === 'chunk')?.code;
  const css = output.output.find(f => f.type === 'asset' && f.fileName.endsWith('.css'));
  if (!script || css?.type !== 'asset' || typeof css.source !== 'string') throw new Error('Missing table fixture scripts or styles');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
    await page.addStyleTag({ content: css.source });
    await page.addScriptTag({ type: 'module', content: script });
    await page.waitForFunction(() => 'paintTable' in window);
    const peaks = await page.evaluate(() => (Reflect.get(window, 'measureAudio') as () => Promise<number[]>)());
    expect(peaks).toHaveLength(8);
    for (const peak of peaks) { expect(peak).toBeGreaterThan(0.01); expect(peak).toBeLessThan(1); }
    const paint = (view: TerrainView) => page.evaluate(v => { (Reflect.get(window, 'paintTable') as (view: TerrainView) => void)(v); }, view);
    const players = Array.from({ length: 8 }, (_,i) => ({
      id: String(i), name: `Guest ${String(i+1)}`, seat: i+1, score: 0, colour: 'seat-1' as const, awarded: 0, locked: false,
    }));
    const pending: TerrainView = {
      phase: 'clue', tick: 100, round: 1, rounds: 10, ticksRemaining: 3480, target: 90, setterId: '0', players: players.slice(0,2),
      clues: [{ text: 'Coast', score: null, tick: 100 }],
    };
    await paint(pending);
    expect(await page.locator('.tt-guest').count()).toBe(2);
    expect((await page.locator('.tt-stage').boundingBox())?.height).toBeGreaterThan(500);
    expect(await page.locator('.tt-card strong').textContent()).toBe('…');
    expect(await page.locator('.tt-guest img').first().evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    const clues = Array.from({ length: 17 }, (_,i) => ({ text: `Clue ${String(i+1)}`, score: i === 16 ? 93 : i, tick: 200+i }));
    const next: TerrainView = { ...pending, phase: 'guess', tick: 500, players, clues };
    await paint(next);
    expect(await page.locator('.tt-guest').count()).toBe(8);
    expect(await page.locator('.tt-history li').count() + await page.locator('.tt-card').count()).toBe(17);
    expect(await page.locator('.tt-card[data-hit]').count()).toBe(1);
    expect(await page.locator('.tt-secret').count()).toBe(0);
    const answers = players.map((p,i) => i === 0 ? p : { ...p, locked: true, answer: i < 3 ? 'Harbour' : 'Port' });
    await paint({ ...next, phase: 'answers', players: answers });
    expect(await page.locator('.tt-player-state[data-face]').count()).toBe(7);
    expect(await page.locator('.tt-point,.tt-secret').count()).toBe(0);
    await paint({ ...next, phase: 'reveal', secret: 'Harbour', players: answers.map((p,i) => {
      const awarded = i === 0 ? 500 : i === 1 ? 200 : Number(i === 2) * 150;
      return { ...p, awarded, score: awarded };
    }) });
    expect(await page.locator('.tt-secret').textContent()).toBe('Harbour');
    expect(await page.locator('.tt-point').allTextContents()).toEqual(['+500', '+200', '+150', '+0', '+0', '+0', '+0', '+0']);
    const clearance = await page.evaluate(() => {
      const heading = document.querySelector('.tt-centre h2');
      const rear = document.querySelectorAll('.tt-player .tt-award');
      if (!heading || !rear[2] || !rear[3]) throw new Error('Missing reveal geometry');
      return heading.getBoundingClientRect().top - Math.max(rear[2].getBoundingClientRect().bottom, rear[3].getBoundingClientRect().bottom);
    });
    expect(clearance).toBeGreaterThan(0);
    const evidenceDir = process.env.KAKI_TERRAIN_EVIDENCE_DIR;
    if (evidenceDir) {
      await mkdir(evidenceDir, { recursive: true });
      await page.screenshot({ path: join(evidenceDir, 'awards.png') });
    }
    expect(await page.locator('.tt-award').nth(1).textContent()).toContain('Correct +150 · Streak +50');
    expect(await page.getByRole('img', { name: 'Clue similarity 93 out of 100. Target 90.' }).count()).toBe(1);
    const urgent = { ...pending, ticksRemaining: 600 };
    await paint(urgent);
    expect(await page.getByText('Time nearly up').count()).toBe(1);
    if (evidenceDir) await page.screenshot({ path: join(evidenceDir, 'countdown.png') });
    expect(await page.locator('.tt-point').count()).toBe(0);
    const near = { ...pending, target: 70, clues: [{ text: 'Coast', score: 68, tick: 501 }] };
    await paint(near);
    const marker = page.locator('.tt-scale i');
    expect(await marker.evaluate(el => getComputedStyle(el).animationName)).toBe('none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await paint({ ...near, clues: [{ text: 'Coast', score: 68, tick: 502 }] });
    const sample = (ms: number) => marker.evaluate((el, time) => {
      const motion = el.getAnimations()[0];
      const target = el.nextElementSibling;
      if (!motion || !target) throw new Error('Missing score marker or target');
      motion.pause();
      motion.currentTime = time;
      return { scoreX: el.getBoundingClientRect().left, targetX: target.getBoundingClientRect().left };
    }, ms);
    const start = await sample(0);
    const moving = await sample(145);
    const settled = await sample(320);
    expect(start.scoreX).toBeLessThan(moving.scoreX);
    expect(moving.scoreX).toBeLessThan(settled.scoreX);
    expect(settled.scoreX).toBeLessThan(settled.targetX);
    expect(settled.targetX).toBe(start.targetX);
    if (evidenceDir) {
      await page.locator('.tt-card').evaluateAll(cards => {
        for (const card of cards) for (const animation of card.getAnimations()) animation.finish();
      });
      await page.screenshot({ path: join(evidenceDir, 'near-target.png') });
    }
    const play = vi.fn();
    const sound = { play } as unknown as Parameters<typeof playTableAudio>[2];
    playTableAudio({ ...urgent, ticksRemaining: 601 }, urgent, sound);
    playTableAudio(urgent, urgent, sound);
    expect(play).toHaveBeenCalledTimes(1);
    playTableAudio({ ...urgent, ticksRemaining: 301 }, { ...urgent, ticksRemaining: 300 }, sound);
    expect(play).toHaveBeenCalledTimes(2);
    playTableAudio(urgent, { ...urgent, phase: 'guess', ticksRemaining: 2700 }, sound);
    expect(play).toHaveBeenCalledTimes(2);
  } finally { await browser.close(); }
}, 60_000);
