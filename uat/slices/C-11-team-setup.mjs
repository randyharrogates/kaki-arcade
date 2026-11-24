import { prepareLobbyUtility } from '../../tools/uat/controller';
const geometryModule = `/@fs${new URL('../../tools/uat/hit-box.ts', import.meta.url).pathname}`;
import { phoneTeamNotice } from '../../apps/web/src/menu-controller';
import { resizeViewport } from '../../tools/uat/viewport';
import { stick } from './T-17-one-level.mjs';
import { tvAction, pickGame, settingRow, moveMarker, teamMatchStarted } from '../../tools/uat/tv-select';
// PLAT-025, D-143, D-349. Run with --phones 4: optional Teams needs at most four players.
import assert from 'node:assert/strict';
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function teamSetup(h) {
  if (h.maxPhones !== 4) throw new Error('C-11 requires --phones 4 (D-349 optional Teams)');
  await h.createRoom();
  /** @type {import('playwright').Page[]} */
  const phones = [];
  /** @param {string} name @param {boolean} [setup] */
  async function join(name, setup = false) {
    const page = await h.newPhone();
    await h.openJoin(page, name); await page.getByRole('button', { name: 'Join', exact: true }).click();
    if (setup) { await h.host.locator('.team-screen').waitFor(); await h.host.locator('.team-player').filter({ hasText: name }).waitFor(); }
    else await h.waitSeated(page, name);
    phones.push(page); return page;
  }
  for (let i = 1; i <= h.maxPhones; i++) await join(i === 1 ? 'Cloud Noodle' : i === h.maxPhones ? 'WWWWWWWWWWWW' : `Player ${String(i)}`);
  const leader = phones[0]; if (!leader) throw new Error('Missing leader');
  /** @param {string} name */
  const click = async (name) => tvAction(h, leader, name);
  await h.step('Optional teams default off; balanced automatic split', async () => {
    await pickGame(h, leader, 'rabakz');
    // D-355: Teams toggle/state are on the TV; retain the phone remote stills.
    assert.match(await settingRow(h, 'Teams').innerText(), /Off/);
    await h.shot('teams-off-toggle', leader);
    await click('Teams');
    assert.match(await settingRow(h, 'Teams').innerText(), /On/);
    await h.shot('teams-on-toggle', leader); await click('Start');
    await h.host.getByRole('main', { name: 'Team setup', exact: true }).waitFor();
    assert.equal(await h.host.locator('.team-player[data-team="0"]').count(), h.maxPhones / 2);
    assert.equal(await h.host.locator('.team-player[data-team="1"]').count(), h.maxPhones / 2);
    // D-355: each player's chosen side is the TV marker, not a phone list button.
    for (let i = 0; i < phones.length; i++) assert.equal(await h.host.locator(`.team-player[data-seat="${String(i + 1)}"]`).getAttribute('data-team'), String(i % 2));
    const chips = await h.host.locator('.team-player-name').evaluateAll(names => names.map(name => {
      const range = document.createRange(); range.selectNodeContents(name);
      const boxes = Array.from(range.getClientRects());
      return { lines: new Set(boxes.map(box => box.top)).size, fits: name.scrollWidth <= name.clientWidth + 1 };
    }));
    assert.equal(chips.length, h.maxPhones);
    assert.ok(chips.every(chip => chip.lines === 1 && chip.fits), 'TV names must fit on one line');
    await h.shot('automatic-split'); await h.shot('maximum-length-name-tv');
  });
  const watcher = phones[1]; if (!watcher) throw new Error('Missing watcher');
  /** Real own-marker stick input, acknowledged by the TV; refusals are also authoritative. @param {import('playwright').Page} phone @param {number} seat @param {number} team @param {boolean} [refused] */
  async function ownMove(phone, seat, team, refused = false) {
    const done = async () => refused
      ? await h.host.getByRole('status').filter({ hasText: /can't leave Red: it needs at least one player/ }).count() === 1
      : await h.host.locator(`.team-player[data-seat="${String(seat)}"]`).getAttribute('data-team') === String(team);
    let presses = 0;
    try {
    for (let i = 0; i < 5; i++) {
      if (await done()) return;
      presses++;
      await stick(phone, team ? 1 : -1, 0, 80);
      try { await h.until(done, { label: 'Own TV marker moves or is refused', timeoutMs: 1800 }); return; }
      catch (error) { if (!(error instanceof Error) || !error.message.includes('phase wait timed out')) throw error; }
    }
    assert.ok(await done());
    } finally { h.note(`Own seat ${String(seat)} to team ${String(team)}${refused ? " refusal" : ""} presses`, presses); }
  }
  await h.step('Switch and refusal, then leader move', async () => {
    const strip = h.frameStrip('switch-arc', h.host, { frames: 6, everyMs: 100 });
    await ownMove(leader, 1, 1); await strip;
    await moveMarker(h, leader, 2, 0);
    assert.equal(await h.host.locator('.team-player').count(), h.maxPhones, 'No leave before switch and leader move');
    await watcher.locator('.phone-menu-status').filter({ hasText: 'Cloud Noodle moved you to Red.' }).waitFor();
    // D-355: moves and notices are on the TV; phones retain each player's remote.
    await h.shot('moved-player-phone', watcher); await h.shot('leader-grid-after-move', leader);
    await h.shot('leader-move');
    await h.host.emulateMedia({ reducedMotion: 'reduce' });
    await ownMove(leader, 1, 0);
    assert.equal(await h.host.locator('.team-player').evaluateAll(chips => chips.flatMap(chip => chip.getAnimations()).length), 0);
    await h.shot('reduced-motion-switch');
    await h.host.emulateMedia({ reducedMotion: 'no-preference' });
    await ownMove(leader, 1, 1);
    for (let i = 2; i < phones.length; i += 2) {
      const phone = phones[i]; assert.ok(phone); await ownMove(phone, i + 1, 1);
    }
    await ownMove(watcher, 2, 1, true);
    assert.equal(await h.host.locator('.team-player[data-seat="2"]').getAttribute('data-team'), '0');
    const refusal = "Player 2 can't leave Red: it needs at least one player.";
    // D-397: the TV retains the full refusal; phones show the source's short copy.
    await watcher.locator('.phone-menu-status').filter({ hasText: phoneTeamNotice(refusal) }).waitFor();
    assert.equal(await watcher.locator('.phone-menu-status').innerText(), phoneTeamNotice(refusal));
    await h.host.getByRole('status').filter({ hasText: refusal }).waitFor();
    await h.shot('refusal-tapping-phone', watcher); await h.shot('refusal-other-phone', leader); await h.shot('refusal-tv');
  });
  await h.step('Both phone sizes, including the leader move list', async () => {
    for (const page of [leader, watcher]) for (const size of [{ width: 667, height: 375 }, { width: 844, height: 390 }]) {
      await resizeViewport(page, size);
      await h.shot(`teams-${String(size.width)}-${page === leader ? 'leader' : 'player'}`, page);
      // D-355 replaces the two 144px phone team choices with stick/face controls.
      // Preserve touch floors and clipping checks for every replacement target.
      const targets = await page.locator('.ka-layout-engine:not(.ka-layout-ghost) button').evaluateAll(async (buttons, geometryPath) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite variable source URL; the imported module contract is checked below.
    const geometryHelpers = /** @type {typeof import('../../tools/uat/hit-box')} */ (await import(geometryPath)); return buttons.map(b => {
        const r = geometryHelpers.hitBox(b);
        return { width: r.width, height: r.height, inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight };
      }); }, geometryModule);
      assert.ok(targets.length >= 2);
      assert.ok(targets.every(r => r.width >= 55 && r.height >= 55 && r.inside));
      if (page === leader) {
        // D-355: the move roster lives on TV. Keep name, size, clipping and legal-split assertions there.
        const roster = h.host.locator('.team-player');
        assert.equal(await roster.count(), h.maxPhones);
        assert.equal(await h.host.locator('.team-player[data-team="1"]').count(), h.maxPhones - 1, 'Prove the most uneven legal split');
        const fitted = await roster.locator('.team-player-name').evaluateAll(nodes => nodes.map(node => ({ text: node.textContent, name: node.getAttribute('title'), size: parseFloat(getComputedStyle(node).fontSize), fits: node.scrollWidth <= node.clientWidth + 1 })));
        assert.ok(fitted.every(label => label.size >= 34 && label.fits));
        assert.ok(fitted.every(label => label.name === 'WWWWWWWWWWWW' || label.text === label.name), 'Ordinary names remain untruncated');
        const clipped = await roster.evaluateAll(nodes => nodes.flatMap(node => {
          const r = node.getBoundingClientRect(); const el = /** @type {HTMLElement} */ (node);
          if (el.offsetWidth < 55 || el.offsetHeight < 55 || r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) return [node.textContent];
          for (let parent = node.parentElement; parent; parent = parent.parentElement) {
            const style = getComputedStyle(parent); if (style.overflowX === 'visible' && style.overflowY === 'visible') continue;
            const box = parent.getBoundingClientRect(); const left = box.left + parent.clientLeft, top = box.top + parent.clientTop;
            if (r.left < left || r.top < top || r.right > left + parent.clientWidth || r.bottom > top + parent.clientHeight) return [node.textContent];
          }
          return [];
        }));
        assert.deepEqual(clipped, [], 'Every TV move target fits every clipping ancestor');
        await h.shot(`move-players-${String(size.width)}`, h.host);
        if (h.maxPhones === 4) await h.shot(`move-players-3-1-${String(size.width)}`, h.host);
        if (h.maxPhones === 4 && size.width === 667) {
          await moveMarker(h, leader, 2, 1, true);
          assert.equal(await h.host.locator('.team-player[data-seat="2"]').getAttribute('data-team'), '0');
          await h.shot('move-players-refusal-667', h.host);
          // D-355: the TV refusal clears on a valid marker move, rather than a deleted phone heading timer.
          await moveMarker(h, leader, 1, 0); await moveMarker(h, leader, 1, 1);
          assert.equal((await h.host.locator('.team-screen footer').innerText()).includes('needs at least one player'), false);
          await h.shot('move-players-refusal-cleared-667', h.host);
        }
        const moved = [];
        for (let i = 1; i < h.maxPhones / 2; i++) {
          const seat = Number(await h.host.locator('.team-player[data-team="1"]').first().getAttribute('data-seat'));
          await moveMarker(h, leader, seat, 0); moved.push(seat);
        }
        assert.equal(await h.host.locator('.team-player[data-team="0"]').count(), h.maxPhones / 2);
        await h.shot(`move-players-balanced-${String(size.width)}`, h.host);
        for (const seat of moved) await moveMarker(h, leader, seat, 1);
      }
    }
  });
  await h.step('Leave and join during setup', async () => {
    const last = phones.pop(); if (!last) throw new Error('Missing last phone');
    const before = await h.host.locator('.team-player').count();
    await prepareLobbyUtility(last); await last.getByRole('button', { name: 'Leave', exact: true }).click(); await last.close();
    // Wait for authoritative leave before admitting the replacement.
    await h.host.waitForFunction(count => document.querySelectorAll('.team-player').length < count, before);
    await h.shot('leave-during-setup');
    const redCount = await h.host.locator('.team-player[data-team="0"]').count();
    const blueCount = await h.host.locator('.team-player[data-team="1"]').count();
    const newcomer = await join('New Friend', true);
    // D-355: the newcomer sees their side on the TV.
    await h.host.locator(`.team-player[data-team="${redCount <= blueCount ? '0' : '1'}"]`).filter({ hasText: 'New Friend' }).waitFor();
    // D-451: this follower is in Teams, with its own marker stick and standard faces.
    const newcomerStick = newcomer.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="console-menu-stick"] .ka-stick');
    await newcomerStick.waitFor();
    assert.equal(await newcomerStick.getAttribute('aria-disabled'), null, 'Newcomer stick enabled');
    assert.equal(await newcomer.locator('.ka-layout-engine:not(.ka-layout-ghost) button.ka-layout-face').count(), 4);
    assert.equal(await h.host.locator('.team-player').count(), h.maxPhones);
    await h.shot('join-during-setup');
  });
  await h.step('Start Rabakz with teams', async () => {
    await click('Start'); await h.until(() => teamMatchStarted(h), { label: 'Team match started', timeoutMs: 15000 });
    await h.host.locator('[data-theme="rabakz"]').first().waitFor();
    for (const phone of phones) {
      for (let index = 0; index < 4; index++) await phone.locator('[data-part="answer"] .ka-layout-target').nth(index).waitFor();
      assert.equal(await phone.locator('[data-part="answer"] .ka-layout-target').count(), 4, 'Every phone needs all four answer buttons');
    }
    await h.shot('rabakz-team-game'); await h.shot('rabakz-team-controller', leader);
  });
}
