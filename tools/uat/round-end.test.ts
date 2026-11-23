import { expect, it, vi } from 'vitest';
import type { Page } from 'playwright';
import { waitForRoundEnd } from './round-end';
import { assertClockRunning, resumeClock } from './helpers';
vi.mock('./helpers', () => ({
  resumeClock: vi.fn(() => Promise.resolve()), assertClockRunning: vi.fn(() => Promise.resolve()),
  until: async (_host: Page, predicate: () => Promise<boolean>) => { for (let i = 0; i < 3; i++) if (await predicate()) return; throw new Error('No Results'); },
}));
function fixture(visible = false) {
  const isVisible = vi.fn(() => Promise.resolve(visible));
  const getByRole = vi.fn(() => ({ isVisible }));
  return { host: { getByRole } as unknown as Page, getByRole, isVisible };
}
it('TR-005 resumes every device and requires actual TV Results after simulation progress', async () => {
  const { host, getByRole, isVisible } = fixture(); const phone = {} as Page;
  isVisible.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  const read = vi.fn().mockResolvedValueOnce({ tick: 1, timer: { remaining: 2 } }).mockResolvedValue({ tick: 2, timer: { remaining: 1 } });
  await waitForRoundEnd(host, [phone], read, 240000);
  expect(resumeClock).toHaveBeenCalledWith(host); expect(resumeClock).toHaveBeenCalledWith(phone);
  expect(assertClockRunning).toHaveBeenCalledWith(host, 'Round completion');
  expect(getByRole).toHaveBeenCalledWith('main', { name: 'Results', exact: true });
  expect(read).toHaveBeenCalledTimes(2);
});
it('TR-055 fails stalled simulation with phase, tick and remaining time instead of hanging', async () => {
  const { host } = fixture();
  const now = vi.spyOn(performance, 'now').mockReturnValueOnce(0).mockReturnValue(15001);
  try {
    await expect(waitForRoundEnd(host, [], () => Promise.resolve({ phase: 'play', tick: 42, timer: { remaining: 700 } }), 240000)).rejects.toThrow(/stalled for 15 s: phase=play, tick=42, remaining=700/);
  } finally { now.mockRestore(); }
});
it('TR-005 does not accept a running kitchen as a completed round', async () => {
  const { host } = fixture(); let tick = 0;
  await expect(waitForRoundEnd(host, [], () => Promise.resolve({ tick: ++tick, timer: { remaining: 700 } }), 240000)).rejects.toThrow('No Results');
});
