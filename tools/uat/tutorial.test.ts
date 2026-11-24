/* eslint-disable @typescript-eslint/require-await -- Node-only doubles preserve Playwright async APIs. */
import { expect, it } from 'vitest';
import type { Page } from 'playwright';
import type { Harness } from './harness';
import { skipTutorial } from './tutorial';

function fixture(dropped = 0, alreadyExited = false) {
  let exited = alreadyExited, header = !alreadyExited, pendingExit = false, presses = 0, clockSteps = 0;
  const phone = { getByRole: () => ({
    count: async () => header ? 1 : 0,
    isVisible: async () => header,
    click: async () => {
      if (!header) throw new Error('clicked absent header');
      presses++;
      if (presses > dropped) { header = false; pendingExit = true; }
    },
  }) } as unknown as Page;
  const h = {
    host: { locator: () => ({ count: async () => exited ? 1 : 0 }) },
    settleAnimations: async () => undefined,
    until: async (predicate: () => Promise<boolean>) => {
      if (await predicate()) return true;
      clockSteps++;
      if (pendingExit) exited = true; // TV exit animation needs a clock step after header removal.
      if (await predicate()) return true;
      throw new Error('phase wait timed out');
    },
  } as unknown as Harness;
  return { h, phone, presses: () => presses, clockSteps: () => clockSteps };
}
it('TR-055 waits through the outgoing TV animation without clicking the absent header', async () => {
  const f = fixture(); await skipTutorial(f.h, f.phone);
  expect(f.presses()).toBe(1); expect(f.clockSteps()).toBe(1);
});
it('TR-055 retries a dropped skip only after waiting for TV acknowledgement', async () => {
  const f = fixture(1); await skipTutorial(f.h, f.phone);
  expect(f.presses()).toBe(2); expect(f.clockSteps()).toBe(2);
});
it('TR-055 fails after five unacknowledged presses', async () => {
  const f = fixture(5);
  await expect(skipTutorial(f.h, f.phone)).rejects.toThrow('Leader skip must exit');
  expect(f.presses()).toBe(5);
});
it('TR-055 leaves an already completed tutorial alone', async () => {
  const f = fixture(0, true); await skipTutorial(f.h, f.phone);
  expect(f.presses()).toBe(0);
});
