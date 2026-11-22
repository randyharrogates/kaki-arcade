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

/** PLAT-020 / CTRL-009: settings rows are optional when no team choice exists.
 * Never navigate an invisible team choice; visible settings require focusing ○ Start. */
export async function focusKeyboardStart(host: Page): Promise<void> {
  const expanded = host.locator('.game-tile[data-expanded="true"]');
  await expanded.waitFor();
  await host.getByText('Loading settings…', { exact: true }).waitFor({ state: 'hidden' });
  const rows = expanded.locator('.setup-mirror-row');
  if (await rows.count() === 0) {
    if ((await host.locator('.host-hints').innerText()).includes('T: teams')) {
      throw new Error('App fault: team setup has no visible Start row (apps/web/src/picker-route.tsx hasSettings gate; host.ts selectionKey intercepts Enter)');
    }
    return;
  }
  const start = rows.filter({ has: host.getByText('○ Start', { exact: true }) });
  await start.waitFor();
  for (let move = 0; move < 16 && await start.getAttribute('data-focused') !== 'true'; move++) {
    const focused = expanded.locator('.setup-mirror-row[data-focused="true"]');
    const before = await focused.textContent();
    await host.keyboard.press('ArrowDown');
    await host.waitForFunction(before => document.querySelector('.game-tile[data-expanded="true"] .setup-mirror-row[data-focused="true"]')?.textContent !== before, before);
  }
  if (await start.getAttribute('data-focused') !== 'true') throw new Error('Keyboard could not focus TV Start');
}
