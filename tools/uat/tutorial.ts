import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Harness } from './harness';

/** TR-055 / CTRL-007: the outgoing TV tutorial can outlive its phone header.
 * Wait for the TV exit after each press before retrying a genuinely dropped tap.
 * until advances a paused TV clock; locator waits and page timers cannot do that.
 * Do not dismiss motion here: callers own the permission/refusal under test.
 */
export async function skipTutorial(h: Harness, phone: Page): Promise<void> {
  const exited = async () => await h.host.locator('.tr-tutorial[hidden]').count() === 1;
  const skip = phone.getByRole('button', { name: 'Skip tutorial', exact: true });
  const actionable = async () => await skip.count() === 1 && await skip.isVisible();
  await h.until(async () => await exited() || await actionable(), { label: 'Tutorial skip header or play', timeoutMs: 15000 });
  for (let attempt = 0; attempt < 5 && !await exited(); attempt++) {
    await h.settleAnimations(phone);
    if (await actionable()) await skip.click();
    try {
      await h.until(exited, { label: 'Tutorial skip acknowledged on TV', timeoutMs: 1800 });
      return;
    } catch (error) {
      if (!(error instanceof Error) || !error.message.includes('phase wait timed out')) throw error;
    }
  }
  assert.ok(await exited(), 'Leader skip must exit the TV tutorial after at most five presses');
}
