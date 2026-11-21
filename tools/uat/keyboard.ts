import type { Page } from 'playwright';
/** CTRL-009: focus the host, allow passive lobby effects to mount, then join once.
 * Sound unlock observes the same event without cancelling it. Never hide a lost J with retries. */
export async function joinKeyboard(host: Page): Promise<void> {
  await host.locator('.player-count').waitFor();
  await host.bringToFront();
  await host.evaluate(async () => {
    window.focus();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => { resolve(); })));
  });
  await host.keyboard.press('KeyJ');
  await host.locator('.player-count').filter({ hasText: '1 of 8 players' }).waitFor();
}
