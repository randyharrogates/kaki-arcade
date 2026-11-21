import { expect, it, vi } from 'vitest';
import { roomRetryDelay, waitForRoomRetry } from './room-retry';

it.each([['60', 60000], ['invalid', 60000], ['2', 2000], [undefined, 60000], ['0', 60000], ['-1', 60000]])('PLAT-001 respects Retry-After %s', (header, ms) => {
  expect(roomRetryDelay(header)).toBe(ms);
});
it('PLAT-001 logs and waits the admission window before allowing another navigation', async () => {
  let finish: (() => void) | undefined;
  const wait = vi.fn(() => new Promise<void>(resolve => { finish = resolve; }));
  const log = vi.fn(); let ready = false;
  const pending = waitForRoomRetry('60', wait, log).then(() => { ready = true; });
  expect(log).toHaveBeenCalledWith(expect.stringContaining('POST /rooms 429'));
  expect(wait).toHaveBeenCalledWith(60000); expect(ready).toBe(false);
  finish?.(); await pending; expect(ready).toBe(true);
});
