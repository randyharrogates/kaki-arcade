import { expect, it, vi } from 'vitest';
import type * as SimCore from '@kaki/sim-core';

// Keep testing the correction fallback when a custom loop explicitly drops time.
// Production sessions retain debt; their clock fidelity is covered separately.
vi.mock('@kaki/sim-core', async importOriginal => {
  const actual = await importOriginal<typeof SimCore>();
  return { ...actual, createSimLoop: (options: Parameters<typeof actual.createSimLoop>[0]) =>
    actual.createSimLoop({ ...options, retainBacklog: false }) };
});
import { twin } from './testing.fixture';
import { timerPauseLayout } from './index';
import { fixture } from './session.fixture';

it('RZ-004 pause and resume resend every connected phone with host time after wall time advances', () => {
  const t = twin({ game: { ...fixture, controllerLayout: s => ({ revision: 0, controls: [
    { kind: 'timer' as const, id: 'clock', totalMs: 20000, remainingMs: 20000 - (s.step + 10000) * 17 },
  ] }) }, seed: 1, players: 3, settings: { steps: 10000 } });
  const sends = () => t.transport.sent.filter(s => s.type === 'layout').length;
  expect(sends()).toBe(3);
  for (let i = 0; i < 60; i++) t.step();
  const remainingMs = 20000 - ((t.session.state?.step ?? -10000) + 10000) * 17;
  expect(remainingMs).toBeLessThan(20000);
  expect(sends()).toBe(3);
  t.session.pause('seat-1');
  expect(sends()).toBe(6);
  for (const p of t.players) expect(t.transport.lastLayout.get(`c${String(p.seat)}`)?.controls[0]).toMatchObject({ remainingMs, paused: true });
  const step = t.session.step;
  t.session.advance(20000);
  expect(t.session.step).toBe(step);
  t.session.resume('seat-1');
  expect(sends()).toBe(9);
  for (const p of t.players) {
    const control = t.transport.lastLayout.get(`c${String(p.seat)}`)?.controls[0];
    expect(control).toMatchObject({ remainingMs });
    if (control?.kind !== 'timer') throw new Error('Missing timer');
    expect(control.paused ?? false).toBe(false);
  }
});

it('RZ-004 dropped eight-second frame resends authoritative time to every connected seat and corrects the TV', () => {
  const t = twin({ game: { ...fixture, controllerLayout: s => ({ revision: 0, controls: [
    { kind: 'timer' as const, id: 'clock', totalMs: 20000, remainingMs: 20000 - (s.step + 10000) * 17 },
  ] }) }, seed: 1, players: 3, settings: { steps: 10000 } });
  for (let i = 0; i < 60; i++) t.step();
  const before = t.session.step;
  t.session.advance(8000);
  expect(t.session.step - before).toBe(6);
  expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(6);
  const remainingMs = 20000 - ((t.session.state?.step ?? -10000) + 10000) * 17;
  for (const p of t.players) expect(t.transport.lastLayout.get(`c${String(p.seat)}`)?.controls[0]).toMatchObject({ remainingMs });
  const correction = t.events.at(-1);
  expect(correction?.type).toBe('clock-resync');
  if (correction?.type !== 'clock-resync') throw new Error('Missing correction');
  expect(correction.sequence).toBe(1);
  expect(correction.droppedMs).toBeCloseTo(7900);
  t.session.advance(1000 / 60);
  expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(6);
});

it('RZ-004 retains unpaused timer controls and limits resends to timer seats once per second', () => {
  const controls = [{ kind: 'timer' as const, id: 'clock', totalMs: 20000, remainingMs: 20000 }];
  const t = twin({ game: { ...fixture, controllerLayout: (_s, id) => ({ revision: 0, controls: id === 'seat-1' ? controls : [] }) }, seed: 1, players: 3, settings: { steps: 10000 } });
  const layout = { revision: 0, controls };
  expect(timerPauseLayout(layout, false)).toBe(layout);
  expect(t.transport.lastLayout.get('c1')?.controls).toBe(controls);
  const initial = t.transport.sent.filter(s => s.type === 'layout').length;
  t.session.advance(200);
  expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(initial + 1);
  for (let i = 0; i < 4; i++) t.session.advance(200);
  expect(t.events.filter(e => e.type === 'clock-resync')).toHaveLength(5);
  t.session.advance(200);
  expect(t.events.filter(e => e.type === 'clock-resync')).toHaveLength(6);
  expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(initial + 2);
});

it('RZ-004 resume discards a sub-threshold remainder', () => {
  const t = twin({ game: fixture, seed: 1, players: 3, settings: { steps: 10000 } });
  t.session.advance(200);
  t.session.advance(1000 / 60 * 8); // two dropped steps, below 100 ms
  expect(t.events.filter(e => e.type === 'clock-resync')).toHaveLength(1);
  t.session.pause('seat-1');
  t.session.resume('seat-1');
  t.session.advance(800);
  const corrections = t.events.filter(e => e.type === 'clock-resync');
  expect(corrections).toHaveLength(2);
  expect(corrections[1]?.droppedMs).toBeCloseTo(700);
});

it('RZ-004 emits each threshold crossing without throttling the TV', () => {
  const t = twin({ game: fixture, seed: 1, players: 3, settings: { steps: 10000 } });
  t.session.advance(200);
  t.session.advance(200);
  t.session.advance(800);
  const corrections = t.events.filter(e => e.type === 'clock-resync');
  expect(corrections).toHaveLength(3);
  expect(corrections.map(e => e.sequence)).toEqual([1, 2, 3]);
  expect(corrections[1]?.droppedMs).toBeCloseTo(100);
  expect(corrections[2]?.droppedMs).toBeCloseTo(700);
});
