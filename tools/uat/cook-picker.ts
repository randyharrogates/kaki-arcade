import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { prepareController } from './controller';

/** TR-064 / D-355: ready visible cook picks, or accept an already-started round.
 * A completed pick is not evidence that solo intentionally bypasses character choice. */
export async function readyPhones(phones: readonly Page[]): Promise<void> {
  for(const phone of phones) {
    const circle=phone.locator('[data-selection-remote="true"] .ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button');
    // TR-064: selection can finish before this waiter mounts (including solo).
    await circle.or(phone.getByRole('button',{name:'Skip tutorial',exact:true})).or(phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="cross"] button')).first().waitFor({timeout:30000});
    await prepareController(phone);
    if (!await circle.isVisible()) continue;
    const acknowledged = () => phone.evaluate(() => document.querySelector('.ka-controller-heading')?.textContent === 'Ready · Cross to release' || !document.querySelector('[data-selection-remote="true"] [data-part="circle"] button'));
    for (let attempt=0; attempt<5 && !await acknowledged(); attempt++) {
      await circle.click();
      await phone.waitForFunction(()=>document.querySelector('.ka-controller-heading')?.textContent==='Ready · Cross to release' || !document.querySelector('[data-selection-remote="true"] [data-part="circle"] button'), undefined, {timeout:2000}).catch(()=>undefined);
    }
    assert.ok(await acknowledged(), 'Circle must ready the seat or leave the selection remote');
  }
}
