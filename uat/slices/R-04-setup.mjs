import { postconditions } from '../../tools/uat/postconditions';
const geometryModule = `/@fs${new URL('../../tools/uat/hit-box.ts', import.meta.url).pathname}`;
import { resizeViewport } from '../../tools/uat/viewport';
import { tvAction, changeSetting, focusSetting, settingRow, remotePress, remoteStep, visible, canContinue } from '../../tools/uat/tv-select';
// RZ-001, RZ-010, RZ-011, RZ-012, PLAT-006, PLAT-025.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { pool, setupProblem } from '../../games/rabakz/src/rules/setup';
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function setup(h) {
  assert.ok([1, 2, 8].includes(h.maxPhones));
  /** @type {Error[]} */ const appFaults = [];
  const check = postconditions(h, appFaults);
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
    await check("Static layer must settle", async () => { assert.equal(await h.settleAnimations(page), false, "Static layer must settle"); });
    // A viewport resize reaches the page's resize listener only at the next frame; measure after it.
    await page.evaluate(() => new Promise(resolve => { requestAnimationFrame(() => { requestAnimationFrame(() => { resolve(undefined); }); }); }));
    const tv = page === h.host;
    if (tv) await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--screen-scale') === String(Math.min(innerWidth / 1920, innerHeight / 1080)));
    const overflow = await page.locator(tv ? '.game-setup-mirror' : '.phone-game-page, .ka-layout-engine:not(.ka-layout-ghost)').evaluateAll(nodes => nodes.flatMap(el => {
      const r = el.getBoundingClientRect();
      const ok = r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1;
      return ok ? [] : [`${el.getAttribute("class") ?? el.tagName} box ${String(Math.round(r.left))},${String(Math.round(r.top))}–${String(Math.round(r.right))},${String(Math.round(r.bottom))} in ${String(innerWidth)}×${String(innerHeight)}, scroll ${String(el.scrollWidth)}×${String(el.scrollHeight)} vs ${String(el.clientWidth)}×${String(el.clientHeight)}`];
    }));
    await check("R-04-setup.mjs assertion 39", () => { assert.deepEqual(overflow, [], `${name}: setup must fit its screen`); });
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
      await check("R-04-setup.mjs assertion 77", () => { assert.deepEqual(failures, [], `${name}: phone button failures: ${JSON.stringify(failures)}`); });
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
    // D-355: Wok the Fudge's ready screen is on the TV.
    await h.host.locator('.game-tile[data-game="tabao-rush"][data-expanded="true"]').waitFor();
    await settingRow(h, 'Hints in later shifts').locator('dd').filter({ hasText: /^Off$/ }).waitFor();
    await changeSetting(h, leader, 'Hints in later shifts', 'On', ['Off', 'On']);
    await shot('wok-later-shift-hints-on-tv', h.host);
    await size(leader, 844); await shot(`${ids[0]?.split('-')[0] ?? ''}-settings-remote-844`, leader);
    await check("R-04-setup.mjs assertion 102", async () => { assert.equal(await leader.locator('.phone-game-setup').count(), 0); });
    await click('Back'); await click('Next'); await click('Next'); await click('Select');
    await settingRow(h, 'Questions').locator('dd').filter({ hasText: /^10$/ }).waitFor();
  });
  /** @type {string[]} */ let singapore = [];
  const categoryPanel = () => h.host.locator('.game-tile[data-expanded="true"] .tv-setting-choices');
  const options = () => categoryPanel().locator('.tv-setting-option');
  /** @param {string} group */
  async function tab(group) {
    const tabs = categoryPanel().locator('.tv-setting-tabs [role="tab"]');
    assert.deepEqual(await tabs.allTextContents(), ['Around the world', 'Singapore']);
    await remotePress(h, leader, group === 'Singapore' ? 'Right' : 'Left',
      async () => await tabs.filter({ hasText: new RegExp(`^${group}$`) }).getAttribute('aria-selected') === 'true', `Open ${group} tab`, { expect: 'group' });
    assert.deepEqual(await tabs.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-selected'))), group === 'Singapore' ? ['false', 'true'] : ['true', 'false']);
    assert.equal(await categoryPanel().locator('.tv-setting-list').getAttribute('aria-label'), group);
    assert.ok((await options().allTextContents()).every(text => !/Around the world · |Singapore · /.test(text)), 'Tab rows have no group prefix');
  }
  /** @param {number} index */
  async function categoryFocus(index) {
    const current = await options().evaluateAll(nodes => nodes.findIndex(n => n.getAttribute('data-focused') === 'true'));
    assert.ok(current >= 0, 'Category focus exists');
    for (let i = current; i !== index; i += i < index ? 1 : -1) {
      const next = i + (i < index ? 1 : -1);
      await remotePress(h, leader, i < index ? 'Down' : 'Up', async () => await options().nth(next).getAttribute('data-focused') === 'true', 'Move category focus', { expect: 'move', delta: (['Up', 'Left'].includes(i < index ? 'Down' : 'Up') ? -1 : 1) });
      await categoryGeometry();
    }
  }
  async function categoryGeometry() {
    const result = await categoryPanel().evaluate(panel => {
      const box = panel.getBoundingClientRect();
      const list = panel.querySelector('.tv-setting-list')?.getBoundingClientRect();
      const focus = panel.querySelector('[data-focused="true"]')?.getBoundingClientRect();
      const seats = [...document.querySelectorAll('.game-tile[data-expanded="true"] .picker-players li')].map(el => el.getBoundingClientRect());
      const inside = (/** @type {DOMRect} */ r, /** @type {DOMRect} */ outer) => r.left >= outer.left && r.right <= outer.right && r.top >= outer.top && r.bottom <= outer.bottom;
      const clear = (/** @type {DOMRect} */ r) => seats.every(seat => r.right <= seat.left || r.left >= seat.right || r.bottom <= seat.top || r.top >= seat.bottom);
      return { seats: seats.length, focusedInside: Boolean(list && focus && inside(focus, list) && inside(focus, box)), panelClear: clear(box), paintedClear: Boolean(list && [...panel.querySelectorAll('.tv-setting-option')].every(row => {
        const r = row.getBoundingClientRect();
        const painted = new DOMRect(Math.max(r.left, list.left), Math.max(r.top, list.top), Math.max(0, Math.min(r.right, list.right) - Math.max(r.left, list.left)), Math.max(0, Math.min(r.bottom, list.bottom) - Math.max(r.top, list.top)));
        return !painted.width || !painted.height || inside(painted, box) && clear(painted);
      })) };
    });
    assert.deepEqual(result, { seats: h.maxPhones, focusedInside: true, panelClear: true, paintedClear: true }, `Category containment, including all eight cards in the eight-phone run: ${JSON.stringify(result)}`);
  }
  /** R-04's grouped driver retains the existing qualified category names at its call sites.
   * @param {import('../../tools/uat/harness.ts').Harness} _h @param {import('playwright').Page} _phone @param {readonly string[]} wanted */
  async function setCategories(_h, _phone, wanted) {
    await focusSetting(h, leader, 'Categories');
    await remotePress(h, leader, 'Circle', () => visible(categoryPanel()), 'Open TV categories', { expect: 'group' });
    const found = [];
    const selected = [];
    for (const group of ['Around the world', 'Singapore']) {
      await tab(group);
      const labels = (await options().allTextContents()).map(text => text.replace(/^[✓□]\s*/, '').trim());
      for (let index = 1; index < labels.length; index++) {
        const label = `${group} · ${labels[index] ?? ''}`; found.push(label);
        await categoryFocus(index);
        const chosen = wanted.includes(label), option = options().nth(index);
        if ((await option.innerText()).startsWith('✓') !== chosen) await remotePress(h, leader, 'Circle', async () => (await option.innerText()).startsWith('✓') === chosen, `Toggle ${label}`, { expect: 'value', delta: 'toggle' });
        if ((await option.innerText()).startsWith('✓')) selected.push(label);
      }
    }
    assert.deepEqual(selected.sort(), [...wanted].sort(), 'Exactly the requested categories are ticked in their verified TV tabs');
    for (const label of wanted) assert.ok(found.includes(label), `Missing TV category ${label}`);
    await remotePress(h, leader, 'Cross', async () => !await categoryPanel().count(), 'Close categories', { expect: 'group' });
  }
  const refusal = () => h.host.locator('.setup-mirror-problem > [role="status"]');
  /** @param {string} label @param {'Left'|'Right'} direction */
  async function refuse(label, direction) {
    await focusSetting(h, leader, label);
    const before = await settingRow(h, label).locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').innerText();
    await remotePress(h, leader, direction, async () => await settingRow(h, label).getAttribute('data-refused') === 'true' && /Only \d+.*questions/.test(await refusal().innerText()), `Refuse ${label}`, { expect: 'state' });
    assert.equal(await settingRow(h, label).locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').innerText(), before, 'Refusal preserves chosen value');
  }
  await h.step('Expand categories in D-424 tabs and contain scrolling above Who’s in', async () => {
    await resizeViewport(h.host, { width: 1920, height: 1080 });
    await focusSetting(h, leader, 'Categories');
    await remotePress(h, leader, 'Circle', () => visible(categoryPanel()), 'Open category choices', { expect: 'group' });
    await tab('Around the world');
    await check("R-04-setup.mjs assertion 180", async () => { assert.match(await options().first().innerText(), /^[✓□] Mixed$/); });
    await tab('Singapore');
    await check("R-04-setup.mjs assertion 182", async () => { assert.match(await options().first().innerText(), /^[✓□] All of Singapore$/); });
    singapore = (await options().allTextContents()).slice(1).map(text => `Singapore · ${text.replace(/^[✓□]\s*/, '').trim()}`);
    await check("R-04-setup.mjs assertion 184", () => { assert.equal(singapore.length, 6); });
    await tab('Around the world'); // Prove Left returns after Right opened Singapore.
    for (const group of ['Around the world', 'Singapore']) {
      await tab(group); await categoryFocus(0); await categoryGeometry();
      const slug = group === 'Singapore' ? 'singapore' : 'world';
      await shot(`categories-${slug}-top-tv-1080`, h.host);
      await categoryFocus(await options().count() - 1); await categoryGeometry();
      await shot(`categories-${slug}-bottom-tv-1080`, h.host);
      for (const width of [667, 844]) { await size(leader, width); await shot(`categories-${slug}-${String(width)}`, leader); }
    }
    await categoryFocus(1);
    const category = (await options().nth(1).innerText()).replace(/^[✓□]\s*/, '').trim();
    const before = (await options().nth(1).innerText()).startsWith('✓');
    await remotePress(h, leader, 'Circle', async () => (await options().nth(1).innerText()).startsWith('✓') !== before, 'TV category tick changes', { expect: 'value', delta: 'toggle' });
    await remotePress(h, leader, 'Cross', async () => !await categoryPanel().count(), 'Close categories', { expect: 'group' });
    await check("Setup summary reflects toggled category", async () => { assert.equal((await settingRow(h, 'Categories').locator('dd').innerText()).includes(category), !before, 'Setup summary reflects toggled category'); });
    await h.host.emulateMedia({ reducedMotion: 'reduce' });
    try {
      await remotePress(h, leader, 'Circle', () => visible(categoryPanel()), 'Reopen categories with reduced motion', { expect: 'group' });
      await tab('Around the world'); await categoryFocus(1);
      await check("Reduced-motion category focus moves without animation", async () => { assert.equal(await categoryPanel().evaluate(el => el.getAnimations({ subtree: true }).length), 0, 'Reduced-motion category focus moves without animation'); });
      await categoryGeometry(); await shot('categories-focus-reduced-tv', h.host);
      await remotePress(h, leader, 'Cross', async () => !await categoryPanel().count(), 'Close reduced-motion categories', { expect: 'group' });
    } finally { await h.host.emulateMedia({ reducedMotion: 'no-preference' }); }
    await setCategories(h, leader, singapore);
    await check("R-04-setup.mjs assertion 209", async () => { assert.match(await settingRow(h, 'Categories').locator('dd').innerText(), /Singapore/); });
    await shot('categories-group-844', leader); await shot('setup-tv-categories', h.host);
    await resizeViewport(h.host, {width:1280,height:720}); await shot('setup-tv-categories-720', h.host); await resizeViewport(h.host, {width:1920,height:1080});
    await setCategories(h, leader, ['Food', 'Life', 'Nature', 'Places'].map(name => `Singapore · ${name}`));
    await check("R-04-setup.mjs assertion 213", async () => { assert.match(await settingRow(h, 'Categories').innerText(), /Food, Life, Nature \+1 more/); });
    await shot('long-categories-phone', leader); await shot('long-categories-tv', h.host);
    await setCategories(h, leader, singapore);
  });
  await h.step('RZ-011 refuses Hard for Singapore Life and keeps the chosen difficulty', async () => {
    await size(leader, 667);
    await setCategories(h, leader, ['Singapore · Life']);
    await refuse('Difficulty', 'Right');
    await check("R-04-setup.mjs assertion 221", async () => { assert.match(await settingRow(h, 'Difficulty').locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').innerText(), /Mixed/); });
    // D-355: refusal and preserved choice are read on TV, not in a deleted phone footer.
    await check("R-04-setup.mjs assertion 223", async () => { assert.match(await refusal().innerText(), /Only \d+.*questions\./); });
    await check("R-04-setup.mjs assertion 224", async () => { assert.doesNotMatch((await h.host.locator('footer').allTextContents()).join(' '), /Only \d+.*questions\./); });
    await shot('difficulty-refused-leader-667', leader); await shot('difficulty-refused-tv', h.host);
    await resizeViewport(h.host, {width:1280,height:720}); await shot('difficulty-refused-tv-720', h.host); await resizeViewport(h.host, {width:1920,height:1080});
  });
  await h.step('RZ-001/010 category changes may strand 50 questions and disable Start', async () => {
    await size(leader, 844);
    // No category ticks means Mixed (the full pool), as in the original phone picker.
    await setCategories(h, leader, []); await click('50');
    // Read the same server-cached index/setup table as the app, including picture byte bounds.
    const table = await h.host.evaluate(async sessionPath => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite source import; module contract is checked below.
      const session = /** @type {{ categories: () => import('../../games/rabakz/src/rules/setup').SetupTable }} */ (await import(sessionPath));
      return session.categories();
    }, `/@fs${new URL('../../content/rabakz/src/session.ts', import.meta.url).pathname}`);
    const candidates = table.categories.map(category => ({ ...category, available: pool(table, [category.id], 'mixed') }));
    const chosen = candidates.find(category => category.region === 'singapore' && category.available >= 30 && category.available < 50);
    assert.ok(chosen, `Need a Singapore pool admitting 30 but refusing 50: ${JSON.stringify(candidates)}`);
    const label = chosen.title.replace(/^Singapore /, '');
    const tvLabel = label.charAt(0).toUpperCase() + label.slice(1);
    const expected = setupProblem(table, { length: 50, categories: [chosen.id], difficulty: 'mixed' });
    assert.ok(expected);
    await writeFile(`${h.evidence}/category-pools.json`, JSON.stringify({ table, candidates, chosen, expected }, null, 2));
    await setCategories(h, leader, [`Singapore · ${tvLabel}`]);
    await check("R-04-setup.mjs assertion 247", async () => { assert.equal(await settingRow(h, 'Categories').locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').innerText(), tvLabel); });
    try {
      await h.until(async () => await refusal().count() > 0 && await refusal().innerText() === expected, { label: `Blocked question pool (${chosen.id}: ${String(chosen.available)})`, timeoutMs: 15000 });
      await check("true", async () => { assert.equal(await settingRow(h, '○ Start').getAttribute('aria-disabled'), 'true'); });
    } catch (error) {
      const fault = { category: chosen.id, available: chosen.available, expected, actual: await refusal().allTextContents(), startDisabled: await settingRow(h, '○ Start').getAttribute('aria-disabled'), error: String(error) };
      await writeFile(`${h.evidence}/category-pool-app-fault.json`, JSON.stringify(fault, null, 2));
      appFaults.push(new Error(`RZ-001/010 category pool: ${JSON.stringify(fault)}`));
    }
    await shot('start-blocked-leader-844', leader); await shot('start-blocked-tv', h.host);
    await click('10');
    // D-355 removes unavailable phone option buttons (cross-out/strike-through).
    // Prove the same behaviour by trying to advance from 30 to the unavailable 50 on TV.
    await click('30');
    try {
      await refuse('Questions', 'Right');
      await check("30", async () => { assert.equal(await settingRow(h, 'Questions').locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').innerText(), '30'); });
    } catch (error) { appFaults.push(new Error(`RZ-001/010 length refusal: ${String(error)}`)); }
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
    // Documented C-17 host-clock artefact (X-14 repairs round 46; D-437 classification in round 108):
    // fake-time keepalive failure -> browser.ts upgradeStatus HTTP GET -> room-object.ts 426.
    // Restrict both exact events to this step and this room's signal host endpoint.
    const signalHostUrl = `${h.signalOrigin}/rooms/${h.code}/host`;
    h.expectError(/^Failed to load resource: the server responded with a status of 426 \(Upgrade Required\)$/, 'host', signalHostUrl);
    h.expectError(/^net::ERR_ABORTED$/, 'host', signalHostUrl);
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
      const teams = settingRow(h, 'Teams');
      await focusSetting(h, leader, 'Teams');
      await leader.locator('.phone-menu-status[aria-label="Teams off"]').waitFor();
      await check('Solo Teams explains the two-player minimum on the focused row', async () => {
        assert.equal(await teams.getAttribute('data-focused'), 'true');
        assert.equal(await teams.locator('dd').innerText(), 'Off · Teams need 2 players');
      });
      await shot('solo-teams-disabled-667', leader);
      await shot('solo-teams-disabled-tv', h.host);
      // One Circle attempts the toggle. Down on the same ordered control channel
      // gives a positive host acknowledgement before checking the refused value.
      const lastToggleSend = () => leader.evaluate(() => {
        /** @type {unknown} */ const collected = Reflect.get(window, '__uatMenuSends');
        const sends = /** @type {{entries: {sequence: number; sent: boolean; raw: string}[]}} */ (collected);
        return sends.entries.findLast(entry => {
          /** @type {unknown} */ const payload = JSON.parse(entry.raw);
          const message = /** @type {{t?: string; data?: {control?: string; key?: string}}} */ (payload);
          return entry.sent && message.t === 'action' && message.data?.control === 'console-menu' && message.data.key === 'Enter';
        })?.sequence ?? 0;
      });
      const before = await lastToggleSend();
      await remoteStep(leader, 'Circle');
      await h.until(async () => await lastToggleSend() > before, { label: 'Solo leader sent the Teams toggle', timeoutMs: 3000 });
      await remotePress(h, leader, 'Down', async () => await settingRow(h, '○ Start').getAttribute('data-focused') === 'true',
        'Move from solo Teams to Start', { expect: 'move', delta: 1 });
      await check('One phone cannot enable Teams', async () => {
        assert.equal(await teams.locator('dd').innerText(), 'Off · Teams need 2 players');
        assert.equal(await teams.getAttribute('data-focused'), 'false');
      });
    } else {
      await size(leader, 844); await click('Teams'); await shot('teams-on-setup-leader-844', leader); await shot('teams-on-tv', h.host);
      await click('Start'); // D-355: team choices are on the TV.
    await h.host.locator('.team-screen').waitFor(); await shot('team-confirmation-phone', leader); await h.shot('team-confirmation-tv', h.host); await click('Start');
      await leader.getByRole('main', { name: 'Controller', exact: true }).waitFor(); await h.shot('team-match-tv', h.host);
    }
  });
  assert.deepEqual(appFaults, [], 'App faults found (remaining R-04 steps completed)');
}
