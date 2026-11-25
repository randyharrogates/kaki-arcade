import type { Page } from 'playwright';
import { assertClockRunning, resumeClock, until } from './helpers';

interface Snapshot { tick: number; timer: { remaining: number }; phase?: string }
export interface RoundRateSample { document?: { visibility: string; browserNow: number; longestFrameGapMs?: number; longTaskCount?: number; framesOver50ms?: number; countSource?: string }; realSeconds: number; gameSeconds: number; gameSecondsPerRealSecond: number; tick: number; remaining: number }
/** Install before the rate baseline; each read drains one diagnostic window. */
export function installRoundFrameProbe() {
  let previous = performance.now(), longestFrameGapMs = 0, gapCount = 0, longTaskCount = 0;
  let request = 0;
  const observer = typeof PerformanceObserver !== 'undefined' && PerformanceObserver.supportedEntryTypes.includes('longtask')
    ? new PerformanceObserver(entries => { longTaskCount += entries.getEntries().length; }) : undefined;
  observer?.observe({ type: 'longtask' });
  function frame(now: number) {
    const gap = now - previous; previous = now;
    longestFrameGapMs = Math.max(longestFrameGapMs, gap);
    if (gap > 50) gapCount++;
    request = requestAnimationFrame(frame);
  }
  request = requestAnimationFrame(frame);
  Reflect.set(window, '__roundFrameProbe', {
    read() {
      const now = performance.now();
      // Include a still-open gap when a delayed rAF has not yet been delivered.
      const openGap = now - previous;
      const result = { visibility: document.visibilityState, browserNow: now,
        longestFrameGapMs: Math.max(longestFrameGapMs, openGap),
        longTaskCount: observer ? longTaskCount + observer.takeRecords().length : undefined,
        framesOver50ms: observer ? undefined : gapCount, countSource: observer ? 'longtask' : 'framesOver50ms' };
      longestFrameGapMs = 0; gapCount = 0; longTaskCount = 0;
      return result;
    },
    stop() { cancelAnimationFrame(request); observer?.disconnect(); Reflect.deleteProperty(window, '__roundFrameProbe'); },
  });
}
/** TR-005/055: natural completion, with 15 s stall bound and sampled real-time rate.
 * Wok Kaki public remaining/tick values are 60 Hz ticks, not seconds. */
export async function waitForRoundEnd(host: Page, phones: readonly Page[], read: () => Promise<Snapshot | undefined>, timeoutMs: number,
  diagnostic: (sample: RoundRateSample) => void = sample => { console.info('Round completion rate', JSON.stringify(sample)); }, stepMs = 1000) {
  for (const page of [host, ...phones]) await resumeClock(page);
  await assertClockRunning(host, 'Round completion');
  await host.evaluate(installRoundFrameProbe);
  let rate: number | undefined;
  try {
    let previous = await read(); let progressedAt = performance.now();
    let emptySince: number | undefined = previous ? undefined : progressedAt;
    let baseline = previous; let sampledAt = progressedAt;
    await until(host, async () => {
      if (await host.getByRole('main', { name: 'Results', exact: true }).isVisible()) return true;
      const current = await read(); const now = performance.now();
      if (!current) {
        baseline = undefined;
        emptySince ??= now;
        if (now - emptySince >= 15000) throw new Error(`Round completion state empty for 15 s; game seconds per real second=${String(rate)}`);
        return false;
      }
      emptySince = undefined;
      if (previous && current.tick > previous.tick) progressedAt = now;
      if (!baseline) { baseline = current; sampledAt = now; }
      if (current.timer.remaining <= 0) baseline = undefined;
      if (baseline && now - sampledAt >= 5000) {
        const realSeconds = (now - sampledAt) / 1000;
        const gameSeconds = (current.tick - baseline.tick) / 60;
        rate = gameSeconds / realSeconds;
        const frameDocument = await host.evaluate(() => {
          const probe = Reflect.get(window, '__roundFrameProbe') as { read(): NonNullable<RoundRateSample['document']> } | undefined;
          return probe?.read() ?? { visibility: document.visibilityState, browserNow: performance.now() };
        });
        diagnostic({ realSeconds, gameSeconds, gameSecondsPerRealSecond: rate, tick: current.tick, remaining: current.timer.remaining, document: frameDocument });
        baseline = current; sampledAt = now;
        if (rate < 0.95 && now - progressedAt < 15000) throw new Error(`Round completion slow clock: game seconds per real second=${String(rate)}`);
      }
      if (now - progressedAt >= 15000) throw new Error(`Round completion stalled for 15 s: phase=${String(current.phase)}, tick=${String(current.tick)}, remaining=${String(current.timer.remaining)}; game seconds per real second=${String(rate)}; check pause/rejoin, frame cost and TV background throttling`);
      previous = current;
      return false;
    }, { label: 'Real round reaches Results', stepMs, timeoutMs });
  } catch (error) { throw new Error(`${error instanceof Error ? error.message : String(error)}; last game seconds per real second=${String(rate)}`, { cause: error }); } finally {
    try { await host.evaluate(() => {
      const probe = Reflect.get(window, '__roundFrameProbe') as { stop(): void } | undefined;
      probe?.stop();
    }); } catch { /* Closing or navigating must not replace the round outcome. */ }
  }
}
