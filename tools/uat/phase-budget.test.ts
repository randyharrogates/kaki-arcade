import { expect, it, vi } from 'vitest';
import type { Harness } from './harness';
import { budgetStep, phaseWait, driveRoundClock } from './phase-budget';

function fixture(runFor = vi.fn<(ms: number) => Promise<void>>(() => Promise.resolve())) {
  const labels: string[] = [];
  const h = { host: { clock: { runFor } }, step: <T>(name: string, action: () => Promise<T>) => { labels.push(name); return action(); } };
  return { h: h as unknown as Harness, labels, runFor };
}
it('PLAT-034 checks the post-state before advancing the clock', async () => {
  const { h, labels, runFor } = fixture();
  await phaseWait(h, () => Promise.resolve(true), 'reveal');
  expect(labels).toEqual(['reveal']); expect(runFor).not.toHaveBeenCalled();
});
it('PLAT-035 reports a blocked clock and last false predicate under a Node budget', async () => {
  const { h } = fixture(vi.fn(() => new Promise<void>(() => { /* Deliberately never settles. */ })));
  await expect(phaseWait(h, () => Promise.resolve(false), 'Resume', 100, 20)).rejects.toThrow('Resume; last predicate value: false; clock.runFor blocked');
});
it('PLAT-035 bounds a predicate that never resolves', async () => {
  const { h, runFor } = fixture();
  await expect(phaseWait(h, () => new Promise<boolean>(() => { /* Deliberately never settles. */ }), 'pick', 100, 20)).rejects.toThrow('last predicate value: undefined');
  expect(runFor).not.toHaveBeenCalled();
});
it('PLAT-034 bounds captures and clicks without retrying a stalled action', async () => {
  const { h, labels } = fixture(); const action = vi.fn(() => new Promise<void>(() => { /* Deliberately never settles. */ }));
  await expect(budgetStep(h, 'click TV Resume', action, 20)).rejects.toThrow('click TV Resume');
  expect(labels).toEqual(['click TV Resume']); expect(action).toHaveBeenCalledOnce();
});

it('PERF-023 drives a full idle round despite slower wall-clock steps and checks the final boundary', async () => {
  const { h, runFor } = fixture();
  let advanced = 0;
  runFor.mockImplementation(() => { advanced += 1000; return Promise.resolve(); });
  expect(await driveRoundClock(h, () => Promise.resolve(advanced >= 210000), 220000)).toBe(210000);
  expect(runFor).toHaveBeenCalledTimes(210);
  expect(runFor.mock.calls.every(call => call[0] === 1000)).toBe(true);
});
it('PERF-023 fails when Results never arrives instead of accepting budget exhaustion', async () => {
  const { h, runFor } = fixture();
  await expect(driveRoundClock(h, () => Promise.resolve(false), 2000)).rejects.toThrow('has not ended after 2000 ms');
  expect(runFor).toHaveBeenCalledTimes(2);
});
