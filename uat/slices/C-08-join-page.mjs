import { prepareLobbyUtility } from '../../tools/uat/controller.js';
// NFR-TEST; PLAT-002, PLAT-003, PLAT-004, PLAT-005, PLAT-007, PLAT-009, PERF-021.
import assert from 'node:assert/strict';
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function join(h) {
  if (h.maxPhones < 8) throw new Error('C-08 requires --phones 8');
  await h.createRoom();
  const names = ['Mango', 'Pebble', 'Fern', 'Comet', 'Noodle', 'Waffle', 'Puddle', 'Player 8'];
  for (const name of names) {
    /** @type {import('playwright').Page} */ let page;
    /** @type {number} */ let ms;
    if (name === 'Player 8') {
      ({ page, ms } = await h.step('Join Player 8 (blocked name)', async () => {
      const page = await h.newPhone();
      // Rejected fixture from packages/platform/src/room/names.test.ts.
      await h.openJoin(page, 'shit');
      const started = performance.now();
      await page.getByRole('button', { name: 'Join', exact: true }).click();
      await h.waitSeated(page, name); const ms = performance.now() - started; h.joins.push({ name, ms });
      await h.check('PLAT-005 replacement name and notice', async () => {
        await page.getByText('Your name was changed', { exact: true }).waitFor();
        assert.ok((await h.phoneText(page)).includes('The room has given you a neutral name.'), 'PLAT-005 replacement explanation is shown');
        assert.ok((await h.phoneText(page)).includes(name), 'PLAT-005 phone shows replacement');
        assert.equal(await h.hostSeat(name).count(), 1, 'PLAT-005 TV shows replacement');
        assert.ok(!(await h.hostSeatContent().allTextContents()).join(' ').toLowerCase().includes('shit'), 'PLAT-005 blocked name absent from TV');
        assert.ok(!(await h.phoneText(page)).toLowerCase().includes('shit'), 'PLAT-005 blocked name absent from phone');
        await h.shot('blocked-name-replacement-tv');
        await h.shot('blocked-name-replacement-phone', page);
      });
      return { page, ms };
      }));
    } else ({ page, ms } = await h.joinPhone(name));
    assert.ok(ms <= 5000, `${name} Join-to-seat took ${String(ms)} ms (PERF-021 proxy; QR-to-seat still needs real-device check)`);
    await h.shot(`seated-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, page);
    if (h.phones.length === 1) await h.shot('one-player');
  }
  await h.shot('eight-players');
  await h.step('Ninth phone sees room full', async () => {
    const ninth = await h.newPhone('portrait'); await h.openJoin(ninth, 'Ninth');
    await ninth.getByRole('button', { name: /^Join$/ }).click();
    await ninth.getByRole('heading', { name: /room is full/i }).waitFor(); await h.shot('room-full', ninth);
  });
  const first = h.phones[0]; assert.ok(first);
  await h.step('Phone reload keeps its seat', async () => {
    const seatNames = await h.hostSeatContent().allTextContents();
    const seatBefore = seatNames.findIndex(text => text.replace(/\s/g, '').includes('Mango'));
    await h.reloadPhone(first); await h.waitSeated(first, 'Mango');
    assert.equal(await h.hostSeat('Mango').count(), 1);
    const restored = await h.hostSeatContent().allTextContents();
    assert.equal(restored.findIndex(text => text.replace(/\s/g, '').includes('Mango')), seatBefore);
    await h.shot('phone-reloaded', first);
  });
  await h.step('Closed host disconnects phones; reopened host restores all eight', async () => {
    await h.closeHost();
    for (const phone of h.phones.slice(0, 8)) await phone.locator('header').getByRole('status', { name: 'Disconnected', exact: true }).waitFor({ timeout: 30000 });
    await h.shot('host-disconnected', first); await h.reopenHost();
    for (const [index, name] of names.entries()) {
      const phone = h.phones[index]; assert.ok(phone);
      await phone.locator('header').getByRole('status', { name: 'Connected', exact: true }).waitFor({ timeout: 30000 });
      await h.waitSeated(phone, name);
    }
    await h.shot('all-eight-returned');
  });
  await h.step('Pairing alone stopped for 25 seconds; rename still reaches host', async () => {
    // D-437; X-14 round 108 R-04: stopping signalling deliberately refuses
    // both reconnect WebSockets and browser.ts upgradeStatus HTTP probes.
    // Scope to the observed reopened host, this room and this step only.
    const hostPage = h.pageLabel(h.host);
    const signalUrl = `${h.signalOrigin}/rooms/${h.code}/host`;
    const socketUrl = signalUrl.replace(/^http/, 'ws');
    h.expectError(`WebSocket connection to '${socketUrl}' failed: Error in connection establishment: net::ERR_CONNECTION_REFUSED`, hostPage, socketUrl);
    h.expectError('Failed to load resource: net::ERR_CONNECTION_REFUSED', hostPage, signalUrl);
    h.expectError('net::ERR_CONNECTION_REFUSED', hostPage, signalUrl);
    await h.hostSeatContent().getByText(/^(Good|Weak|Relayed)$/).first().waitFor();
    await h.network.stopSignal(); await first.waitForTimeout(25000);
    for (const phone of h.phones.slice(0, 8)) await phone.locator('header').getByRole('status', { name: 'Connected', exact: true }).waitFor();
    // Tolerate inline rename and the upcoming dedicated screen.
    await prepareLobbyUtility(first);
    await first.getByRole('button', { name: /^(Change name|Rename)$/i }).click();
    const cancel = first.getByRole('button', { name: /^Cancel$/ });
    if (await cancel.count()) assert.equal(await cancel.isVisible(), true);
    await first.getByLabel('Your name').fill('Mango Two');
    await first.getByRole('button', { name: /^(Save name|Save|Confirm)$/i }).click();
    await h.hostSeat('Mango Two').waitFor();
    for (const name of ['Mango Two', ...names.slice(1)]) {
      const seat = h.hostSeat(name);
      await seat.getByText(/^(Connected|Good|Weak|Relayed)$/).waitFor();
    }
    await h.shot('rename-during-pairing-outage'); await h.shot('phone-during-pairing-outage', first);
    await h.network.startSignal();
    // Seat links alone cannot prove signalling recovered: they survive the outage.
    // Ready requires the Lobby chip (excludes reconnecting) AND Scan to join.
    // Allow the 30 s retry-delay cap + 15 s HOST_REOPEN_TIMEOUT_MS probe + 5 s margin.
    const lobbyChip = h.host.locator('header').getByRole('status').filter({ hasText: /^Lobby$/ });
    const joinHeading = h.host.getByRole('heading', { name: 'Scan to join', exact: true });
    await lobbyChip.waitFor({ timeout: 50000 });
    await joinHeading.waitFor({ timeout: 50000 });
    assert.equal(await lobbyChip.or(joinHeading).evaluateAll(elements => elements.length === 2 && elements.every(element =>
      element.checkVisibility() && !element.closest('[aria-hidden="true"], [inert], [hidden]'))), true,
    'Lobby chip and Scan to join heading must be visible together');
    assert.equal(await h.host.getByRole('heading', { name: 'This room has expired', exact: true }).count(), 0);
    for (const [index, name] of ['Mango Two', ...names.slice(1)].entries()) {
      const phone = h.phones[index]; assert.ok(phone);
      await phone.locator('header').getByRole('status', { name: 'Connected', exact: true }).waitFor();
      await h.hostSeat(name).getByText(/^(Connected|Good|Weak|Relayed)$/).waitFor();
    }
    await h.shot('host-recovered-after-pairing-outage');
  // 25 s outage + 30 s seat/rename/shots + 30 s retry cap + 15 s HOST_REOPEN_TIMEOUT_MS + 20 s margin.
  }, 120000);
  await h.step('Reduced motion rename reaches final host state within one frame', async () => {
    await h.reducedMotion(true);
    // Start observing before the real rename arrives, then inspect its next painted frame.
    const settled = h.host.evaluate(() => new Promise(resolve => {
      const seats = document.querySelector('[aria-label="Player seats"]');
      if (!seats) throw new Error('Missing seats');
      const observer = new MutationObserver(() => {
        if (!seats.textContent.replace(/\s/g, '').includes('MangoThree')) return;
        observer.disconnect();
        requestAnimationFrame(() => { resolve(!seats.querySelector('.outgoing[aria-hidden="true"]') &&
          [...seats.querySelectorAll('.incoming')].every(e => {
            const mask = getComputedStyle(e).clipPath;
            return mask === 'none' || (mask.startsWith('inset(') && (mask.match(/-?\d*\.?\d+/g) ?? []).every(n => Number(n) === 0));
          })); });
      });
      observer.observe(seats, { childList: true, subtree: true, characterData: true });
    }));
    await prepareLobbyUtility(first);
    await first.getByRole('button', { name: /^(Change name|Rename)$/i }).click();
    await first.getByLabel('Your name').fill('Mango Three');
    await first.getByRole('button', { name: /^(Save name|Save|Confirm)$/i }).click();
    assert.equal(await settled, true, 'Real rename must settle by the next frame without outgoing copies');
    await h.hostSeat('Mango Three').waitFor();
    await h.shot('real-rename-reduced-motion-final-within-one-frame');
  });
}
