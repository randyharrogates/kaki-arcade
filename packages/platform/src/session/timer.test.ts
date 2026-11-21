import { expect, it } from 'vitest';
import { twin } from './testing.fixture';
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
  for (const p of t.players) expect(t.transport.lastLayout.get(`c${String(p.seat)}`)?.controls[0]).toMatchObject({ remainingMs, paused: false });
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
  expect(t.events.at(-1)).toEqual({ type: 'clock-resync', step: t.session.step });
  t.session.advance(1000 / 60);
  expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(6);
});
