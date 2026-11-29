import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Harness } from './harness.js';

/** Drive the phone's real stick and wait for each visible TV cursor step. */
export async function browseLiftCrew(h: Harness, phone: Page, seat: number, target: number) {
  const picker = h.host.locator('[data-lift-crew-picker]:visible');
  const cursor = () => picker.evaluate((node, n) => {
    const cards = Array.from(node.querySelectorAll<HTMLElement>('[data-character-index]'));
    const focused = cards.find(card => Array.from(card.querySelectorAll('.ll-pick-focus b'))
      .some(pin => pin.textContent.split(' · ')[0] === 'P' + String(n)));
    const card = focused ?? cards.find(c => c.dataset.claimedSeat === String(n));
    return card ? Number(card.dataset.characterIndex) : null;
  }, seat);
  const stick = phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="browse"] .ka-stick');
  await stick.waitFor();
  const box = await stick.boundingBox();
  assert.ok(box);
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  const radius = Math.min(box.width / 2, box.height / 2, 55);
  const initial = await cursor();
  assert.ok(initial !== null);
  let current = initial;
  while (current !== target) {
    const dx = Math.sign(target % 4 - current % 4);
    const dy = dx ? 0 : Math.sign(Math.floor(target / 4) - Math.floor(current / 4));
    const next = current + dx + dy * 4;
    await phone.mouse.move(x,y);
    await phone.mouse.down();
    try {
      await phone.mouse.move(x + radius * dx,y + radius * dy);
      await h.until(async () => (await cursor()) === next, {timeoutMs: 5000, label: 'Crew stick moves TV cursor'});
    } finally { await phone.mouse.up(); }
    // Allow the released stick to reach a simulation step before the next same-direction nudge.
    await phone.waitForTimeout(100);
    current = next;
  }
}

export const confirmLiftCrew = (phone: Page) =>
  phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="take"] button').click();

export async function skipLiftTutorial(h: Harness, phones: Page[]) {
  const guide = h.host.locator('[data-lift-tutorial]:visible');
  await guide.waitFor();
  await Promise.all(phones.map(phone=>phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="tutorial-skip"] button').click()));
  await guide.waitFor({state:'hidden'});
}

export async function selectLiftCrew(h: Harness, phones: Page[], photograph = false, readTutorial = false) {
  const picker = h.host.locator('[data-lift-crew-picker]:visible');
  await picker.waitFor();
  await h.until(() => picker.locator('img').evaluateAll(images =>
    images.length === 8 && images.every(image => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0)),
  { label: 'All eight Blender portraits are displayed', timeoutMs: 15000 });
  if (photograph) {
    await h.shot('crew-on-tv');
    await h.shot('crew-on-phone', phones[0]);
  }
  await Promise.all(phones.map(async (phone, index) => {
    // Use a non-seat permutation so the rendered characters must come from the players' choices.
    await browseLiftCrew(h, phone, index + 1, (index + 3) % 8);
    await confirmLiftCrew(phone);
  }));
  await picker.waitFor({ state: 'hidden' });
  if (!readTutorial) await skipLiftTutorial(h, phones);
}
