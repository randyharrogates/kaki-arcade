import { focusKeyboardStart } from '../../tools/uat/keyboard';
import { focusByKeyboard } from '../../tools/uat/keyboard-focus';
import { phonePickerHintCopy } from '../../tools/uat/picker-copy';
import { resizeViewport } from '../../tools/uat/viewport';
import { waitSettingsSettled, teamMatchStarted } from '../../tools/uat/tv-select';
import assert from 'node:assert/strict';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
/** PLAT-024 / CTRL-009. Run by the integrator with two phones. */
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function hostKeyboard(h) {
  assert.ok([2].includes(h.maxPhones), 'C-12 requires --phones 2; D-349 teams remain optional');
  /** @type {Error[]} */
  const appFaults = [];
  await h.createRoom();
  await resizeViewport(h.host, { width: 1920, height: 1080 });
  await h.host.goto(h.origin);
  // Wait for the page to draw before pressing keys; a key sent before then is lost.
  const hostLink = h.host.getByRole('link', { name: 'Host a game', exact: true });
  await hostLink.waitFor();
  // The link can draw a moment before its key listener attaches; retry like a person would.
  for (let i = 0; i < 20 && !(await h.host.evaluate(() => document.activeElement?.textContent === 'Host a game')); i++) {
    await h.host.keyboard.press('ArrowRight'); await h.host.waitForTimeout(100);
  }
  await h.host.waitForFunction(() => document.activeElement?.textContent === 'Host a game');
  await namedShot('01-host-landing-focus');
  await h.host.keyboard.press('Enter');
  await h.host.getByRole('main', { name: 'Host lobby' }).waitFor();
  await h.host.keyboard.press('ArrowRight');
  await h.host.getByText('J: join from this keyboard', { exact: true }).waitFor();
  await checkSafe();
  await namedShot('02-host-lobby-focus');
  await smallShot('18-host-lobby-720p');
  const seatsTop = await h.host.locator('.lobby .seats').evaluate(el => el.getBoundingClientRect().top);
  await h.host.evaluate(() => {
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [{ index: 0, mapping: 'standard', axes: [0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) }] });
    window.dispatchEvent(new Event('gamepadconnected'));
  });
  await h.host.getByText('Start on a game pad: join', { exact: true }).waitFor();
  await checkSafe(); await namedShot('13-host-lobby-pad-hint');
  assert.equal(await h.host.locator('.lobby .seats').evaluate(el => el.getBoundingClientRect().top), seatsTop, 'Pad connection does not move seats');
  await smallShot('19-host-lobby-pad-720p');
  await h.host.evaluate(() => { Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [] }); window.dispatchEvent(Object.assign(new Event('gamepaddisconnected'), { gamepad: { index: 0 } })); });
  await h.host.keyboard.press('Enter');
  assert.equal(await h.host.getByRole('main', { name: 'Host lobby' }).count(), 1);
  await h.host.keyboard.press('KeyJ');
  await h.host.getByText('Player 1', { exact: true }).waitFor();
  await h.host.getByText('L: leave', { exact: true }).waitFor();
  await checkSafe();
  await namedShot('11-host-lobby-hint-joined');
  // PP-001 / D-389: Ali Bomb needs seated phones before keyboard Start.
  for (const name of ['WWWWWWWWWWWW', 'Phone Two']) {
    const phone = await h.newPhone(); await h.openJoin(phone, name);
    await phone.getByRole('button', { name: 'Join', exact: true }).click();
    await h.waitSeated(phone, name);
  }
  const localSeatBeforeQuit = await h.host.locator('.lobby .seat[data-empty="false"]').filter({ has: h.host.locator('.nickname').filter({ hasText: /^Player 1$/ }) }).evaluate(el => ({ seat: el.querySelector('.seat-number')?.textContent, name: el.querySelector('.nickname')?.textContent, leader: el.querySelector('.leader')?.textContent }));
  /** @param {string} name */
  async function activate(name) {
    /** @type {Record<string, string>} */
    const keys = { 'Pick a game': 'Enter', Next: 'ArrowRight', Previous: 'ArrowLeft', Select: 'Enter', Start: 'Enter', Back: 'Escape', 'Teams off': 'KeyT' };
    if (name === 'Start' && await h.host.locator('.game-tile[data-expanded="true"]').count()) await waitSettingsSettled(h);
    if (name === 'Start' && await h.host.locator('.game-tile[data-expanded="true"]').count()) await focusKeyboardStart(h.host);
    if (name === 'Start' && await h.host.locator('.team-screen').count()) {
      for (let i = 0; i < 12 && !await h.host.locator('.team-screen footer button[data-focused="true"]').count(); i++) {
        const before = await h.host.locator('.team-player[data-focused="true"]').getAttribute('data-seat');
        await h.host.keyboard.press('ArrowDown');
        await h.until(async () => await h.host.locator('.team-screen footer button[data-focused="true"]').count() === 1 || await h.host.locator('.team-player[data-focused="true"]').getAttribute('data-seat') !== before, { label: 'Keyboard focuses team Start', timeoutMs: 1800 });
      }
      await h.host.keyboard.press('Enter');
      await h.until(() => teamMatchStarted(h), { label: 'Keyboard starts team match', timeoutMs: 15000 }); return;
    }
    const key = keys[name];
    if (key && !(name === 'Start' && await h.host.getByRole('main', { name: 'Team setup' }).count())) {
      await h.host.keyboard.press(key); await h.host.waitForTimeout(600); return;
    }
    const target = h.host.getByRole('button', { name, exact: true }).first();
    await focusByKeyboard(h.host, target);
    assert.ok(await target.evaluate(el => el === document.activeElement), `Keyboard focuses ${name}`);
    await h.host.keyboard.press('Enter');
  }
  /** Navigate with real keys, identifying the tile rather than relying on order.
   * @param {string} id */
  async function selectGame(id) {
    await h.host.getByRole('main', { name: 'Game picker', exact: true }).waitFor();
    const tile = h.host.locator(`[data-game="${id}"][data-focused="true"]`);
    for (let i = 0; i < 4 && !await tile.count(); i++) await activate('Next');
    assert.equal(await tile.count(), 1, `Keyboard focuses ${id}`);
    await activate('Select');
    await h.host.locator(`[data-game="${id}"][data-expanded="true"]`).waitFor();
    assert.equal(await h.host.locator('[data-expanded="true"]').getAttribute('data-game'), id, 'Chosen game before Start');
  }
  await activate('Pick a game');
  await h.host.getByRole('main', { name: 'Game picker' }).waitFor();
  await h.host.keyboard.press('ArrowRight');
  await checkSafe();
  await namedShot('03-host-picker-focus');
  await smallShot('20-host-picker-720p');
  await activate('Select');
  await h.host.waitForTimeout(600);
  // D-231/D-282: round 7 seats both phones before Start, so the first phone leads.
  // D-230: Ali Bomb's local seat watches; D-287's local picker mapping does not change this.
  await h.host.getByRole('heading', { name: 'WWWWWWWWWWWW starts with ○', exact: true }).waitFor();
  const pickerSource = await readFile(new URL('../../apps/web/src/picker-route.tsx', import.meta.url), 'utf8');
  // CSS span + span::before draws the separator; textContent omits generated content.
  assert.deepEqual(await h.host.locator('.picker-screen .host-hints > span').allTextContents(), phonePickerHintCopy(pickerSource, true));
  await checkSafe();
  await namedShot('10-host-picker-heading');
  await activate('Start');
  // D-355: Ali Bomb has a production renderer, replacing the old placeholder.
  await h.host.locator('.pp-table[data-phase="memorise"]').waitFor();
  await namedShot('05-host-keyboard-start');
  await h.host.keyboard.press('Escape');
  await h.host.waitForFunction(() => document.activeElement?.textContent === 'Resume');
  assert.equal(await h.host.evaluate(() => document.activeElement?.textContent), 'Resume');
  await checkSafe();
  await namedShot('06-host-pause-panel');
  await activate('Quit to picker');
  await h.host.getByRole('main', { name: 'Game picker', exact: true }).waitFor();
  await activate('Back');
  await h.host.getByRole('main', { name: 'Host lobby' }).waitFor();
  const firstSeat = h.host.locator('.incoming .seat').first();
  assert.match((await firstSeat.textContent()) ?? '', /Player 1/);
  assert.match((await h.hostSeat('WWWWWWWWWWWW').textContent()) ?? '', /Leader/, 'The first phone retains leadership');
  assert.deepEqual(await firstSeat.evaluate(el => ({ seat: el.querySelector('.seat-number')?.textContent, name: el.querySelector('.nickname')?.textContent, leader: el.querySelector('.leader')?.textContent })), localSeatBeforeQuit, 'Quit preserves the same local seat and leadership');
  await namedShot('12-host-quit-keeps-seat');
  await h.host.keyboard.press('KeyJ');
  assert.equal(await h.host.locator('.seat[data-empty="false"]').count(), 3);
  await namedShot('07-host-local-and-two-phones');
  await h.host.keyboard.press('KeyJ');
  await activate('Pick a game'); await activate('Select'); await activate('Start');
  // D-355: Ali Bomb has a production renderer, replacing the old placeholder.
  await h.host.locator('.pp-table[data-phase="memorise"]').waitFor();
  await h.host.keyboard.press('Escape'); await activate('Quit to picker');
  await activate('Back');
  await h.host.keyboard.press('KeyL');
  await h.host.evaluate(() => {
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [{ index: 0, mapping: 'standard', axes: [0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) }] });
    window.dispatchEvent(new Event('gamepadconnected'));
  });
  await h.host.locator('.lobby header[data-crowded="true"]').waitFor();
  await checkSafe(); await namedShot('23-host-lobby-crowded-1080p');
  await smallShot('24-host-lobby-crowded-720p');
  await h.host.evaluate(() => { Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [] }); window.dispatchEvent(Object.assign(new Event('gamepaddisconnected'), { gamepad: { index: 0 } })); });
  await activate('Pick a game'); await activate('Select');
  await h.host.getByRole('heading', { name: 'WWWWWWWWWWWW starts with ○', exact: true }).waitFor();
  await checkSafe(); await namedShot('14-host-picker-long-name');
  await activate('Back'); await activate('Back');
  await h.host.keyboard.press('KeyJ');
  if (h.maxPhones === 8) {
    await h.host.keyboard.press('KeyL');
    for (let i = 2; i < 8; i++) {
      const phone = await h.newPhone(); await h.openJoin(phone, `Phone ${String(i + 1)}`);
      await phone.getByRole('button', { name: 'Join', exact: true }).click(); await h.waitSeated(phone, `Phone ${String(i + 1)}`);
    }
    await activate('Pick a game');
    await selectGame('rabakz');
    await checkSafe(); await namedShot('21-host-start-8-wide-1080p');
    await smallShot('22-host-start-8-wide-720p');
    await activate('Teams off'); await activate('Start');
    await h.host.getByRole('main', { name: 'Team setup' }).waitFor();
    // C-37c / D-355: phone leadership retains controller hints after keyboard use.
    assert.equal(await h.host.locator('.team-screen footer [role="status"]').innerText(), 'Stick: move · WWWWWWWWWWWW: D-pad selects player · ○ pick / drop / Start · × back');
    assert.equal(await h.host.locator('.team-keyboard-hints').count(), 0);
    await h.host.keyboard.press('ArrowRight'); await checkSafe(); await namedShot('07-host-team-setup-8');
    await activate('Start');
  } else {
    await activate('Pick a game');
    await selectGame('tabao-rush'); await activate('Start');
    await h.host.locator('.tr-level-select:not([hidden])').waitFor();
    // Observe the settled route without scrolling, focusing or rewriting its layout.
    await h.host.waitForTimeout(15000);
    const geometry = await h.host.locator('.tr-level-select').evaluate(screen => {
      const rect = (/** @type {Element} */ el) => { const r = el.getBoundingClientRect(); return { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
      const ancestors = [];
      for (let el = /** @type {Element | null} */ (screen); el; el = el.parentElement) {
        const css = getComputedStyle(el);
        ancestors.push({ tag: el.tagName, className: el.getAttribute('class'), rect: rect(el), scrollTop: el.scrollTop, scrollLeft: el.scrollLeft, transform: css.transform, overflow: css.overflow });
      }
      const header = screen.querySelector('header');
      const cards = Array.from(screen.querySelectorAll('.tr-level-card')).map(rect);
      return { screen: rect(screen), header: header ? rect(header) : null, firstCard: cards[0], cards, ancestors,
        documentScrollTop: document.scrollingElement?.scrollTop, documentScrollLeft: document.scrollingElement?.scrollLeft,
        transform: getComputedStyle(screen).transform, activeElement: document.activeElement?.outerHTML };
    });
    await writeFile(join(h.evidence, 'level-select-geometry.json'), JSON.stringify(geometry, null, 2) + '\n');
    await namedShot('25-host-keyboard-level-select-geometry');
    try {
      assert.ok(geometry.header && geometry.header.top >= 0 && geometry.header.top <= 89 && geometry.cards.length === 8 &&
        geometry.cards.every(r => r.top >= 0 && r.bottom <= 1080 && r.left >= 0 && r.right <= 1920),
      `APP FAULT: keyboard level select header must be within 89 px and all eight cards inside 1920×1080: ${JSON.stringify(geometry)}`);
    } catch (error) { appFaults.push(error instanceof Error ? error : new Error(String(error))); }
    // The first phone leads this route, so the host keyboard opens pause.
    await h.host.keyboard.press('Escape');
    await h.host.waitForFunction(() => document.activeElement?.textContent === 'Resume');
    await activate('Quit to picker');
    await selectGame('rabakz'); await activate('Start');
  }
  let clockInstalled = false;
  await finishRound();
  await h.host.keyboard.press('Enter');
  await h.host.getByRole('main', { name: 'Results', exact: true }).waitFor();
  await h.host.waitForTimeout(600);
  await h.host.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); });
  await h.host.keyboard.press('Enter');
  // Play again starts immediately, or restores team setup before starting.
  await h.host.locator('.rz-question, .team-screen').first().waitFor();
  if (await h.host.getByRole('main', { name: 'Team setup' }).count()) await activate('Start');
  await finishRound();
  for (const phone of h.phones) await phone.close();
  await h.host.waitForTimeout(11000);
  await namedShot('16-host-host-before-results-enter');
  await h.host.keyboard.press('Enter');
  await h.host.getByRole('main', { name: 'Results', exact: true }).waitFor();
  await h.host.waitForTimeout(600);
  await namedShot('09-host-results-no-leader');
  await h.host.keyboard.press('ArrowRight');
  await checkSafe(); await namedShot('08-host-results-keys');
  await h.host.keyboard.press('Escape');
  await h.host.getByRole('main', { name: 'Game picker', exact: true }).waitFor();
  if (appFaults.length) throw new AggregateError(appFaults, `C-12 app faults; remaining keyboard checks completed:\n${appFaults.map((fault, index) => `${String(index + 1)}. ${fault.message}`).join('\n')}`);
  async function finishRound() {
    await h.host.locator('.rz-question').waitFor();
    if (!clockInstalled) { await h.host.clock.install(); clockInstalled = true; }
    for (let second = 0; second < 400; second++) {
      await h.host.clock.runFor(1000);
      if (await h.host.locator('.game-final-hint').count()) break;
    }
    await h.host.clock.resume();
  }
  /** @param {string} name */
  async function smallShot(name) {
    await resizeViewport(h.host, { width: 1280, height: 720 });
    await h.host.waitForTimeout(600); await checkSafe(); await namedShot(name);
    await resizeViewport(h.host, { width: 1920, height: 1080 }); await h.host.waitForTimeout(600);
  }
  /** @param {string} name */
  async function namedShot(name) {
    const { file } = await h.shot(name);
    const target = `${name}.jpg`;
    await rename(join(h.evidence, file), join(h.evidence, target));
    h.screenshots[h.screenshots.indexOf(file)] = target;
    const state = h.shotStates.find(shot => shot.file === file);
    if (state) state.file = target;
  }
  async function checkSafe() {
    // The heading's drawn text and the subtitle under it must not touch (round 10 found them overlapping).
    const clash = await h.host.evaluate(() => {
      const header = document.querySelector('.picker-screen header .incoming'); if (!header) return '';
      const heading = header.querySelector('h1'), sub = header.querySelector('p:not(.host-hints):not(.host-pad-hint)');
      if (!heading || !sub?.textContent.trim()) return '';
      const range = (/** @type {Node} */ node) => { const r = document.createRange(); r.selectNodeContents(node); return r.getBoundingClientRect(); };
      const a = range(heading), b = range(sub);
      const stage = document.querySelector('.picker-stage');
      const gap = 21 * Math.min(innerWidth / 1920, innerHeight / 1080);
      if (stage && b.bottom + gap > stage.getBoundingClientRect().top + 0.5) return 'subtitle is within 21 scaled px of the stage';
      return a.bottom > b.top + 0.5 && a.left < b.right && a.right > b.left ? `heading ${String(Math.round(a.top))}–${String(Math.round(a.bottom))} overlaps subtitle ${String(Math.round(b.top))}–${String(Math.round(b.bottom))}` : '';
    });
    assert.equal(clash, '', 'Picker heading and subtitle must not overlap');
    const violations = await h.host.evaluate(() => {
      const seats = Array.from(document.querySelectorAll('.incoming .seat, .incoming .team-player')).map(el => el.getBoundingClientRect());
      return Array.from(document.querySelectorAll('.lobby .seat, .lobby .join-panel, .lobby header h1, .picker-screen header h1, .picker-screen .player-count, .host-hints span, .team-keyboard-hints span, .results-hints > span, .results-keyboard, .host-pause section, .host-pause button')).flatMap(el => {
        const textRange = document.createRange(); textRange.selectNodeContents(el);
        // A heading is measured by its drawn letters: the text box includes the font's space above the
        // tallest glyph, so move its top down to the ink using the font's own metrics.
        const ink = (/** @type {Element} */ node, /** @type {DOMRect} */ box) => {
          const style = getComputedStyle(node); const ctx = document.createElement('canvas').getContext('2d');
          if (!ctx) return box;
          ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          const m = ctx.measureText(node.textContent);
          const scaleY = box.height / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent || box.height);
          return new DOMRect(box.left, box.top + (m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) * scaleY, box.width, box.height);
        };
        const r = el.matches('header h1') ? ink(el, textRange.getBoundingClientRect()) : el.getBoundingClientRect();
        if (!r.width || el.closest('.outgoing')) return [];
        const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
        // The TV stage is laid out at 1920 × 1080 and scaled, so design distances scale with it.
        const margin = 55 * scale; const gap = 21 * scale;
        const outside = r.left < margin - 0.5 || r.top < margin - 0.5 || r.right > innerWidth - margin + 0.5 || r.bottom > innerHeight - margin + 0.5;
        const content = el.closest('.lobby, .picker-screen')?.querySelectorAll('header h1, header p:not(.host-hints):not(.host-pad-hint), header .ka-chip, header .player-count, .join-panel, .picker-stage');
        // Measure what is drawn: text elements by their text, not by a box that may span the header.
        const drawn = (/** @type {Element} */ node) => { if (node.matches('header h1, header p')) { const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect(); } return node.getBoundingClientRect(); };
        const startHeader = el.closest('.picker-screen header[data-start="true"]');
        const tooClose = el.matches('.host-pad-hint, .host-hints span') && Array.from(content ?? []).some(node => {
          const s = drawn(node);
          const clearance = startHeader && node.matches('h1, .player-count') ? 0 : gap;
          return s.width && !node.closest('.outgoing') && r.left < s.right + clearance && r.right > s.left - clearance && r.top < s.bottom + clearance && r.bottom > s.top - clearance;
        });
        const overlap = !el.matches('.seat, .join-panel') && seats.some(s => r.left < s.right && r.right > s.left && r.top < s.bottom + gap && r.bottom > s.top - gap);
        const near = Array.from(content ?? []).find(node => { const s = drawn(node); return s.width && !node.closest('.outgoing') && r.left < s.right + gap && r.right > s.left - gap && r.top < s.bottom + gap && r.bottom > s.top - gap; });
        const headingCrowded = el.matches('.picker-screen header h1') && Array.from(el.closest('header')?.querySelectorAll(startHeader ? '.host-hints span, .player-count' : '.host-hints, .player-count') ?? []).some(node => startHeader ? drawn(el).bottom > node.getBoundingClientRect().top : r.right + gap > node.getBoundingClientRect().left);
        const rowOverlap = !!startHeader && el.matches('.host-hints span, .player-count') && Array.from(startHeader.querySelectorAll('.host-hints span, .player-count')).some(node => {
          if (node === el) return false;
          const s = node.getBoundingClientRect();
          return r.left < s.right && r.right > s.left && r.top < s.bottom && r.bottom > s.top;
        });
        const why = outside ? 'outside the 55 px margin' : overlap ? 'within 21 px of a seat' : rowOverlap ? 'rowOverlap: start hint/count boxes intersect' : headingCrowded ? 'heading crowds start controls' : near ? `within 21 px of ${near.className || near.tagName} (hint ${String(Math.round(r.top))}–${String(Math.round(r.bottom))}, it ${String(Math.round(drawn(near).top))}–${String(Math.round(drawn(near).bottom))})` : '';
        return outside || overlap || tooClose || headingCrowded || rowOverlap ? [`${el.textContent}: ${why}`] : [];
      });
    });
    if (violations.length) await h.shot('unsafe-hints');
    assert.deepEqual(violations, [], 'Hints and pause panel stay within safe area and clear of seats');
  }
}
