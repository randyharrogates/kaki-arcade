import type { Page } from 'playwright';
/** TR-064 / CTRL-009: dismiss the optional motion prompt before controller input. */
export async function prepareController(phone: Page): Promise<void> {
  const prompt = phone.locator('.ka-motion-parts');
  if (await prompt.count() && await prompt.isVisible()) {
    await prompt.getByRole('button', { name: 'Not now', exact: true }).click();
    await prompt.waitFor({ state: 'hidden' });
  }
}
