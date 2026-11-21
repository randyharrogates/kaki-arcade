import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { prepareController } from './controller';

/** TR-064 / D-355: ready visible cook picks, or accept an already-started round.
 * A completed pick is not evidence that solo intentionally bypasses character choice. */
export async function readyPhones(phones: readonly Page[], host: Page): Promise<void> {
  for(const [index, phone] of phones.entries()) {
    const circle=phone.locator('[data-selection-remote="true"] .ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button');
    // TR-064: selection can finish before this waiter mounts (including solo).
    await circle.or(phone.getByRole('button',{name:'Skip tutorial',exact:true})).or(phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="cross"] button')).first().waitFor({timeout:30000});
    await prepareController(phone);
    if (!await circle.isVisible()) continue;
    // The TV owns readiness. A phone heading may still show Ready after Cross.
    const acknowledged = () => host.evaluate(seat => {
      const picker = document.querySelector('.tr-cook-picker');
      if (!(picker instanceof HTMLElement)) return false;
      if (picker.hidden) return true;
      const row = Array.from(picker.querySelectorAll('.tr-cook-person')).find(row =>
        row.querySelector('.tr-cook-seat')?.getAttribute('aria-label') === `Seat ${String(seat)}`);
      return row?.textContent.includes(' · ✓ Ready') === true;
    }, index + 1);
    for (let attempt=0; attempt<5 && !await acknowledged(); attempt++) {
      await circle.click();
      for (let poll=0; poll<20 && !await acknowledged(); poll++) await host.waitForTimeout(100);
    }
    assert.ok(await acknowledged(), 'Circle must ready the seat or leave the selection remote');
  }
  // The last ready starts the round and can mount a fresh prompt on every phone.
  for (const phone of phones) {
    await phone.locator('.ka-motion-parts:visible').or(phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="cross"] button')).first().waitFor({timeout:30000});
    await prepareController(phone);
  }
}
