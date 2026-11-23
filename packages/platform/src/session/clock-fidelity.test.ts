import { expect, it } from 'vitest';
import { STEP_MS } from '../game/types';
import { fixture } from './session.fixture';
import { twin } from './testing.fixture';

it.each([
  ['quiet 60 Hz', [STEP_MS]],
  ['occasional 250 ms frame', [250, ...Array<number>(45).fill(STEP_MS)]],
  ['500 ms contention', [500, ...Array<number>(30).fill(STEP_MS)]],
] as const)('TR-005 TR-055 PLAT-032 %s: 210 game seconds track real time within 1%%', (name, pattern) => {
  const t = twin({ game: fixture, seed: 1, players: 8, settings: { steps: 20000 } });
  let realMs = 0, index = 0;
  while (realMs < 210000 - 1e-6) {
    const dt = Math.min(pattern[index++ % pattern.length] ?? STEP_MS, 210000 - realMs);
    realMs += dt;
    const before = t.session.step;
    t.session.advance(dt);
    expect(t.session.step - before).toBeLessThanOrEqual(6);
  }
  const rate = t.session.step * STEP_MS / realMs;
  expect(Math.abs(rate - 1)).toBeLessThanOrEqual(0.01);
  expect(t.events.filter(e => e.type === 'clock-resync')).toHaveLength(0);
  // eslint-disable-next-line no-console
  console.info(JSON.stringify({ name, realSeconds: realMs / 1000, gameSeconds: t.session.step * STEP_MS / 1000, rate }));
});

it('PLAT-032 debt is caught up exactly and pause discards debt without replaying paused time', () => {
  const t = twin({ game: fixture, seed: 1, players: 1, settings: { steps: 20000 } });
  t.session.advance(5000);
  expect(t.session.step).toBe(6);
  for (let i = 0; i < 60; i++) t.session.advance(STEP_MS);
  expect(t.session.step).toBe(126);
  t.session.advance(5000);
  t.session.pause('seat-1');
  const before = t.session.step;
  t.session.advance(20000);
  expect(t.session.step).toBe(before);
  t.session.resume('seat-1');
  t.session.advance(STEP_MS);
  expect(t.session.step).toBe(before + 1);
});
