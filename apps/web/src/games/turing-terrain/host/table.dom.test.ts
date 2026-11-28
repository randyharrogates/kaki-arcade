import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';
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
          const effects = ['deal','qualify','lock','reveal','forfeit'];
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
    expect(peaks).toHaveLength(6);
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
    await paint({ ...next, phase: 'reveal', secret: 'Harbour', players: answers.map((p,i) => ({ ...p, awarded: i === 0 ? 5 : Number(i < 3) })) });
    expect(await page.locator('.tt-secret').textContent()).toBe('Harbour');
    expect(await page.locator('.tt-point').allTextContents()).toEqual(['+5', '+1', '+1']);
  } finally { await browser.close(); }
}, 60_000);
