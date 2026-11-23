const geometryModule = `/@fs${new URL('../../tools/uat/hit-box.ts', import.meta.url).pathname}`;
import { pressOnce } from '../../tools/uat/press-once';
import { loadAnswerMap, observeRabakz, readRabakz } from '../../tools/uat/rabakz-oracle';
import { resizeViewport } from '../../tools/uat/viewport';
import { tvAction, canContinue } from '../../tools/uat/tv-select';
// RZ-003, RZ-005: real console, two paired phones, no injected game state.
import assert from 'node:assert/strict';
/** @param {HTMLElement[]} labels @returns {string[]} */
const longestFaults = labels => labels.length !== 4 ? [`${String(labels.length)} labels`] : [...(new Set(labels.map(label => getComputedStyle(label).fontSize)).size === 1 && new Set(labels.map(label => getComputedStyle(label).fontWeight)).size === 1 ? [] : ['mixed label sizes or weights']), ...labels.flatMap(label => {
  const style = getComputedStyle(label), n = label.textContent.length, box = label.getBoundingClientRect();
  const ok = n >= 38 && n <= 40 && ['21px', '34px'].includes(style.fontSize) && (style.fontSize !== '21px' || style.fontWeight === '700') && label.scrollWidth <= label.clientWidth + 1 && box.height <= 3 * parseFloat(style.lineHeight) + 1;
  return ok ? [] : [JSON.stringify({ text: label.textContent, n, size: style.fontSize, weight: style.fontWeight, scroll: label.scrollWidth, client: label.clientWidth, height: box.height, line: style.lineHeight })];
})];
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function phoneLayouts(h) {
  await observeRabakz(h.host);
  assert.ok(h.maxPhones >= 2, 'R-02 requires --phones 2');
  const phones = [await h.newPhone(), await h.newPhone()];
  const [leader, guest] = phones; assert.ok(leader && guest);
  // Read the shipped host bank as the test oracle; never send it to a phone.
  await h.createRoom();
  for (const [i, phone] of phones.entries()) {
    await resizeViewport(phone, { width: 844, height: 390 });
    await h.openJoin(phone, `Player ${String(i + 1)}`);
    await phone.getByRole('button', { name: 'Join', exact: true }).click();
    await h.waitSeated(phone, `Player ${String(i + 1)}`);
  }
  await leader.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click();
  for (const target of ['peek-poker', 'rabakz']) {
    await tvAction(h, leader, 'Next');
    await h.host.locator(`[data-game="${target}"][data-focused="true"]`).waitFor();
  }
  await tvAction(h, leader, 'Select');
  await tvAction(h, leader, 'Start');
  await h.host.locator('.rz-question').waitFor();
  /** @param {string} name */
  const capture = async name => {
    for (const [width, height] of [[667, 375], [844, 390]]) {
      assert.ok(width && height);
      for (const [i, phone] of phones.entries()) {
        assert.equal(await guest.getByRole('button', { name: 'Skip', exact: true }).count(), 0, 'Guest never sees Skip at a capture');
        assert.equal(await leader.getByRole('button', { name: 'Skip', exact: true }).count(), ['answering','locked-out','unlocked','locked-in','four-longest-options'].includes(name) ? 1 : 0, 'Leader Skip follows the question phase at every capture');
        await resizeViewport(phone, { width, height });
        await phone.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert.equal(await h.settleAnimations(phone), false, 'Phone layout transition must settle before measuring');
        const failures = await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) button').evaluateAll(async (buttons, geometryPath) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite variable source URL; the imported module contract is checked below.
    const geometryHelpers = /** @type {typeof import('../../tools/uat/hit-box')} */ (await import(geometryPath)); return buttons.flatMap(button => {
          const b = geometryHelpers.hitBox(button);
          // The wake hint may sit above or below the controls; a target must not overlap it.
          const wake = document.querySelector('.ka-controller-wake')?.getBoundingClientRect();
          const overlapsWake = !!wake && wake.height > 0 && b.left < wake.right - 1 && b.right > wake.left + 1 && b.top < wake.bottom - 1 && b.bottom > wake.top + 1;
          return overlapsWake || b.width < 89 || b.height < 68 || b.left < 0 || b.top < 0 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1 ? [button.textContent] : [];
        }); }, geometryModule);
        if (failures.length) await h.shot(`${name}-layout-fault-${String(width)}-phone${String(i + 1)}`, phone);
        assert.deepEqual(failures, [], `Settled in-play targets clear the wake band and meet 89 × 68 floors (${name}, ${String(width)})`);
        const labelFaults = await phone.locator('.ka-layout-options button').evaluateAll(buttons => buttons.map(button => {
          const label = button.querySelector('span'); if (!label) return 'no label';
          const style = getComputedStyle(label), size = parseFloat(style.fontSize);
          const ok = [34, 21].includes(size) && label.scrollWidth <= label.clientWidth + 1 && label.getBoundingClientRect().height <= 3 * parseFloat(style.lineHeight) + 1;
          return ok ? '' : JSON.stringify({ text: label.textContent, size, scroll: label.scrollWidth, client: label.clientWidth, height: label.getBoundingClientRect().height, line: style.lineHeight, weight: style.fontWeight });
        }).filter(Boolean));
        if (labelFaults.length) await h.shot(`${name}-label-fault-${String(width)}`, phone);
        assert.deepEqual(labelFaults, [], `Option text uses 34 or 21 px and at most three lines (${name}, ${String(width)})`);
        assert.ok(await phone.locator('.ka-private-panel:not(.ka-private-ghost)').evaluateAll(panels => panels.every(panel => {
          const title = panel.querySelector('.ka-layout-title');
          if (!title) return true;
          const size = parseFloat(getComputedStyle(title).fontSize);
          return [...panel.querySelectorAll('.ka-layout-text, .ka-private-stat-value')].every(line => parseFloat(getComputedStyle(line).fontSize) <= size);
        })), 'Status is never smaller than following lines');
        if (name === 'four-longest-options') {
          // D-127: the group shares 34 px if every option fits, otherwise 21 px.
          // bold only at the 21 px step (round 13 scoped bold labels), regular at 34 px.
          assert.equal(await phone.getByRole('button', { name: 'Skip', exact: true }).count(), i === 0 ? 1 : 0);
          assert.ok(await phone.locator('[data-part="answer"] button > span').evaluateAll(labels => labels.length === 4 && new Set(labels.map(label => getComputedStyle(label).fontSize)).size === 1 && new Set(labels.map(label => getComputedStyle(label).fontWeight)).size === 1), 'Four longest options share one font size and weight');
          assert.deepEqual(await phone.locator('[data-part="answer"] button > span').evaluateAll(longestFaults), [], `Four longest options (${String(width)}, phone ${String(i + 1)})`);
        }
        await h.shot(`${name}-${String(width)}-phone${String(i + 1)}`, phone);
      }
      // Host time is deliberately held to retain this question phase.
      if (name !== 'four-longest-options') await h.shot(`${name}-${String(width)}-tv`, h.host, undefined, false);
    }
  };
  await h.host.clock.install();
  // Pause just ahead of the page's own clock: Node's Date can trail it, and pausing in the past throws.
  await h.host.clock.pauseAt(await h.host.evaluate(() => Date.now()) + 50);
  const answers = await loadAnswerMap(h.host);
  const q = (await readRabakz(h.host)).question; assert.ok(q);
  const right = answers[q.id]; assert.ok(right, `Shipped answer for ${q.id}`);
  const wrong = q.options.filter(text => text !== right); assert.ok(wrong[0] && wrong[1]);
  assert.equal(await guest.getByRole('button', { name: 'Skip', exact: true }).count(), 0);
  await capture('answering');
  // Console pause is distinct from holding the test clock above (C-15).
  for (const phone of phones) await resizeViewport(phone, {width:667,height:375});
  await tvAction(h, leader, 'Menu');
  await h.until(() => leader.locator('.phone-game-page[data-paused="true"]').isVisible(), { label: 'Phone pause acknowledged', timeoutMs: 15000 });
  for (const [i,phone] of phones.entries()) {
    // D-355: the phone shows a pause remote; the private strip returns on Resume.
    await phone.locator('.phone-game-page[data-paused="true"]').waitFor();
    // Only the host clock is mocked; the phone's crossfade needs real-time settling.
    assert.equal(await h.settleAnimations(phone), false, 'Phone pause transition must settle');
    // Preserve the settled screen even if the D-355 assertion below finds an app fault.
    await h.shot(`console-paused-667-phone${String(i+1)}`,phone);
    assert.equal(await phone.locator('.ka-private-panel:not(.ka-private-ghost)').count(), 0, 'D-355 pause replaces the game panel with the console remote');
  }
  await tvAction(h, leader, 'Resume');
  for (const phone of phones) { await h.until(() => phone.locator('.phone-game-page[data-paused="false"]').isVisible(), { label: 'Phone resume acknowledged', page: phone, timeoutMs: 15000 }); assert.equal(await h.settleAnimations(phone), false, 'Phone resume transition must settle'); assert.equal(await phone.locator('.ka-private-panel:not(.ka-private-ghost)').isVisible(), true, 'Private strip returns on Resume'); }
  await pressOnce(h, leader, leader.getByRole('button', { name: wrong[0], exact: true }),
    () => leader.getByText('Locked out', { exact: true }).isVisible(), `Leader answer: ${wrong[0]}`);
  await capture('locked-out');
  await pressOnce(h, guest, guest.getByRole('button', { name: wrong[1], exact: true }),
    () => leader.getByRole('button', { name: right, exact: true, disabled: false }).isVisible(), `Guest answer: ${wrong[1]}`);
  await capture('unlocked');
  await pressOnce(h, leader, leader.getByRole('button', { name: right, exact: true }),
    () => leader.getByText('Locked in', { exact: true }).isVisible(), `Leader right answer: ${right}`);
  await capture('locked-in');
  await h.host.clock.runFor(600);
  await leader.getByText('Right', { exact: true }).waitFor();
  await capture('right-reveal');
  await h.host.clock.runFor(4500);
  await h.host.locator('.rz-frame:not([data-reveal])').waitFor();
  await pressOnce(h, leader, leader.getByRole('button', { name: 'Skip', exact: true }),
    () => h.host.locator('.rz-frame[data-reveal]').isVisible(), 'Leader Skip reveal');
  await capture('leader-skip-reveal');
  await h.host.clock.runFor(4500);
  for (let round = 3; round <= 5; round++) {
    await leader.getByRole('button',{name:'Skip',exact:true}).waitFor();
    // Crossfade ghosts also carry the text; acknowledge on the live private display.
    await pressOnce(h, leader, leader.getByRole('button',{name:'Skip',exact:true}),
      () => leader.getByRole('region', { name: 'Private display' }).getByText('Skipped', { exact: true }).isVisible(), `Leader Skip round ${String(round)}`);
    await h.host.clock.runFor(4500);
    if (round === 5) {
      // D-355: the TV scoreboard offers Continue; the leader uses Circle.
      await h.until(() => canContinue(h), { label: 'TV scoreboard', timeoutMs: 15000 });
      await capture('scoreboard-continue');
      await tvAction(h, leader, 'Continue');
      await h.host.clock.runFor(100);
    }
  }
  await h.host.clock.resume();
  // Separate deterministic presentation case: four 40-character labels, same game
  // views, shell and placement as the paired flow; no live match state is changed.
  for (const phone of phones) await phone.route('**/phone-long-options.ts', async route => {
    const response = await route.fetch(); const source = await response.text();
    // Vite's TS transform may normalise quotes and whitespace. Preserve its marker.
    const marker = /\bdocument\s*\.\s*documentElement\s*\.\s*dataset\s*\.\s*rzReady\s*=\s*(['"])1\1\s*;/g;
    const matches = [...source.matchAll(marker)];
    const readyAt = source.indexOf('rzReady');
    const context = source.slice(Math.max(0, readyAt - 80), Math.max(0, readyAt - 80) + 200);
    assert.equal(matches.length, 1, `Fixture public-view observation seam: ${String(matches.length)} matches; context: ${context}`);
    await route.fulfill({ response, body: source.replace(marker, matched => "Reflect.set(window, 'uatRabakzPublic', () => rabakz.publicView(state));\n" + matched) });
  });
  const fixture = `/@fs${new URL('../../games/rabakz/dev/phone-long-options.html', import.meta.url).pathname}`;
  for (const [i, phone] of phones.entries()) {
    await phone.goto(`${h.origin}${fixture}?leader=${i === 0 ? '1' : '0'}`);
    await phone.waitForFunction(() => document.documentElement.dataset.rzReady === '1');
    await phone.locator('[data-part="answer"] button').first().waitFor();
    assert.equal(await phone.locator('[data-part="answer"] button').count(), 4);
    await phone.evaluate(() => document.fonts.ready);
  }
  await capture('four-longest-options');
  for (const phone of phones) assert.deepEqual(await phone.locator('[data-part="answer"] button > span').evaluateAll(longestFaults), [], 'Four longest options after capture');

  // Deterministic shipped-view stills supplement the paired gameplay flow.
  for (const state of ['scoreboard','over','waiting']) for (const [i,phone] of phones.entries()) {
    for (const [width,height] of [[667,375],[844,390]]) {
      assert.ok(width && height);
      await resizeViewport(phone, {width,height});
      await phone.goto(`${h.origin}${fixture}?leader=${i === 0 ? '1' : '0'}&state=${state}`);
      await phone.waitForFunction(() => document.documentElement.dataset.rzReady === '1');
      // D-349: derive both place and score from the fixture's public view.
      const view = await readRabakz(phone);
      const player = view.players.find(p => p.id === 'one'); assert.ok(player);
      const rank = 1 + view.players.filter(p => p.score > player.score).length;
      const tied = view.players.filter(p => p.score === player.score).length > 1;
      const place = `${tied ? '=' : ''}${String(rank)}${rank === 1 ? 'st' : rank === 2 ? 'nd' : rank === 3 ? 'rd' : 'th'}`;
      if (state === 'waiting') await phone.getByText('You join at the next question', { exact: true }).waitFor();
      else {
        const panel = phone.locator('.ka-private-panel:not(.ka-private-ghost)');
        await panel.getByText('Place', { exact: true }).waitFor();
        await panel.getByText(place, { exact: true }).waitFor();
        await panel.getByText('Score', { exact: true }).waitFor();
        await panel.getByText(String(player.score), { exact: true }).waitFor();
      }
      // This isolated game-layout fixture bypasses the console menu adapter deliberately.
      // Keep its game-level Continue assertion; the paired path above uses D-355 Circle.
      assert.equal(await phone.getByRole('button',{name:'Continue',exact:true}).count(),state === 'scoreboard' && i === 0 ? 1 : 0);
      await h.shot(`${state}-${String(width)}-phone${String(i+1)}`,phone);
    }
  }

}
