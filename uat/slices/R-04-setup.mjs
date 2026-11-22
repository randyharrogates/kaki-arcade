const geometryModule = `/@fs${new URL('../../tools/uat/hit-box.ts', import.meta.url).pathname}`;
import { resizeViewport } from '../../tools/uat/viewport';
import { tvAction, changeSetting, focusSetting, settingRow, setCategories, remotePress, visible, canContinue } from '../../tools/uat/tv-select';
// RZ-001, RZ-010, RZ-011, RZ-012, PLAT-006, PLAT-025.
import assert from 'node:assert/strict';
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function setup(h) {
  assert.ok([1, 2, 8].includes(h.maxPhones));
  await h.createRoom();
  /** @type {import('playwright').Page[]} */
  const phones = [];
  for (let i = 0; i < h.maxPhones; i++) {
    const page = await h.newPhone(); await h.openJoin(page, `Player ${String(i + 1)}`);
    await page.getByRole('button', { name: 'Join', exact: true }).click(); await h.waitSeated(page, `Player ${String(i + 1)}`); phones.push(page);
  }
  const first = phones[0]; assert.ok(first); const leader = first;
  /** @param {string} name */
  const click = async name => { if (/^\d+$/.test(name)) await changeSetting(h, leader, 'Questions', Number(name)); else await tvAction(h, leader, name); };
  /** @param {import('playwright').Page} page @param {number} width */
  // The phone page follows the viewport through a listener, so let two frames pass before measuring.
  const size = async (page, width) => { await resizeViewport(page, { width, height: width === 667 ? 375 : 390 }); await page.evaluate(() => new Promise(resolve => { requestAnimationFrame(() => { requestAnimationFrame(() => { resolve(undefined); }); }); })); };
  /** @param {string} name @param {import('playwright').Page} page */
  async function shot(name, page) {
    assert.equal(await h.settleAnimations(page), false, "Static layer must settle");
    // A viewport resize reaches the page's resize listener only at the next frame; measure after it.
    await page.evaluate(() => new Promise(resolve => { requestAnimationFrame(() => { requestAnimationFrame(() => { resolve(undefined); }); }); }));
    const tv = page === h.host;
    if (tv) await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--screen-scale') === String(Math.min(innerWidth / 1920, innerHeight / 1080)));
    const overflow = await page.locator(tv ? '.game-setup-mirror' : '.phone-game-page, .ka-layout-engine:not(.ka-layout-ghost)').evaluateAll(nodes => nodes.flatMap(el => {
      const r = el.getBoundingClientRect();
      const ok = r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1;
      return ok ? [] : [`${el.getAttribute("class") ?? el.tagName} box ${String(Math.round(r.left))},${String(Math.round(r.top))}–${String(Math.round(r.right))},${String(Math.round(r.bottom))} in ${String(innerWidth)}×${String(innerHeight)}, scroll ${String(el.scrollWidth)}×${String(el.scrollHeight)} vs ${String(el.clientWidth)}×${String(el.clientHeight)}`];
    }));
    assert.deepEqual(overflow, [], `${name}: setup must fit its screen`);
    if (tv) assert.ok(await page.locator('.setup-mirror-row dt, .setup-mirror-value > strong:not(.setup-value-outgoing)').evaluateAll(nodes => nodes.every(el => parseFloat(getComputedStyle(el).fontSize) >= 34)));
    else {
      const failures = await page.locator('button:visible').evaluateAll(async (nodes, geometryPath) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite source URL; imported contract checked below.
        const geometryHelpers = /** @type {typeof import('../../tools/uat/hit-box')} */ (await import(geometryPath));
        return nodes.flatMap(el => {
          const hitBox = geometryHelpers.hitBox(el);
          const rect = el.getBoundingClientRect();
          const face = el.matches('.ka-layout-face');
          const caption = face ? el.querySelector(':scope > span') : el;
          const fontSize = caption ? parseFloat(getComputedStyle(caption).fontSize) : 0;
          const symbol = face ? el.querySelector(':scope > svg') : null;
          const symbolRect = symbol?.getBoundingClientRect();
          const style = getComputedStyle(el);
          // Kit rule (controller-kit layout.css `.ka-layout-face > svg`): min(55 px, 45cqmin) of the face's content box.
          const symbolFloor = Math.min(55, 0.45 * Math.min(
            el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
            el.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom),
          ));
          // D-407 header actions use 13 px labels on 34 px visuals with 89×68 targets.
          const headerAction = el.matches('.ka-controller-header .phone-menu-actions > button, .ka-controller-header .phone-menu-actions > div > button, .ka-controller-header .phone-session-button, .ka-controller-header .phone-header-action');
          const predicates = {
            hitWidth: hitBox.width >= 55,
            hitHeight: hitBox.height >= 55,
            labelUnclipped: !geometryHelpers.labelClipped(el),
            hitBottomInViewport: hitBox.bottom <= innerHeight,
            fontSize: fontSize >= (headerAction || face ? 13 : 21),
            faceSymbol: !face || Boolean(symbol?.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && symbolRect && symbolFloor > 0
              && symbolRect.width >= symbolFloor - 1 / 64 && symbolRect.height >= symbolFloor - 1 / 64
              && symbolRect.left >= rect.left && symbolRect.right <= rect.right
              && symbolRect.top >= rect.top && symbolRect.bottom <= rect.bottom),
          };
          const failed = Object.entries(predicates).filter(([, ok]) => !ok).map(([key]) => key);
          return failed.length ? [{ text: el.textContent, hitBox, visibleRect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height }, fontSize, symbolFloor, symbolRect: symbolRect ? { width: symbolRect.width, height: symbolRect.height, left: symbolRect.left, top: symbolRect.top, right: symbolRect.right, bottom: symbolRect.bottom } : null, failed }] : [];
        });
      }, geometryModule);
      if (failures.length) await h.shot(`${name}-button-failures`, page);
      assert.deepEqual(failures, [], `${name}: phone button failures: ${JSON.stringify(failures)}`);
      assert.ok(await page.locator('[aria-pressed]:visible, [aria-disabled]:visible').evaluateAll(nodes => nodes.every(el => ['true', 'false'].includes(el.getAttribute('aria-pressed') ?? el.getAttribute('aria-disabled') ?? ''))));
    }
    await h.shot(name, page);
  }
  await h.step('Open settings and mirror default values', async () => {
    await click('Pick a game'); await click('Next'); await click('Next'); await click('Select');
    // D-355: game settings live on the TV; the phone supplies the remote.
    await h.host.locator('.game-tile[data-expanded="true"] .game-setup-mirror').waitFor();
    await settingRow(h, 'Questions').locator('dd').filter({ hasText: /^10$/ }).waitFor();
    for (const width of [667, 844]) { await size(leader, width); await shot(`setup-leader-default-${String(width)}`, leader); }
    if (phones[1]) for (const width of [667, 844]) { await size(phones[1], width); await shot(`setup-watcher-${String(width)}`, phones[1]); }
    await shot('setup-tv-default', h.host);
    await resizeViewport(h.host, {width:1280,height:720}); await shot('setup-tv-default-720', h.host);
    await resizeViewport(h.host, {width:1920,height:1080});
  });
  await h.step('Other installed schemas need no console-specific code', async () => {
    const ids = await h.host.locator('.game-tile').evaluateAll(tiles => tiles.map(tile => tile.getAttribute('data-game') ?? ''));
    await click('Back'); await click('Previous'); await click('Select');
    await settingRow(h, 'Rounds').locator('dd').filter({ hasText: /^5$/ }).waitFor();
    await size(leader, 667); await shot(`${ids[1] ?? ''}-rounds-leader-667`, leader); await shot(`${ids[1] ?? ''}-rounds-tv`, h.host);
    await click('Back'); await click('Previous'); await click('Select');
    // D-355: Wok Kaki's ready screen is on the TV.
    await h.host.locator('.game-tile[data-game="tabao-rush"][data-expanded="true"]').waitFor();
    await size(leader, 844); await shot(`${ids[0]?.split('-')[0] ?? ''}-no-settings-leader-844`, leader);
    assert.equal(await leader.locator('.phone-game-setup').count(), 0);
    await click('Back'); await click('Next'); await click('Next'); await click('Select');
    await settingRow(h, 'Questions').locator('dd').filter({ hasText: /^10$/ }).waitFor();
  });
  /** @type {string[]} */ let singapore = [];
  const categoryPanel = () => h.host.locator('.game-tile[data-expanded="true"] .tv-setting-choices');
  const refusal = () => h.host.locator('.setup-mirror-problem > [role="status"]');
  /** @param {string} label @param {'Left'|'Right'} direction */
  async function refuse(label, direction) {
    await focusSetting(h, leader, label);
    const before = await settingRow(h, label).locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').innerText();
    await remotePress(h, leader, direction, async () => await settingRow(h, label).getAttribute('data-refused') === 'true' && /Only \d+.*questions/.test(await refusal().innerText()), `Refuse ${label}`);
    assert.equal(await settingRow(h, label).locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').innerText(), before, 'Refusal preserves chosen value');
  }
  await h.step('Expand categories in the same row with D-157 groups', async () => {
    await focusSetting(h, leader, 'Categories');
    await remotePress(h, leader, 'Circle', () => visible(categoryPanel()), 'Open category choices');
    const labels = (await categoryPanel().locator(':scope > div').allTextContents()).map(text => text.replace(/^[✓□]\s*/, '').trim());
    // D-355 replaces phone tabs/group shortcuts with one TV list, retaining group labels.
    assert.ok(labels.some(text => text.startsWith('Around the world · ')));
    singapore = labels.filter(text => text.startsWith('Singapore · '));
    assert.equal(singapore.length, 6);
    assert.equal(labels.some(text => text.startsWith('All of ')), false);
    for (const width of [667, 844]) {
      await size(leader, width); await shot(`categories-world-${String(width)}`, leader);
      await shot(`categories-singapore-${String(width)}`, h.host);
    }
    await remotePress(h, leader, 'Cross', async () => !await categoryPanel().count(), 'Close categories');
    await setCategories(h, leader, singapore);
    assert.match(await settingRow(h, 'Categories').locator('dd').innerText(), /Singapore/);
    await shot('categories-group-844', leader); await shot('setup-tv-categories', h.host);
    await resizeViewport(h.host, {width:1280,height:720}); await shot('setup-tv-categories-720', h.host); await resizeViewport(h.host, {width:1920,height:1080});
    await setCategories(h, leader, ['Food', 'Life', 'Nature', 'Places'].map(name => `Singapore · ${name}`));
    assert.match(await settingRow(h, 'Categories').innerText(), /Food, Life, Nature \+1 more/);
    await shot('long-categories-phone', leader); await shot('long-categories-tv', h.host);
    await setCategories(h, leader, singapore);
  });
  await h.step('RZ-011 refuses Hard for Singapore Life and keeps the chosen difficulty', async () => {
    await size(leader, 667);
    await setCategories(h, leader, ['Singapore · Life']);
    await refuse('Difficulty', 'Right');
    assert.match(await settingRow(h, 'Difficulty').locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').innerText(), /Mixed/);
    // D-355: refusal and preserved choice are read on TV, not in a deleted phone footer.
    assert.match(await refusal().innerText(), /Only \d+.*questions\./);
    assert.doesNotMatch((await h.host.locator('footer').allTextContents()).join(' '), /Only \d+.*questions\./);
    await shot('difficulty-refused-leader-667', leader); await shot('difficulty-refused-tv', h.host);
    await resizeViewport(h.host, {width:1280,height:720}); await shot('difficulty-refused-tv-720', h.host); await resizeViewport(h.host, {width:1920,height:1080});
  });
  await h.step('RZ-001/010 category changes may strand 50 questions and disable Start', async () => {
    await size(leader, 844);
    // No category ticks means Mixed (the full pool), as in the original phone picker.
    await setCategories(h, leader, []); await click('50');
    await setCategories(h, leader, ['Singapore · Nature']);
    await h.until(async () => /Only \d+.*questions/.test(await refusal().innerText()), { label: 'Blocked question pool', timeoutMs: 15000 });
    assert.equal(await settingRow(h, '○ Start').getAttribute('aria-disabled'), 'true');
    await shot('start-blocked-leader-844', leader); await shot('start-blocked-tv', h.host);
    await click('10');
    // D-355 removes unavailable phone option buttons (cross-out/strike-through).
    // Prove the same behaviour by trying to advance from 30 to the unavailable 50 on TV.
    await click('30'); await refuse('Questions', 'Right');
    assert.equal(await settingRow(h, 'Questions').locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').innerText(), '30');
    await shot('length-50-unavailable-844', leader);
    await click('10'); await setCategories(h, leader, singapore);
  });
  await h.step('TV value changes use base crossfades and reduced-motion swaps', async () => {
    for (const reduced of [false, true]) {
      await h.host.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
      const strip = h.frameStrip(reduced ? 'tv-value-change-reduced' : 'tv-value-change', h.host, { everyMs: 34 });
      await click(reduced ? '10' : '30'); await strip;
    }
    await h.host.emulateMedia({ reducedMotion: 'no-preference' }); await click('30');
  });
  await h.step('Start thirty questions with the chosen settings', async () => {
    await click('Start'); await leader.getByRole('main', { name: 'Controller', exact: true }).waitFor();
    await h.shot('match-started-tv', h.host);
  });
  await h.step('Retain settings across the completed match, picker and a leader reload', async () => {
    // Advance the real idle match, as C-16 does; no state or settings are replaced.
    await h.host.clock.install();
    try {
      // Thirty questions: advance five seconds a step and continue past each five-question scoreboard as the leader would.
      for (let step = 0; step < 400; step++) {
        await h.host.clock.runFor(5000);
        if (!(await h.host.locator('.game-final-hint').count()) && await canContinue(h)) await tvAction(h, leader, 'Continue');
        // The scoreboard every five questions also offers Continue; only the final screen shows this hint.
        if (await h.host.locator('.game-final-hint').count()) break;
      }
    } finally { await h.host.clock.resume(); }
    await click('Continue'); await click('Back to game picker'); await click('Select');
    await settingRow(h, 'Questions').locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').filter({ hasText: /^30$/ }).waitFor();
    await size(leader, 844); await shot('settings-kept-leader-844', leader);
    await click('10');
    await size(leader, 667); await leader.reload(); await settingRow(h, 'Questions').locator('dd').filter({ hasText: /^10$/ }).waitFor();
    await shot('leader-reload-setup-667', leader);
  }, 480000); // A real thirty-question match takes about five minutes of wall time even on the fake clock.
  await h.step('Team availability and team confirmation', async () => {
    if (h.maxPhones === 1) {
      // D-355: the TV Teams row explains why solo teams are unavailable.
      assert.match(await settingRow(h, 'Teams').innerText(), /(?:Unavailable|at least|another|2 players)/); await shot('solo-teams-disabled-667', leader);
      assert.equal(await settingRow(h, 'Teams').getAttribute('data-focused'), null, 'Unavailable Teams is outside the selection focus');
    } else {
      await size(leader, 844); await click('Teams'); await shot('teams-on-setup-leader-844', leader); await shot('teams-on-tv', h.host);
      await click('Start'); // D-355: team choices are on the TV.
    await h.host.locator('.team-screen').waitFor(); await shot('team-confirmation-phone', leader); await h.shot('team-confirmation-tv', h.host); await click('Start');
      await leader.getByRole('main', { name: 'Controller', exact: true }).waitFor(); await h.shot('team-match-tv', h.host);
    }
  });
}
