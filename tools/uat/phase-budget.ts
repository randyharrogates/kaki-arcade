import { setTimeout as delay } from 'node:timers/promises';
import type { Harness } from './harness.js';
import { deadline } from './core.js';

/** PLAT-034/035: Node wall time bounds predicates and clock calls, even if the page stalls.
 * A timeout does not cancel Playwright work; the caller must fail, never retry the action. */
export async function phaseWait(h: Pick<Harness, 'host' | 'step'>, predicate: () => Promise<boolean>, label: string, stepMs = 100, timeoutMs = 60000) {
  let last: boolean | undefined;
  return h.step(label, async () => {
    const end = Date.now() + timeoutMs;
    const diagnostic = () => `${label}; last predicate value: ${String(last)}`;
    for (;;) {
      const remaining = () => Math.max(1, end - Date.now());
      if (Date.now() >= end) throw new Error(`${diagnostic()}; phase wait timed out`);
      last = await deadline(Promise.resolve().then(predicate), remaining(), diagnostic());
      if (last) return;
      await deadline(h.host.clock.runFor(stepMs), remaining(), `${diagnostic()}; clock.runFor blocked`);
      await delay(Math.min(30, remaining()));
    }
  }, timeoutMs + 1000);
}

/** Bound individual operations too, so a stuck clock is distinguishable from a false predicate. */
export function budgetStep<T>(h: Pick<Harness, 'step'>, label: string, action: () => Promise<T>, timeoutMs = 60000) {
  return h.step(label, () => deadline(Promise.resolve().then(action), timeoutMs, `${label}; last predicate value: not sampled`), timeoutMs + 1000);
}

/** PERF-023: execute every animation-frame callback through a finite round budget.
 * runFor wall time can exceed simulated time; fastForward would skip simulation frames. */
export function driveRoundClock(h: Pick<Harness, 'host' | 'step'>, ended: () => Promise<boolean>, maxAdvanceMs: number) {
  return budgetStep(h, 'PERF-023 full production round ends', async () => {
    let advancedMs = 0;
    while (!await ended()) {
      if (advancedMs >= maxAdvanceMs) throw new Error(`PERF-023 round has not ended after ${String(advancedMs)} ms host-clock advancement`);
      const step = Math.min(1000, maxAdvanceMs - advancedMs);
      await deadline(h.host.clock.runFor(step), 15000, 'PERF-023 round clock step blocked');
      advancedMs += step;
    }
    return advancedMs;
  }, 900000);
}
