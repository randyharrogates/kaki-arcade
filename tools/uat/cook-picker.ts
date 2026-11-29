import assert from 'node:assert/strict';
import type { View } from '../../games/tabao-rush/host/model';
import type { Page } from 'playwright';
import { prepareController } from './controller';
import { selectionHarnesses } from './tv-select';

/** TR-064 / D-355: ready each cook pick and report unexpected readiness.
 * A completed pick is not evidence that solo intentionally bypasses character choice. */
export async function readyPhones(phones: readonly Page[], host: Page): Promise<void> {
  const h = selectionHarnesses.get(host);
  assert.ok(h, 'Cook readiness requires the TV selection harness for counts and soft failures');
  for(const [index, phone] of phones.entries()) {
    await h.step(`Ready seat ${String(index + 1)} with own Circle`, async () => {
    const circle=phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button');
    let presses = 0;
    try {
    // TR-064: selection can finish before this waiter mounts (including solo).
    await circle.or(phone.getByRole('button',{name:'Skip tutorial',exact:true})).or(phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="cross"] button')).first().waitFor({timeout:30000});
    await prepareController(phone);
    // The TV owns readiness. A phone heading may still show Ready after Cross.
    const acknowledged = () => host.evaluate(seat => {
      const picker = document.querySelector('.tr-cook-picker');
      if (!(picker instanceof HTMLElement)) {
        const stage = document.querySelector('.full-kitchen');
        const view = stage && Reflect.get(stage, 'currentView') as View | undefined;
        const player = view?.players.find(p => p.seat === seat);
        return !!player && !!view?.picks?.some(p => p.player === player.id && p.ready);
      }

      const row = Array.from(picker.querySelectorAll('.tr-cook-person')).find(row =>
        row.querySelector('.tr-cook-seat')?.getAttribute('aria-label') === `Seat ${String(seat)}`);
      return row?.textContent.includes(' · ✓ Ready') === true;
    }, index + 1);
    if (!await circle.isVisible()) {
      await h.check(`Seat ${String(index + 1)} shown ready on TV without Circle`, async () => {
        assert.ok(await acknowledged(), `Seat ${String(index + 1)} must be shown ready on TV when Circle never mounts`);
      });
      await h.check(`seat ${String(index + 1)} readied without its own Circle`, () => {
        assert.fail(`seat ${String(index + 1)} readied without its own Circle`);
      });
      return;
    }
    for (let attempt=0; attempt<5 && !await acknowledged(); attempt++) {
      presses++;
      await circle.click();
      for (let poll=0; poll<20 && !await acknowledged(); poll++) await host.waitForTimeout(100);
    }
    assert.ok(await acknowledged(), 'Circle must ready the seat or leave the selection remote');
    } finally { h.note(`seat ${String(index + 1)} Circle presses`, presses); }
    });
  }
  // The last ready starts the round and can mount a fresh prompt on every phone.
  for (const phone of phones) {
    await phone.locator('.ka-motion-parts:visible').or(phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="cross"] button')).first().waitFor({timeout:30000});
    await prepareController(phone);
  }
}

/** TR-055 / D-311 / D-395: non-tutorial slices use the leader's real skip action.
 * Readiness must finish first; the tutorial precedes the chosen level, not a separate level. */
export async function enterLevelPlay(phones: readonly Page[], host: Page): Promise<void> {
  const leader = phones[0];
  assert.ok(leader, 'A leader is required to skip the first-run tutorial');
  // These shipped phase layers also exist in production (the __trView seam does not).
  await host.locator('.tr-cook-picker[hidden],.full-kitchen').first().waitFor({ state: 'attached' });
  const tutorialLayer = host.locator('.tr-tutorial:not([hidden]),.full-kitchen:not([data-full-stage])');
  const tutorial = await tutorialLayer.isVisible();
  if (tutorial) {
    const skip = leader.getByRole('button', { name: 'Skip tutorial', exact: true });
    await skip.waitFor();
    await skip.click();
  }
  await host.locator('.tr-tutorial[hidden],[data-full-stage]').first().waitFor({ state: 'attached' });
  for (const phone of phones) {
    await phone.locator('.ka-motion-parts:visible').or(phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="cross"] button')).first().waitFor();
    await prepareController(phone);
    await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="cross"] button').waitFor();
  }
}

/** TR-055/064, CTRL-009: local cook uses E for Circle and K for Skip tutorial.
 * Enter aliases Circle only in the level selector; in the cook picker it is Cross.
 * Observe the TV's incoming phase before Escape can mean pause rather than Cross. */
export async function readyKeyboardCook(host: Page): Promise<void> {
  await host.locator('.tr-cook-picker:not([hidden])').waitFor();
  await host.keyboard.press('KeyE');
  await host.locator('.tr-cook-picker[hidden]').waitFor({ state: 'attached' });
  const tutorial = host.locator('.tr-tutorial');
  if (await tutorial.isVisible()) {
    await host.keyboard.press('KeyK');
  }
  await host.locator('.tr-tutorial[hidden]').waitFor({ state: 'attached' });
}
