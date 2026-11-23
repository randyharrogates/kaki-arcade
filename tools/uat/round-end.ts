import type { Page } from 'playwright';
import { assertClockRunning, resumeClock, until } from './helpers';

interface Snapshot { tick: number; timer: { remaining: number }; phase?: string }
export interface RoundRateSample { document?: { visibility: string; browserNow: number }; realSeconds: number; gameSeconds: number; gameSecondsPerRealSecond: number; tick: number; remaining: number }
/** TR-005/055: natural completion, with 15 s stall bound and sampled real-time rate.
 * Wok Kaki public remaining/tick values are 60 Hz ticks, not seconds. */
export async function waitForRoundEnd(host: Page, phones: readonly Page[], read: () => Promise<Snapshot | undefined>, timeoutMs: number,
  diagnostic: (sample: RoundRateSample) => void = sample => { console.info('Round completion rate', JSON.stringify(sample)); }) {
  for (const page of [host, ...phones]) await resumeClock(page);
  await assertClockRunning(host, 'Round completion');
  let previous = await read(); let progressedAt = performance.now();
  let baseline = previous; let sampledAt = progressedAt; let rate: number | undefined;
  await until(host, async () => {
    if (await host.getByRole('main', { name: 'Results', exact: true }).isVisible()) return true;
    const current = await read(); const now = performance.now();
    if (!current) return false;
    if (previous && current.tick > previous.tick) progressedAt = now;
    if (!baseline) { baseline = current; sampledAt = now; }
    if (now - sampledAt >= 5000) {
      const realSeconds = (now - sampledAt) / 1000;
      const gameSeconds = (current.tick - baseline.tick) / 60;
      rate = gameSeconds / realSeconds;
      const document = await host.evaluate(() => ({ visibility: globalThis.document.visibilityState, browserNow: performance.now() }));
      diagnostic({ realSeconds, gameSeconds, gameSecondsPerRealSecond: rate, tick: current.tick, remaining: current.timer.remaining, document });
      baseline = current; sampledAt = now;
    }
    if (now - progressedAt >= 15000) throw new Error(`Round completion stalled for 15 s: phase=${String(current.phase)}, tick=${String(current.tick)}, remaining=${String(current.timer.remaining)}; game seconds per real second=${String(rate)}; check pause/rejoin, frame cost and TV background throttling`);
    previous = current;
    return false;
  }, { label: 'Real round reaches Results', stepMs: 1000, timeoutMs });
}
