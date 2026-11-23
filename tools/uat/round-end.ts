import type { Page } from 'playwright';
import { assertClockRunning, resumeClock, until } from './helpers';

/** TR-005/055: observe a real completed round, with heartbeats on real time.
 * Never fast-forward just the TV or manufacture a result. */
export async function waitForRoundEnd(host: Page, phones: readonly Page[], read: () => Promise<{ tick: number; timer: { remaining: number }; phase?: string }>, timeoutMs: number) {
  for (const page of [host, ...phones]) await resumeClock(page);
  await assertClockRunning(host, 'Round completion');
  let previous = await read(); let progressedAt = performance.now();
  await until(host, async () => {
    if (await host.getByRole('main', { name: 'Results', exact: true }).isVisible()) return true;
    const current = await read();
    if (current.tick > previous.tick) progressedAt = performance.now();
    else if (performance.now() - progressedAt >= 15000) throw new Error(`Round completion stalled for 15 s: phase=${String(current.phase)}, tick=${String(current.tick)}, remaining=${String(current.timer.remaining)}; check pause/rejoin and TV clock`);
    previous = current;
    return false;
  }, { label: 'Real round reaches Results', stepMs: 1000, timeoutMs });
}
