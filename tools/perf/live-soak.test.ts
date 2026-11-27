import { expect, it } from 'vitest';
import { assessLiveSoak, type LiveChecks } from './live-soak.js';
import { assessSoak, type SoakResult } from './soak.js';
function must<T>(value: T | undefined | null): T { if (value === undefined || value === null) throw Error('Missing fixture'); return value; }
const live = (): LiveChecks => ({ agreement: Array.from({ length: 8 }, (_, i) => ({ seat: i + 1, phase: 'playing', matches: true, scoreChecked: true, gamePhase: 'scoreboard' })), loss: Array.from({ length: 3 }, () => ({ burstDropped: 5, frames: 12, dropped: 5, releaseDrops: 1, advances: 11, invalid: 0 })), releases: [1, 2, 3].map(seat => ({ seat, latencyMs: 50, hostSequenceAdvanced: true, limitMs: 8 * 1000 / 60 })), replay: { seed: 808, steps: 120, hostHash: 'same', nodeHash: 'same', file: 'PLAT-032-inputs.json' } });
const result = (liveChecks?: LiveChecks): SoakResult & { liveChecks?: LiveChecks } => ({ elapsedMs: 1800000, phones: 8, completedGames: ['tabao-rush', 'peek-poker', 'rabakz'], crashes: [], heap: Array.from({length:31}, (_,i) => ({elapsedMs:i*60000,bytes:1000+i})), inputs: Array.from({length:8}, () => [{pressedMs:0,appliedMs:50,releasedMs:100,clearedMs:150}]), views: Array.from({length:8}, () => [{sentMs:0,convergedMs:1000}]), ...(liveChecks ? { liveChecks } : {}) });
it('NFR-REL NET-005 PLAT-032 never pass missing live coverage', () => {
  expect(assessLiveSoak(result()).every(a => a.status === 'fail')).toBe(true);
  expect(assessLiveSoak(result(live())).map(a => a.status)).toEqual(['pass', 'pass', 'pass']);
});
it('NET-005 rejects stuck releases, missing release loss, absent seats and sequence faults', () => {
  for (const mutate of [
    (s: LiveChecks) => { must(s.releases[0]).latencyMs = 134; },
    (s: LiveChecks) => { must(s.releases[0]).latencyMs = null; },
    (s: LiveChecks) => { must(s.loss[0]).releaseDrops = 0; },
    (s: LiveChecks) => { must(s.loss[0]).invalid = 1; },
    (s: LiveChecks) => { must(s.loss[0]).burstDropped = 9; },
    (s: LiveChecks) => { s.releases.pop(); },
  ]) {
    const checks = live(); mutate(checks);
    expect(assessLiveSoak(result(checks)).find(a => a.id === 'NET-005')?.status).toBe('fail');
  }
});
it('NFR-REL agreement alone gates an otherwise passing soak', () => {
  expect(assessSoak(result(live())).status).toBe('pass');
  for (const mutate of [
    (s: LiveChecks) => { s.agreement.pop(); },
    (s: LiveChecks) => { must(s.agreement[7]).matches = false; },
    (s: LiveChecks) => { must(s.agreement[7]).phase = 'lobby'; },
    (s: LiveChecks) => { must(s.agreement[7]).gamePhase = null; },
    (s: LiveChecks) => { must(s.agreement[7]).scoreChecked = false; },
  ]) {
    const checks = live();
    expect(assessLiveSoak(result(checks)).find(a => a.id === 'NFR-REL')?.status).toBe('pass');
    mutate(checks);
    expect(assessSoak(result(checks)).status).toBe('pass');
    expect(assessLiveSoak(result(checks)).find(a => a.id === 'NFR-REL')?.status).toBe('fail');
  }
});
it('PLAT-032 mismatch fails independently', () => {
  const checks = live(); must(checks.replay).nodeHash = 'different';
  expect(assessLiveSoak(result(checks)).map(a => a.status)).toEqual(['pass', 'pass', 'fail']);
});

it('accepts a verified playing-to-results transition only alongside all eight in-game score checks', () => {
  const checks = live();
  const transition = { seat: 1, phase: 'results', gamePhase: null, matches: true, scoreChecked: false, hostCompletedDuringSample: true };
  checks.agreement.push(transition);
  const status = () => assessLiveSoak(result(checks))[0]?.status;
  expect(status()).toBe('pass');
  transition.hostCompletedDuringSample = false;
  expect(status()).toBe('fail');
  transition.hostCompletedDuringSample = true;
  transition.matches = false;
  expect(status()).toBe('fail');
  transition.matches = true;
  checks.agreement.shift();
  expect(status()).toBe('fail');
});
