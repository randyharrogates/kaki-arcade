import { setTimeout as delay } from 'node:timers/promises';

/** PLAT-001: use the server's admission window; missing/invalid headers use
 * the create bucket's one-token-per-minute replenishment. */
export function roomRetryDelay(header: string | undefined): number {
  const seconds = Number(header);
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds * 1000) : 60000;
}
export async function waitForRoomRetry(header: string | undefined,
  wait: (ms: number) => Promise<unknown> = delay,
  log: (text: string) => void = console.log): Promise<void> {
  const ms = roomRetryDelay(header);
  log(`[UAT] POST /rooms 429: waiting ${String(ms)} ms before one retry`);
  await wait(ms);
}
