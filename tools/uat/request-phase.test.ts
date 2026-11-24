import { setImmediate as nextTurn } from 'node:timers/promises';
import { expect, it } from 'vitest';
import { createRequestPhaseTracker, isUnexpectedRequest } from './request-phase';

it('PERF-023 handles a rejected sample before report collection and counts unknown as unexpected', async () => {
  const sample = createRequestPhaseTracker();
  const pending = sample(Promise.reject(new Error('Host navigated')));
  // A full event-loop turn before collection exposes an unhandled rejection to Vitest.
  await nextTurn();
  const [state] = await Promise.all([pending]);
  expect(state).toEqual({ hostTimeMs: NaN, phase: 'unknown' });
  expect(isUnexpectedRequest(state.phase, false)).toBe(true);
  expect(isUnexpectedRequest(state.phase, true)).toBe(true);
});

it.each(['tutorial', 'kitchen', 'results'])('PERF-023 never reopens picker exemption after %s', async phase => {
  const sample = createRequestPhaseTracker();
  expect(await sample(Promise.resolve({ hostTimeMs: 1, phase: 'picker' })))
    .toEqual({ hostTimeMs: 1, phase: 'picker' });
  expect(isUnexpectedRequest('picker', false)).toBe(false);
  await sample(Promise.resolve({ hostTimeMs: 2, phase }));
  await sample(Promise.reject(new Error('Temporary navigation')));
  const later = await sample(Promise.resolve({ hostTimeMs: 3, phase: 'picker' }));
  expect(later).toEqual({ hostTimeMs: 3, phase });
  expect(isUnexpectedRequest(later.phase, false)).toBe(true);
  expect(isUnexpectedRequest(later.phase, true)).toBe(false);
});
