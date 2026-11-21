import { tvAction } from '../../tools/uat/tv-select.js';
import { joinKeyboard } from '../../tools/uat/keyboard.js';
import { resizeViewport } from '../../tools/uat/viewport.js';
import assert from 'node:assert/strict';
/** RZ-033 / D-168: TV keyboard pause levels with one phone for Rabakz (D-230/D-282). Integrator: --phones 1. */
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function pauseLevels(h) {
  assert.equal(h.maxPhones, 1, 'Run R-07 with --phones 1');
  await h.createRoom();
  await joinKeyboard(h.host);
  await h.host.keyboard.press('Enter');
  await h.host.getByRole('main', { name: 'Game picker' }).waitFor();
  // RZ-033: select Rabakz explicitly rather than expanding the first tile.
  for (let i = 0; i < 3 && !await h.host.locator('[data-game="rabakz"][data-focused="true"]').count(); i++) {
    const before = await h.host.locator('.game-tile[data-focused="true"]').getAttribute('data-game');
    await h.host.keyboard.press('ArrowRight');
    await h.until(async () => await h.host.locator('.game-tile[data-focused="true"]').getAttribute('data-game') !== before, { label: 'Keyboard focuses Rabakz', timeoutMs: 15000 });
  }
  assert.equal(await h.host.locator('[data-game="rabakz"][data-focused="true"]').count(), 1);
  await h.host.keyboard.press('Enter');
  await h.host.waitForTimeout(600);
  const start = h.host.locator('.setup-mirror-row').filter({ has: h.host.getByText('○ Start', { exact: true }) });
  await start.waitFor();
  for (let move = 0; move < 8 && await start.getAttribute('data-focused') !== 'true'; move++) {
    const before = await h.host.locator('.setup-mirror-row[data-focused="true"]').textContent();
    await h.host.keyboard.press('ArrowDown');
    await h.host.waitForFunction(before => document.querySelector('.setup-mirror-row[data-focused="true"]')?.textContent !== before, before);
  }
  assert.equal(await start.getAttribute('data-focused'), 'true');
  await h.host.keyboard.press('Enter');
  // D-282: a keyboard seat watches Rabakz, so Start must refuse before a phone joins.
  await h.host.getByRole('heading', { name: 'Waiting for a phone', exact: true }).waitFor();
  const refusal = 'Rabakz needs a phone. Go back and scan the code in the lobby to join.';
  await h.host.locator('.setup-mirror-problem [role="status"]').filter({ hasText: refusal }).waitFor();
  assert.equal(await h.host.getByRole('main', { name: 'Game picker' }).count(), 1);
  assert.equal(await h.host.locator('.rz-question').count(), 0, 'Keyboard-only Start must be refused');
  await h.host.locator('.picker-player-text').filter({ hasText: 'Player 1' }).getByText('Watching', { exact: true }).waitFor();
  await h.shot('keyboard-only-start-refused');
  // Joining in setup makes the phone leader. It only confirms Start; all pause input stays on TV.
  const phone = await h.newPhone();
  await h.openJoin(phone, 'Fern');
  await phone.getByRole('button', { name: 'Join', exact: true }).click();
  await h.host.getByRole('heading', { name: 'Fern starts with ○', exact: true }).waitFor();
  await phone.locator('[data-part="console-menu-choose"] button').waitFor();
  await tvAction(h, phone, 'Start');
  await h.host.locator('.rz-question').waitFor();
  await h.host.bringToFront();
  for (const { width, height } of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
    await resizeViewport(h.host, { width, height });
    await h.host.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await h.host.waitForFunction(() => Math.abs(Number(getComputedStyle(document.documentElement).getPropertyValue('--screen-scale')) - Math.min(innerWidth / 1920, innerHeight / 1080)) < 0.001);
    await h.host.keyboard.press('Escape');
    await h.host.waitForFunction(() => document.activeElement?.textContent === 'Resume');
    await h.host.waitForTimeout(300);
    await h.shot(`pause-${String(height)}-before`);
    await h.host.keyboard.press('ArrowDown');
    const effects = h.host.getByRole('slider', { name: 'Effects' });
    const before = Number(await effects.getAttribute('aria-valuenow'));
    await h.host.keyboard.press('ArrowLeft');
    assert.equal(Number(await effects.getAttribute('aria-valuenow')), Math.max(0, before - 10));
    await h.host.keyboard.press('ArrowDown');
    const music = h.host.getByRole('slider', { name: 'Music' });
    const musicBefore = Number(await music.getAttribute('aria-valuenow'));
    await h.host.keyboard.press('ArrowRight');
    assert.equal(Number(await music.getAttribute('aria-valuenow')), Math.min(100, musicBefore + 10));
    await h.host.waitForTimeout(300);
    await h.shot(`pause-${String(height)}-after`);
    await h.host.keyboard.press('Escape');
    await h.host.locator('.host-pause').waitFor({ state: 'detached' });
  }
}
