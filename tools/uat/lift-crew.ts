import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Harness } from './harness.js';

const species = ['Otter', 'Hornbill', 'Pangolin', 'Community cat', 'Macaque', 'Wild boar', 'Myna', 'Water monitor'];

export async function selectLiftCrew(h: Harness, phones: Page[], photograph = false) {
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
    const name = species[(index + 3) % species.length];
    assert.ok(name);
    await phone.getByRole('button', { name: new RegExp(name, 'i') }).click();
  }));
  await picker.waitFor({ state: 'hidden' });
}
