import type { Page } from 'playwright';
/** TR-064 / CTRL-009: dismiss the optional motion prompt before controller input. */
export async function prepareController(phone: Page): Promise<void> {
  const prompt = phone.locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-motion-parts');
  if (await prompt.count() && await prompt.isVisible()) {
    await prompt.getByRole('button', { name: 'Not now', exact: true }).click();
    await prompt.waitFor({ state: 'hidden' });
  }
}

/** CTRL-001: retained lobby utilities live in the header menu. */
export async function prepareLobbyUtility(phone: Page): Promise<void> {
  const menu = phone.locator('.phone-game-page[data-lobby-home="true"] .phone-menu-actions button[aria-expanded="false"]');
  if (await menu.count() && await menu.isVisible()) await menu.click();
}
