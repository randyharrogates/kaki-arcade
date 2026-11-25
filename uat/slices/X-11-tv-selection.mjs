import { remoteControl, remoteStep } from '../../tools/uat/tv-select.js';
import { prepareLobbyUtility } from '../../tools/uat/controller';
import { until as waitFor } from '../../tools/uat/helpers';
import { postconditions } from '../../tools/uat/postconditions';
const geometryModule = `/@fs${new URL('../../tools/uat/hit-box.ts', import.meta.url).pathname}`;
import { tvAction } from '../../tools/uat/tv-select';
import { waitSettingsSettled, remotePress, focusedMarkerSeat } from '../../tools/uat/tv-select';
import { keyboardTeamsBundle } from '../../tools/uat/presentation.mjs';
import { joinKeyboard } from '../../tools/uat/keyboard';
import { resizeViewport } from '../../tools/uat/viewport';
import { sampleRoomCodeResize } from '../../tools/uat/room-code-visibility';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { decodePhoneFrame } from '../../packages/protocol/src/wire';
import { setTimeout as delay } from 'node:timers/promises';
import { chooseLevel, stick, view as cookView } from './T-17-one-level.mjs';

// Source contracts: phone-route.tsx:213 mounts ControllerShell; :217 renders the
// container and LayoutEngine. The kit owns their actual rendered class/attribute
// strings (shell.ts:33,46; layout-renderer.ts:61,450), not apps/web.
const settleSelectors = {
  shell: '.ka-controller-shell', prompt: '.ka-controller-portrait',
  container: '.phone-game-controls', engine: '.ka-layout-engine', ghost: '.ka-layout-ghost',
  selection: 'data-selection-remote',
};
/** @type {[string, string[]][]} */
const settleSources = [
  ['apps/web/src/phone-route.tsx', ['phone-game-controls', 'ControllerShell', 'LayoutEngine', 'selectionRemote']],
  ['packages/controller-kit/src/shell.ts', [settleSelectors.shell.slice(1), settleSelectors.prompt.slice(1), settleSelectors.selection]],
  ['packages/controller-kit/src/layout-renderer.ts', [settleSelectors.engine.slice(1), settleSelectors.ghost.slice(1)]],
];
for (const [file, tokens] of settleSources) {
  const source = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
  for (const token of tokens) assert.ok(source.includes(token),
    `X-11 settle selector source contract: ${JSON.stringify(token)} missing from ${file}; update the selector from the rendered source before running UAT`);
}

/** @typedef {import('playwright').Page} Page */
/** @typedef {import('playwright').Locator} Locator */
/** @typedef {'Up'|'Down'|'Left'|'Right'|'Circle'|'Cross'} Key */
const landscape = { width: 844, height: 390 };
const portrait = { width: 390, height: 844 };
const tv = { width: 1920, height: 1080 };
const sizes = [{ width: 667, height: 375 }, landscape, { width: 932, height: 430 }, portrait];

/** Batch D-355/359/362/375/376/377. Eight reusable phone contexts, seeded real rooms.
 * Integrator: KAKI_PORT_WEB=6810 KAKI_PORT_SIGNAL=6811 KAKI_PORT_UAT=6812
 * pnpm uat -- X-11-tv-selection --out round-1 --timeout-min 25 --max-mb 64
 * Every failed independent step is retained; the aggregate fails after the last step.
 * Keyboard Teams and watcher rail are labelled production-renderer presentation fixtures.
 * C-38 is explicitly blocked: no browser control changes room assignments during play.
 * @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function tvSelection(h) {
  /** @type {Error[]} */ const appFaults = [];
  const check = postconditions(h, appFaults);
  assert.equal(h.maxPhones, 8, 'X-11 requires the default eight phones');
  /** @type {Page[]} */ const phones = [];
  /** @type {string[]} */ const failures = [];
  let resizeFailureCaptured = false;
  let installed = false;
  let matchReady = false;
  /** @type {import('../../games/tabao-rush/host/model.ts').View | undefined} */
  let watcherSnapshot;
  /** @type {string[]} */ let watcherPortraits = [];
  /** @param {string} label @param {() => Promise<void>} action @param {number} [timeout] */
  async function step(label, action, timeout = 120000) {
    // Keep earlier failures in the final evidence, but only assess this step's errors here.
    resizeFailureCaptured = false;
    const previousErrors = h.errors.splice(0);
    try { await h.step(label, action, timeout); }
    catch (error) { failures.push(`${label}: ${error instanceof Error ? error.message : String(error)}`);
      // Closing failed pages cancels outstanding Playwright work before the next
      // independent room. A deadline alone cannot cancel its action promise.
      await Promise.allSettled([h.host, ...phones].map(page => page.context().close()));
      phones.length = 0; h.phones.length = 0; installed = false; matchReady = false;
      await h.init();
    }
    finally { h.errors.unshift(...previousErrors); }
  }
  /** @param {() => Promise<boolean>} predicate @param {string} label @param {number} [timeoutMs] */
  const until = (predicate, label, timeoutMs = 15000) => h.until(predicate, { label, timeoutMs });
  /** @param {Locator} locator */
  const visible = async locator => await locator.count() === 1 && await locator.isVisible();
  /** @param {Page} page @param {Key} key */
  function control(page, key) {
    return remoteControl(page, key);
  }
  /** Retry only after waiting for an authoritative effect. No retries for negative checks.
   * @param {Page} page @param {Key} key @param {() => Promise<boolean>} done @param {string} label @param {import('../../tools/uat/tv-select').RemoteEffect} effect */
  async function press(page, key, done, label, effect) {
    await remotePress(h, page, key, done, label, effect);
  }
  /** Game picker presses also acknowledge the host before retrying.
   * @param {Page} page @param {'circle'|'cross'} face @param {() => Promise<boolean>} done @param {string} label */
  async function cookPress(page, face, done, label) {
    for (let attempt = 0; attempt < 5; attempt++) {
      if (await done()) return;
      const button = page.locator(`.ka-layout-engine:not(.ka-layout-ghost) [data-part="${face}"] button`);
      await until(() => visible(button), `${label}: remote mounted`);
      await button.click();
      try { await until(done, label, 1800); return; }
      catch (error) { if (!(error instanceof Error) || !error.message.includes('phase wait timed out')) throw error; }
    }
    assert.ok(await done(), label);
  }
  /** Bounded wire buffer only: no host frame observer or passing-path evidence writes.
   * Installed before the first cook flick; original send/throw semantics are preserved.
   * @param {Page} phone */
  async function watchCookSends(phone) {
    await phone.evaluate(() => {
      if (Reflect.has(window, '__x32CookSends')) return;
      /** @type {{at:number,bytes:number[]}[]} */ const entries = [];
      Reflect.set(window, '__x32CookSends', entries);
      const now = performance.now.bind(performance), epoch = performance.timeOrigin;
      // eslint-disable-next-line @typescript-eslint/unbound-method
      const send = RTCDataChannel.prototype.send;
      RTCDataChannel.prototype.send = /** @param {string | Blob | ArrayBuffer | ArrayBufferView} data */ function(data) {
        const at = epoch + now();
        Reflect.apply(send, this, [data]);
        if (data instanceof ArrayBuffer || ArrayBuffer.isView(data)) {
          const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
          entries.push({ at, bytes: Array.from(bytes) });
          if (entries.length > 200) entries.shift();
        }
      };
    });
  }
  /** @type {{x:number,y:number,at:number,releasedAt?:number}[]} */ let cookFlicks = [];
  let cookGoal = -1, cookFailureSequence = 0;
  /** Failure only: snapshot before the outer step closes pages. Retain the wait's error.
   * @param {unknown} cause @param {number} seat @param {string} label */
  async function cookFailure(cause, seat, label) {
    const name = `cook-move-failure-${String(++cookFailureSequence)}`;
    /** @type {Record<string,unknown>} */
    const diagnostic = { label, seat: seat + 1, targetTile: cookGoal, tileNumbering: 'zero-based, matching cookTarget',
      capturedAt: Date.now(), flickCount: cookFlicks.length,
      flicks: cookFlicks.map(flick => ({ ...flick, direction: flick.x < 0 ? 'Left' : flick.x > 0 ? 'Right' : flick.y < 0 ? 'Up' : 'Down' })),
      hostReceived: 'Unavailable: __kakiSoakControlReceipt exposes accepted control held state, sequence and timestamp, but no axes or button mask. __kakiSoak exposes simulation step frames, not decoded transport receipts.' };
    const captureErrors = [];
    try {
      // No animation settlement: preserve the TV at the failed wait.
      await h.shot(name, h.host, undefined, false);
      diagnostic.tvStill = h.screenshots.at(-1);
    } catch (error) { captureErrors.push(`TV still: ${String(error)}`); }
    try {
      const view = await cookView(h.host);
      diagnostic.seats = view.players.map(player => ({ seat: player.seat, player: player.id,
        cursorTile: (() => { const pick = view.picks?.find(pick => pick.player === player.id); return pick?.cursor ?? pick?.head ?? null; })(),
        pick: view.picks?.find(pick => pick.player === player.id) ?? null }));
    } catch (error) { captureErrors.push(`Host public view: ${String(error)}`); }
    try {
      const phone = phones[0]; assert.ok(phone);
      const entries = await phone.evaluate(() => { const sent = /** @type {unknown} */ (Reflect.get(window, '__x32CookSends')); return /** @type {{at:number,bytes:number[]}[]} */ (sent ?? []); });
      diagnostic.seat1Sent = entries.flatMap(entry => {
        const decoded = decodePhoneFrame(Uint8Array.from(entry.bytes));
        return decoded.ok && decoded.value.kind === 'input' ? [{ at: entry.at, ...decoded.value.input }] : [];
      }).slice(-20);
    } catch (error) { captureErrors.push(`Seat 1 sent inputs: ${String(error)}`); }
    diagnostic.captureErrors = captureErrors;
    try { await writeFile(join(h.evidence, `${name}.json`), JSON.stringify(diagnostic) + '\n'); }
    catch (error) { captureErrors.push(`Diagnostic JSON: ${String(error)}`); }
    const detail = JSON.stringify(diagnostic);
    throw new Error(`${cause instanceof Error ? cause.message : String(cause)}; ${name}.json: ${detail}`, { cause });
  }
  /** One flick, released before polling the host: picker repeats after 12 steps.
   * Never hold through an until poll (which can advance the TV by 100 ms).
   * @param {Page} phone @param {number} seat @param {number} x @param {number} y
   * @param {() => Promise<boolean>} done @param {string} label */
  async function cookMove(phone, seat, x, y, done, label) {
    await watchCookSends(leader());
    const part = phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="move"] .ka-stick');
    await until(() => visible(part), `${label}: live move stick`);
    const box = await part.boundingBox(); assert.ok(box);
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    await phone.mouse.move(cx, cy); await phone.mouse.down();
    const flick = { x, y, at: Date.now(), releasedAt: 0 }; cookFlicks.push(flick);
    try {
      await phone.mouse.move(cx + x * 89, cy + y * 89);
      await delay(80);
    } finally { await phone.mouse.up(); flick.releasedAt = Date.now(); }
    try {
      await until(done, `${label}: seat ${String(seat + 1)} after flick`);
      await until(async () => (await cookView(h.host)).picks?.[seat]?.direction === 0, `${label}: neutral acknowledged`);
    } catch (cause) { await cookFailure(cause, seat, label); }
  }
  /** Reach a specific grid tile, releasing and checking each cardinal leg.
   * @param {Page} phone @param {number} seat @param {number} target */
  async function cookTarget(phone, seat, target) {
    assert.ok(Number.isInteger(target) && target >= 0 && target < 8, 'cook grid target');
    cookGoal = target; cookFlicks = [];
    await watchCookSends(leader());
    for (const axis of ['row', 'column', 'column', 'column']) {
      const cursor = (await cookView(h.host)).picks?.[seat]?.cursor;
      assert.ok(cursor !== undefined && cursor < 8, 'seat starts on cook grid');
      const next = axis === 'row' ? Math.floor(target / 4) * 4 + cursor % 4 : cursor + Math.sign(target - cursor);
      if (cursor === next) continue;
      const x = axis === 'column' ? Math.sign(next - cursor) : 0;
      const y = axis === 'row' ? Math.sign(next - cursor) : 0;
      await cookMove(phone, seat, x, y, async () => (await cookView(h.host)).picks?.[seat]?.cursor === next, `reach cook tile ${String(next)}`);
      assert.equal((await cookView(h.host)).picks?.[seat]?.cursor, next, 'exact tile retained after neutral');
    }
    assert.equal((await cookView(h.host)).picks?.[seat]?.cursor, target, 'seat on intended cook');
  }
  /** ResizeObserver/Preact need frames even when the phone clock is paused.
   * D-437: collect settlement failure, then retain all original fit assertions.
   * @param {Page} phone @param {{width:number,height:number}} size */
  async function resizePhone(phone, size) {
    await resizeViewport(phone, size);
    const label = `X-11 phone resize settled ${String(size.width)}x${String(size.height)}`;
    /** @type {unknown} */ let geometry;
    let previous = '';
    try {
      await waitFor(phone, async () => {
        await phone.clock.runFor(50);
        const measured = await phone.evaluate(({ size, selectors }) => {
          /** @param {Element | null} el */
          const box = el => {
            const rect = el?.getBoundingClientRect();
            return rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height } : null;
          };
          /** @param {Element} el */
          const visible = el => {
            const css = getComputedStyle(el), rect = el.getBoundingClientRect();
            return css.display !== 'none' && css.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
          };
          const root = document.body;
          // The kit renders the prompt in every shell; portrait CSS shows it
          // only for non-selection remotes. Hidden shells (waiting screens) do
          // not present a rotate-only screen.
          const shell = document.querySelector(selectors.shell);
          const prompt = shell?.querySelector(selectors.prompt);
          const controls = shell?.querySelector(selectors.container);
          const rotateOnly = matchMedia('(orientation: portrait)').matches && !!shell && visible(shell) &&
            shell.getAttribute(selectors.selection) !== 'true';
          const engines = [...document.querySelectorAll(`${selectors.engine}:not(${selectors.ghost})`)]
            .filter(visible).map(el => {
              const area = el.closest(selectors.container);
              const css = getComputedStyle(el);
              const rect = area?.getBoundingClientRect();
              // D-328 may scale painted bounds: measured CSS dimensions must
              // match the engine's own controls container (rounds 96/97).
              return { box: box(el), controls: box(area), width: parseFloat(css.width), height: parseFloat(css.height),
                matches: !!rect && Math.abs(parseFloat(css.width) - rect.width) < 0.1 &&
                  Math.abs(parseFloat(css.height) - rect.height) < 0.1 };
            });
          return { viewport: { width: innerWidth, height: innerHeight }, root: box(root), engines, rotateOnly,
            matches: innerWidth === size.width && innerHeight === size.height &&
              engines.every(engine => engine.matches) &&
              (!rotateOnly || (!!prompt && visible(prompt) && (!controls || !visible(controls)))) };
        }, { size, selectors: settleSelectors });
        geometry = measured;
        const signature = JSON.stringify(measured);
        const settled = measured.matches && signature === previous;
        previous = signature;
        return settled;
      }, { label: 'phone viewport and layout stable across two 50 ms polls', timeoutMs: 15000 });
    } catch (cause) {
      const error = new Error(`Controller resize ${JSON.stringify(size)} did not settle: ${JSON.stringify(geometry)}`, { cause });
      if (!resizeFailureCaptured) {
        resizeFailureCaptured = true;
        await check(label, () => { throw error; });
      } else {
        // Preserve every independent failure without another full-browser still set.
        appFaults.push(new Error(`${label}: ${error.message}`, { cause: error }));
        assert.ok(h.activeStep, 'resize failure belongs to a step');
        h.softFailures.push({ label, step: h.activeStep, error: error.stack ?? error.message, screenshots: [] });
      }
    }
  }

  /** @param {Page} page @param {string} name @param {'remote'|'rotate'} mode */
  async function shotPhone(page, name, mode) {
    assert.equal(await page.locator('.ka-controller-shell').getAttribute('data-selection-remote'), mode === 'remote' ? 'true' : null, `${name}: expected ${mode} mode`);
    if (mode === 'rotate' && (page.viewportSize()?.height ?? 0) > (page.viewportSize()?.width ?? 0)) {
      assert.ok(await visible(page.locator('.ka-controller-portrait')), 'D-454 portrait rotate prompt');
      assert.equal(await page.locator('.phone-game-controls button:visible').count(), 0);
    } else await until(async () => await page.locator('.ka-layout-engine[data-fits="false"]').count() === 0, `${name}: controller fit`);
    await h.shot(name, page);
  }
  /** @param {Page} page @param {string} state @param {readonly {width:number,height:number}[]} matrix @param {'remote'|'rotate'} mode */
  async function matrix(page, state, matrix, mode) {
    for (const size of matrix) {
      await resizePhone(page, size);
      await until(async () => await page.evaluate(height => Math.abs((document.querySelector('.phone-game-page, .phone-page')?.getBoundingClientRect().height ?? 0) - height) < 2, size.height), `${state}: rotation layout`);
      await shotPhone(page, `${state}-${String(size.width)}x${String(size.height)}`, mode);
    }
    await resizePhone(page, landscape);
  }
  /** D-407: include transparent ::after targets; measure labels separately.
   * @param {Page} phone */
  async function targetsFit(phone) {
    const bad = await phone.locator('.phone-game-page button').evaluateAll(async (nodes, path) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite source import; helper contract is type-checked.
      const helpers = /** @type {typeof import('../../tools/uat/hit-box')} */ (/** @type {unknown} */ (await import(path)));
      return nodes.flatMap(node => {
        if (!node.getBoundingClientRect().width) return [];
        const box = helpers.hitBox(node), header = !!node.closest('.ka-controller-header');
        return box.width >= (header ? 89 : 55) - 1 && box.height >= (header ? 68 : 55) - 1 &&
          box.left >= -1 && box.top >= -1 && box.right <= innerWidth + 1 && box.bottom <= innerHeight + 1 && !helpers.labelClipped(node)
          ? [] : [{ label: node.textContent, box }];
      });
    }, geometryModule);
    await check('X-11-tv-selection post-condition 99', () => { assert.deepEqual(bad, [], 'remote targets and labels fit after rotation'); });
  }
  /** Fresh room, clearing reconnect storage on every reused phone. @param {number} count */
  async function room(count) {
    if (!installed) { await h.host.clock.install(); installed = true; }
    // Room navigation and UI waits use a running clock; only phase traversal pauses it.
    await h.host.clock.resume();
    for (const phone of phones) { await phone.clock.resume(); await h.resetPhone(phone); await phone.goto('about:blank'); }
    await resizeViewport(h.host, tv);
    await h.newRoom();
    // Same narrow seed override as R-06/R-13; transport's larger entropy buffers stay real.
    await h.host.evaluate(() => {
      const random = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = array => {
        if (array instanceof Uint32Array && array.length === 1) { array[0] = 808; return array; }
        return random(array);
      };
    });
    for (let i = 0; i < Math.max(count, phones.length); i++) {
      const phone = phones[i] ?? await h.newPhone();
      if (!phones[i]) phones.push(phone);
      await h.resetPhone(phone);
      if (i >= count) continue;
      await resizePhone(phone, landscape);
      const name = i === 0 ? 'WWWWWWWWWWWW' : `Player ${String(i + 1)}`;
      await h.openJoin(phone, name);
      await phone.getByRole('button', { name: 'Join', exact: true }).click();
      await h.waitSeated(phone, name);
    }
    matchReady = false;
  }
  /** @returns {Page} */
  function leader() { const p = phones[0]; assert.ok(p); return p; }
  /** @returns {Page} */
  function follower() { const p = phones[1]; assert.ok(p); return p; }
  const picker = () => h.host.getByRole('main', { name: 'Game picker', exact: true });
  const teamScreen = () => h.host.getByRole('main', { name: 'Team setup', exact: true });
  const row = () => h.host.locator('.game-tile[data-expanded="true"] .setup-mirror-row[data-focused="true"]');
  /** @param {string} game */
  async function openGame(game) {
    await leader().locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click();
    await until(() => visible(picker()), 'TV picker');
    for (let i = 0; i < 3 && !await visible(h.host.locator(`[data-game="${game}"][data-focused="true"]`)); i++) {
      const before = await h.host.locator('.game-tile[data-focused="true"]').getAttribute('data-game');
      await press(leader(), 'Right', async () => await h.host.locator('.game-tile[data-focused="true"]').getAttribute('data-game') !== before, 'picker highlight moves', { expect: 'move', delta: 1 });
    }
    assert.ok(await visible(h.host.locator(`[data-game="${game}"][data-focused="true"]`)));
    await press(leader(), 'Circle', async () => await h.host.locator('.game-tile[data-expanded="true"]').count() === 1, 'Circle selects game', { expect: 'group' });
  }
  /** @param {string} label */
  async function focusRow(label) {
    await until(async () => !await h.host.getByText('Loading settings…', { exact: true }).isVisible() &&
      await row().count() === 1 && await h.host.locator('.game-tile[data-expanded="true"] .setup-mirror-row dt').filter({ hasText: label }).count() === 1, `settings row ${label} loaded`);
    await h.settleAnimations();
    for (let i = 0; i < 12; i++) {
      const text = await row().locator('dt').innerText();
      if (text === label) return;
      const rows = await h.host.locator('.game-tile[data-expanded="true"] .setup-mirror-row').locator('dt').allTextContents();
      const direction = rows.indexOf(label) > rows.indexOf(text) ? 'Down' : 'Up';
      assert.ok(rows.includes(label), `Missing settings row ${label}`);
      await press(leader(), direction, async () => await row().locator('dt').innerText() !== text, `focus ${label}`, { expect: 'move', delta: (['Up', 'Left'].includes(direction) ? -1 : 1) });
    }
    assert.fail(`Could not focus ${label}`);
  }
  async function startTeams() {
    await focusRow('○ Start');
    await press(leader(), 'Circle', () => visible(teamScreen()), 'Circle starts team setup', { expect: 'group' });
  }
  /** @param {number} seat */
  const marker = seat => h.host.locator(`.team-player[data-seat="${String(seat)}"]`);
  /** Own/held marker moves: choose a legal adjacent team containing another player.
   * @param {number} seat */
  async function moveDirection(seat) {
    const team = Number(await marker(seat).getAttribute('data-team'));
    const count = await h.host.locator(`.team-player[data-team="${String(team)}"]`).count();
    assert.ok(count > 1, `Seat ${String(seat)} needs another player on its team`);
    return { team, x: team % 2 === 0 ? 1 : -1, y: 0 };
  }
  /** Keep simultaneous inputs held until the authoritative host applies both.
   * @param {{phone: Page, x: number, y: number}[]} moves @param {() => Promise<boolean>} done */
  async function simultaneousMoves(moves, done) {
    try {
      for (const { phone, x, y } of moves) {
        const box = await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-stick').boundingBox(); assert.ok(box);
        await phone.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await phone.mouse.down();
        await phone.mouse.move(box.x + box.width / 2 + x * 89, box.y + box.height / 2 + y * 89);
      }
      await until(done, 'both simultaneous own-marker inputs land');
    } finally { await Promise.all(moves.map(({ phone }) => phone.mouse.up())); }
  }
  /** @param {Page} phone @param {number} seat */
  async function ownMove(phone, seat) {
    const { team, x, y } = await moveDirection(seat);
    for (let attempt = 0; attempt < 5 && Number(await marker(seat).getAttribute('data-team')) === team; attempt++) {
      await stick(phone, x, y, 80);
      await until(async () => Number(await marker(seat).getAttribute('data-team')) !== team, `seat ${String(seat)} own marker moves`, 1800).catch(/** @param {unknown} error */ error => {
        if (!(error instanceof Error) || !error.message.includes('phase wait timed out')) throw error;
      });
    }
    assert.notEqual(Number(await marker(seat).getAttribute('data-team')), team);
  }
  async function startMatch() {
    for (let i = 0; i < 10 && !await visible(h.host.locator('.team-screen footer button[data-focused="true"]')); i++) {
      const before = await focusedMarkerSeat(h);
      await press(leader(), 'Down', async () => await visible(h.host.locator('.team-screen footer button[data-focused="true"]')) || await focusedMarkerSeat(h) !== before, 'focus team Start', { expect: 'move', delta: 1 });
    }
    await press(leader(), 'Circle', () => visible(h.host.locator('.rz-question')), 'start Rabakz question', { expect: 'group' });
    matchReady = true;
  }
  async function ensureMatch() {
    if (matchReady && await visible(h.host.locator('.rz-question')) && !await visible(h.host.locator('.host-pause:not([inert])'))) return;
    await room(8); await openGame('rabakz'); await startTeams(); await startMatch();
  }

  await step('01 PLAT-020 picker: leader Stick/Circle; follower cannot change it', async () => {
    await room(8);
    await leader().locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click();
    await until(() => visible(picker()), 'picker mounted');
    const before = await h.host.locator('.game-tile[data-focused="true"]').getAttribute('data-game');
    // A follower has no remote at all. A real press on the same screen position must be inert.
    await check('X-11-tv-selection post-condition 220', async () => { assert.equal(await follower().locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-layout-part').count(), 5); assert.equal(await follower().locator('.ka-stick[aria-disabled="true"], button[aria-disabled="true"]').count(), 5); });
    const box = await control(leader(), 'Right').boundingBox(); assert.ok(box);
    await follower().mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await h.until(() => false, { label: 'negative observation window', timeoutMs: 500 }).catch(/** @param {unknown} error */ error => {
      if (!(error instanceof Error) || !error.message.includes('phase wait timed out')) throw error;
    });
    await check('X-11-tv-selection post-condition 226', async () => { assert.equal(await h.host.locator('.game-tile[data-focused="true"]').getAttribute('data-game'), before); });
    await press(leader(), 'Right', async () => await h.host.locator('.game-tile[data-focused="true"]').getAttribute('data-game') !== before, 'leader moves highlight', { expect: 'move', delta: 1 });
    await h.shot('01-picker-leader-moved-highlight-tv-1920');
    await matrix(leader(), '01-picker-leader', [landscape, portrait], 'remote');
    await matrix(follower(), '01-picker-non-leader-inert', [landscape], 'remote');
    await press(leader(), 'Circle', async () => await h.host.locator('.game-tile[data-expanded="true"]').count() === 1, 'Circle selects highlighted game', { expect: 'group' });
    await h.shot('01-picker-circle-selected-tv-1920');
  }, 180000);

  await step('02 PLAT-020/025 Rabakz settings rows, one-column multi overlay, refusal and Circle Start', async () => {
    await room(8); await openGame('rabakz');
    await focusRow('Time per question');
    const before = await row().locator('dd').innerText();
    await press(leader(), 'Right', async () => await row().locator('dd').innerText() !== before, 'Right changes question time', { expect: 'value', delta: 1 });
    await press(leader(), 'Left', async () => await row().locator('dd').innerText() === before, 'Left restores question time', { expect: 'value', delta: -1 });
    await h.shot('02-settings-time-row-focus-ring-tv-1920');
    await matrix(leader(), '02-start-leader-remote', [portrait], 'remote');
    await focusRow('Categories');
    const overlay = h.host.locator('.game-tile[data-expanded="true"] .tv-setting-choices');
    await press(leader(), 'Circle', () => visible(overlay), 'open categories overlay', { expect: 'group' });
    const option = () => overlay.locator('[data-focused="true"]');
    // Mixed clears the selection; pressing it while already Mixed is a no-op.
    const mixed = await option().innerText();
    if (/^[✓□]\s*Mixed$/.test(mixed)) {
      await press(leader(), 'Down', async () => await option().innerText() !== mixed, 'focus a category below Mixed', { expect: 'move', delta: 1 });
    }
    const initial = await option().innerText();
    const category = initial.replace(/^[✓□]\s*/, '');
    await check('X-11-tv-selection post-condition 254', () => { assert.doesNotMatch(category, /^(Mixed|All of )/); });
    assert.ok(initial.startsWith('□'), 'category starts unchecked');
    await press(leader(), 'Circle', async () => await option().innerText() === initial.replace(/^□/, '✓'), 'Circle toggles category', { expect: 'value', delta: 'toggle' });
    const boxes = await overlay.locator('.tv-setting-option, :scope > div[data-focused]').evaluateAll(nodes => nodes.map(n => { const r = n.getBoundingClientRect(); return { x: r.x, y: r.y }; }));
    assert.ok(boxes.length > 1 && boxes.every(b => Math.abs(b.x - (boxes[0]?.x ?? 0)) < 1), 'multi options form one column');
    await h.shot('02-settings-categories-one-column-circle-toggle-tv-1920');
    await press(leader(), 'Down', async () => (await option().innerText()).replace(/^[✓□]/, '') !== initial.replace(/^[✓□]/, ''), 'Down moves overlay focus', { expect: 'move', delta: 1 });
    await press(leader(), 'Up', async () => (await option().innerText()).replace(/^[✓□]/, '') === initial.replace(/^[✓□]/, ''), 'Up restores overlay focus', { expect: 'move', delta: -1 });
    await press(leader(), 'Circle', async () => await option().innerText() === initial, 'uncheck category and restore Mixed categories', { expect: 'value', delta: 'toggle' });
    await press(leader(), 'Cross', async () => !await overlay.count(), 'Cross closes overlay', { expect: 'group' });
    // Eight players force teams; trying to switch them off is refused with visible copy.
    await focusRow('Teams');
    await remoteStep(leader(), 'Left');
    await until(async () => (await row().innerText()).includes('Required'), 'required teams refuses Off with reason');
    await check('X-11-tv-selection post-condition 268', async () => { assert.match(await row().locator('dd').innerText(), /On.*Required/); });
    await h.shot('02-settings-refused-teams-off-required-reason-tv-1920');
    await startTeams();
    await h.shot('02-circle-start-opens-four-team-setup-tv-1920');
  }, 180000);

  await step('03 PLAT-025 own marker, simultaneous moves, leader focus/pick/move/drop/Cross', async () => {
    await room(8); await openGame('rabakz'); await startTeams();
    await check('X-11-tv-selection post-condition 276', async () => { assert.match(await teamScreen().locator('header p').innerText(), /4 teams · 8 players/); });
    // Every phone moves its own marker out and back; no team becomes empty.
    for (let i = 0; i < 8; i++) { const phone = phones[i]; assert.ok(phone); await ownMove(phone, i + 1); await ownMove(phone, i + 1); }
    const a = await moveDirection(1), b = await moveDirection(2);
    await simultaneousMoves([{ phone: leader(), ...a }, { phone: follower(), ...b }], async () =>
      Number(await marker(1).getAttribute('data-team')) !== a.team && Number(await marker(2).getAttribute('data-team')) !== b.team);
    await ownMove(leader(), 1); await ownMove(follower(), 2);
    await press(leader(), 'Up', async () => await h.host.locator('.team-player[data-focused="true"]').count() === 1, 'Stick focuses player', { expect: 'move', delta: -1 });
    const focused = h.host.locator('.team-player[data-focused="true"]');
    const seat = Number(await focused.getAttribute('data-seat'));
    await h.shot('03-team-focused-marker-ring-outside-seat-border-tv-1920');
    await press(leader(), 'Circle', async () => await focused.getAttribute('data-held') === 'true', 'Circle picks up marker', { expect: 'group' });
    await check('X-11-tv-selection post-condition 288', async () => { assert.equal(await focused.evaluate(el => getComputedStyle(el).borderStyle), 'dashed'); });
    await h.shot('03-team-held-dashed-border-inside-ring-tv-1920');
    await h.host.emulateMedia({ reducedMotion: 'reduce' });
    await h.shot('03-team-held-reduced-motion-tv-1920');
    await h.host.emulateMedia({ reducedMotion: 'no-preference' });
    const held = await moveDirection(seat);
    // Pick a different phone whose source has two members, so both actions are legal.
    const otherSeat = seat === 2 ? 3 : 2, other = phones[otherSeat - 1]; assert.ok(other);
    const otherMove = await moveDirection(otherSeat);
    /** @type {Promise<void[]> | undefined} */ let moving;
    try {
      await h.frameStrip('03-held-marker-stick-move-interrupted-by-other-phone-tv-1920', h.host, {
        frames: 8, everyMs: 80, checkFrame: index => {
          if (index === 1) moving = simultaneousMoves([{ phone: leader(), ...held }, { phone: other, ...otherMove }], async () => Number(await marker(seat).getAttribute('data-team')) !== held.team && Number(await marker(otherSeat).getAttribute('data-team')) !== otherMove.team).then(() => []);
          return Promise.resolve();
        },
      });
    } finally { await moving; }
    await until(async () => Number(await marker(seat).getAttribute('data-team')) !== held.team && Number(await marker(otherSeat).getAttribute('data-team')) !== otherMove.team, 'held and concurrent own move both land');
    await h.settleAnimations();
    const encloses = await h.host.evaluate(() => {
      const marker = document.querySelector('.team-player[data-focused="true"]')?.getBoundingClientRect();
      const ring = document.querySelector('.team-screen .tv-selection-focus')?.getBoundingClientRect();
      return !!marker && !!ring && ring.left < marker.left && ring.top < marker.top && ring.right > marker.right && ring.bottom > marker.bottom;
    });
    assert.ok(encloses, 'focus ring ends outside the moved marker');
    await press(leader(), 'Circle', async () => await marker(seat).getAttribute('data-held') === 'false', 'Circle drops marker', { expect: 'group' });
    await press(leader(), 'Circle', async () => await marker(seat).getAttribute('data-held') === 'true', 'pick up for Cross test', { expect: 'group' });
    await press(leader(), 'Cross', async () => await marker(seat).getAttribute('data-held') === 'false', 'Cross drops before backing out', { expect: 'group' });
    assert.ok(await visible(teamScreen()), 'first Cross stays on Teams');
    await matrix(leader(), '03-team-leader', [landscape, portrait], 'remote');
    await matrix(follower(), '03-team-non-leader', [landscape, portrait], 'remote');
    await press(leader(), 'Cross', () => visible(picker()), 'second Cross returns to picker', { expect: 'group' });
  }, 240000);

  await step('04 PLAT-024/CTRL-009 keyboard leader hints; phone hints and elided heading', async () => {
    await room(0);
    await joinKeyboard(h.host);
    await until(async () => (await h.hostText()).includes('Player 1'), 'keyboard seat joined');
    await h.host.keyboard.press('Enter'); await until(() => visible(picker()), 'keyboard picker');
    await check('X-11-tv-selection post-condition 328', async () => { assert.match(await h.host.locator('.picker-screen .host-hints').innerText(), /Enter/); });
    await h.shot('04-keyboard-leader-picker-enter-esc-hints-tv-1920');
    assert.ok(await visible(h.host.locator('[data-game="tabao-rush"][data-focused="true"]')), 'keyboard starts on Wok Kaki');
    await h.host.keyboard.press('Enter');
    await until(async () => await h.host.locator('.game-tile[data-expanded="true"]').count() === 1, 'keyboard start screen');
    await check('X-11-tv-selection post-condition 333', async () => { assert.match(await h.host.locator('.picker-screen .host-hints').innerText(), /Enter.*Esc/s); });
    // D-404: Wok Kaki now exposes Teams, Start and Back; await the settled rows.
    await waitSettingsSettled(h);
    await h.shot('04-keyboard-leader-start-enter-hints-tv-1920');
    await room(8); await openGame('rabakz');
    await check('X-11-tv-selection post-condition 338', async () => { assert.match(await h.host.locator('.picker-screen .host-hints').innerText(), /○.*×/s); });
    const heading = await h.one(h.host.locator('.picker-screen header h1'), { label: 'start heading' });
    // D-499: the start heading has its own row and preserves the full leader name.
    await until(async () => await heading.innerText() === 'WWWWWWWWWWWW starts with ○', 'leader heading preserves full name and Circle suffix');
    const headingFit = await heading.evaluate(async (node, path) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite source import; helper contract is type-checked.
      const helpers = /** @type {typeof import('../../tools/uat/hit-box')} */ (/** @type {unknown} */ (await import(path)));
      /** @param {DOMRect} r */
      const rect = (r) => ({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height});
      const range=document.createRange();range.selectNodeContents(node);
      return {whiteSpace:getComputedStyle(node).whiteSpace,labelClipped:helpers.labelClipped(node),outsideSafeArea:[...range.getClientRects()].some(r=>r.width>0 && (r.left<54 || r.top<54 || r.right>innerWidth-54 || r.bottom>innerHeight-54)),box:rect(node.getBoundingClientRect()),textRects:[...range.getClientRects()].map(rect)};
    }, geometryModule);
    assert.ok(headingFit.textRects.some(r=>r.width>0 && r.height>0), `heading has visible text: ${JSON.stringify(headingFit)}`);
    await check('X-11-tv-selection post-condition 351', () => { assert.equal(headingFit.labelClipped || headingFit.outsideSafeArea, false, `app fault: fitted heading and Circle suffix clip: ${JSON.stringify(headingFit)}`); });
    await check('X-11-tv-selection post-condition 352', () => { assert.equal(headingFit.textRects.filter(r=>r.width>0).every(r=>Math.abs(r.top-(headingFit.textRects.find(r=>r.width>0)?.top ?? r.top))<=1),true,`heading stays on one line: ${JSON.stringify(headingFit)}`); });
    await h.shot('04-phone-leader-long-name-elided-starts-with-circle-tv-1920');
    await startTeams();
    await check('X-11-tv-selection post-condition 355', async () => { assert.match(await teamScreen().locator('footer').innerText(), /○.*×/s); });
    await h.shot('04-phone-only-teams-circle-cross-hints-tv-1920');
  }, 180000);

  await step('04b PLAT-024/025 keyboard Teams hints (explicit local-leader presentation fixture)', async () => {
    // As in host-keyboard.dom.test.ts: phones take leadership in live multi-player
    // rooms. The production TeamSetup renderer receives an explicit local leader.
    if (!await visible(teamScreen())) { await room(8); await openGame('rabakz'); await startTeams(); }
    const players = await h.host.locator('.team-player').evaluateAll(nodes => nodes.map(node => ({
      id: `seat-${node.getAttribute('data-seat') ?? ''}`, seat: Number(node.getAttribute('data-seat')),
      name: node.querySelector('.team-player-name')?.getAttribute('title') ?? '',
      colour: `seat-${node.getAttribute('data-seat') ?? ''}`, team: Number(node.getAttribute('data-team')),
    })));
    await check('X-11-tv-selection post-condition 368', () => { assert.equal(players.length, 8); });
    const bundle = await keyboardTeamsBundle();
    await h.host.goto(h.origin);
    await h.host.addScriptTag({ content: bundle });
    await h.host.evaluate(({ players }) => {
      const loaded = /** @type {unknown} */ (Reflect.get(window, 'KeyboardTeamsFixture'));
      const fixture = /** @type {{ renderKeyboardTeams: (props: unknown) => void }} */ (loaded);
      document.body.replaceChildren();
      fixture.renderKeyboardTeams({
        setup: { kind: 'team-setup', screen: 'teams', revision: 1, enabled: true, players, error: null, teamCount: 4 },
        room: { leader: 1, players: [{ seat: 1, name: 'Player 1', connectionId: 'host-local-player' }] },
        game: 'Rabakz', localDevice: 'keyboard', start: () => undefined,
      });
    }, { players });
    await check('X-11-tv-selection post-condition 382', async () => { assert.match(await h.host.locator('.team-keyboard-hints').innerText(), /Arrows: select.*Enter: pick.*Esc: drop/s); });
    await h.shot('04b-keyboard-leader-team-hints-presentation-fixture-tv-1920');
  });

  await step('05 PLAT-023 non-leader pauses question; all eight remotes drive TV; leader-only Quit', async () => {
    await ensureMatch();
    await tvAction(h, follower(), 'Menu');
    const panel = h.host.locator('.host-pause:not([inert])');
    await until(() => visible(panel), 'non-leader pauses Rabakz question');
    for (const phone of phones) {
      // Return to Resume, then prove each phone advances focus to Effects.
      for (let i = 0; i < 6 && await h.host.evaluate(() => document.activeElement?.textContent.trim()) !== 'Resume'; i++) {
        const before = await h.host.evaluate(() => document.activeElement?.outerHTML);
        await press(phone, 'Up', async () => await h.host.evaluate(() => document.activeElement?.outerHTML) !== before, 'pause focus moves up', { expect: 'move', delta: -1 });
      }
      await press(phone, 'Down', async () => await h.host.evaluate(() => document.activeElement?.getAttribute('aria-label')) === 'Effects', 'every phone drives pause focus', { expect: 'group' });
    }
    await h.shot('05-paused-question-all-phones-drive-tv-1920');
    for (const [index, phone] of [leader(), follower()].entries()) await matrix(phone, `05-paused-${index === 0 ? 'leader' : 'non-leader'}`, [landscape, { width: 667, height: 375 }, portrait], 'remote');
    for (let i = 0; i < 6 && await h.host.evaluate(() => document.activeElement?.textContent.trim()) !== 'Quit to picker'; i++) {
      const before = await h.host.evaluate(() => document.activeElement?.outerHTML);
      await press(follower(), 'Down', async () => await h.host.evaluate(() => document.activeElement?.outerHTML) !== before, 'focus Quit on TV', { expect: 'move', delta: 1 });
    }
    await check('X-11-tv-selection post-condition 405', async () => { assert.equal(await h.host.evaluate(() => document.activeElement?.textContent.trim()), 'Quit to picker'); });
    await control(follower(), 'Circle').click();
    await h.until(() => false, { label: 'Quit refusal observation', timeoutMs: 500 }).catch(/** @param {unknown} error */ error => {
      if (!(error instanceof Error) || !error.message.includes('phase wait timed out')) throw error;
    });
    assert.ok(await visible(panel), 'non-leader cannot Quit');
    await h.shot('05-non-leader-circle-cannot-quit-tv-1920');
    await press(leader(), 'Circle', () => visible(picker()), 'leader Circle quits to picker', { expect: 'group' });
    matchReady = false;
  }, 240000);

  // One seeded match supplies two independently reported checks. Recover with a fresh match
  // if the preceding pause scenario failed; advance the clock in small network-yielding steps.
  async function pauseClock() {
    if (!installed) { await h.host.clock.install(); installed = true; }
    await h.host.clock.pauseAt(await h.host.evaluate(() => Date.now() + 100));
  }
  const scoreboard = () => h.host.locator('.rz-block:not([inert]) .rz-results:not([data-final="true"])');
  await step('06 RZ-032 scoreboard leader Choose=Continue; follower Place/Team score/Your points', async () => {
    await ensureMatch(); await pauseClock();
    await until(() => visible(scoreboard()), 'first five-question scoreboard', 240000);
    await until(() => visible(control(leader(), 'Circle')), 'scoreboard leader remote');
    await check('X-11-tv-selection post-condition 427', async () => { assert.equal(await follower().locator('[data-part="console-menu-choose"]').count(), 0); });
    // D-375: followers retain their personal scoreboard view.
    for (const label of ['Place', 'Team score', 'Your points']) {
      const stat = follower().getByText(new RegExp(`^${label}\\b`));
      await until(() => visible(stat), `scoreboard follower ${label}`);
      const text = await stat.innerText();
      const value = text.trim() === label ? await stat.locator('..').innerText() : text;
      await check('X-11-tv-selection post-condition 434', () => { assert.match(value, label === 'Place' ? /^Place\s*=?\d+(?:st|nd|rd|th)?$/ : new RegExp(`^${label}\\s+-?\\d+$`), `scoreboard follower ${label} value: ${value}`); });
    }
    await check('X-11-tv-selection post-condition 436', async () => { assert.match(await scoreboard().innerText(), /○ Leader continues/); });
    assert.ok(await visible(leader().locator('.phone-menu-actions .phone-session-button')));
    assert.ok(await visible(follower().locator('.ka-controller-header > .phone-session-button')));
    await h.shot('06-rabakz-scoreboard-tv-1920');
    // Phone-only evidence waits must not consume the scoreboard's 20 s TV budget.
    // Use the phone as the wait clock, leaving the paused TV untouched.
    for (const [index, phone] of [leader(), follower()].entries()) {
      const name = `06-scoreboard-${index === 0 ? 'leader-choose-continues-menu-beside-leave' : 'non-leader-watch-tv-menu-chip'}`;
      for (const size of [landscape, portrait]) {
        await resizePhone(phone, size);
        await waitFor(phone, async () => await phone.evaluate(height => Math.abs((document.querySelector('.phone-game-page, .phone-page')?.getBoundingClientRect().height ?? 0) - height) < 2, size.height), { page: phone, label: `${name}: rotation layout`, timeoutMs: 15000 });
        if (size === portrait) {
          // D-355: this follower layout is not a selection remote. The hidden
          // engine has no measurable private panel; assert the rotate-only UI.
          assert.equal(await visible(phone.locator('.ka-controller-portrait')), true);
          assert.equal(await phone.locator('.phone-game-controls button:visible').count(), 0);
          await h.shot(`${name}-${String(size.width)}x${String(size.height)}`, phone);
        } else {
          await waitFor(phone, async () => await phone.locator('.ka-layout-engine[data-fits="false"]').count() === 0, { page: phone, label: `${name}: controller fit`, timeoutMs: 15000 });
          await h.shot(`${name}-${String(size.width)}x${String(size.height)}`, phone);
        }
        assert.ok(await visible(scoreboard()), 'scoreboard retained throughout phone evidence');
      }
      await resizePhone(phone, landscape);
      // Retain the engine fit assertion after restoring its visible viewport.
      await waitFor(phone, async () => await phone.locator('.ka-layout-engine[data-fits="false"]').count() === 0, { page: phone, label: `${name}: restored controller fit`, timeoutMs: 15000 });
    }
    await press(leader(), 'Circle', () => visible(h.host.locator('.rz-question')), 'leader Circle continues scoreboard', { expect: 'group' });
    await h.shot('06-circle-continued-next-question-tv-1920');
  }, 300000);

  await step('07 PLAT-022 Results phones: single-bar header, separate stats and portrait rotation prompt', async () => {
    // If step 06 failed before starting a match, establish an independent one.
    if (!matchReady) { await ensureMatch(); await pauseClock(); }
    for (let n = 0; n < 4 && !await visible(h.host.locator('.game-final-hint')); n++) {
      await until(async () => await visible(scoreboard()) || await visible(h.host.locator('.game-final-hint')), 'scoreboard or final standings', 240000);
      if (await visible(scoreboard())) await press(leader(), 'Circle', async () => !await visible(scoreboard()), 'continue intermediate scoreboard', { expect: 'group' });
    }
    await check('D-436 game final leader status', async () => {
      assert.deepEqual(await leader().locator('.phone-menu-status').allTextContents(), ['○ Continue']);
    });
    await press(leader(), 'Circle', () => visible(h.host.getByRole('main', { name: 'Results', exact: true })), 'Circle continues final standings to Results', { expect: 'group' });
    for (const [index, phone] of [leader(), follower()].entries()) {
      for (const size of sizes) {
        await resizePhone(phone, size);
        await until(() => visible(phone.locator('.phone-menu-stats')), 'Results stats after rotation');
        await check(`D-436 platform Results ${String(index)} status`, async () => {
          assert.deepEqual(await phone.locator('.phone-menu-status').allTextContents(), [index === 0 ? '○ Play again · ✕ Game picker' : 'WWWWWWWWWWWW chooses']);
        });
        await check(`D-436 platform Results ${String(index)} stats`, async () => {
          assert.match((await phone.locator('.phone-menu-stats').innerText()).trim(), /^Place =?\d+(?:st|nd|rd|th) · Score \d+$/u);
        });
        if (size.width < size.height) {
          await until(() => visible(phone.locator('.ka-controller-portrait')), 'D-454 portrait Results rotate prompt');
          await check('X-11-tv-selection post-condition 459', async () => { assert.equal(await phone.locator('.phone-game-controls button:visible').count(), 0, 'D-454 portrait Results hides controls'); });
        }
        { // C-68: stats fit below the single bar in both orientations.
          await check('X-11-tv-selection post-condition 462', async () => { assert.deepEqual(await phone.locator('.ka-controller-header, .phone-menu-actions, .phone-menu-status, .phone-menu-stats').evaluateAll(async (nodes, geometryPath) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite variable source URL; the imported module contract is checked below.
    const geometryHelpers = /** @type {typeof import('../../tools/uat/hit-box')} */ (await import(geometryPath)); return nodes.flatMap(node => {
            const r = node.getBoundingClientRect();
            const style = getComputedStyle(node);
            const text = node.textContent;
            const compactStatus = node.scrollWidth > node.clientWidth + 1 && innerWidth < innerHeight && innerWidth <= 667 && node.matches('.phone-menu-status') &&
              style.overflowX === 'hidden' && style.textOverflow === 'ellipsis' && style.whiteSpace === 'nowrap' &&
              node.getAttribute('title') === text && node.getAttribute('aria-label') === text;
            // Stats span play's full width. Ancestor scroll extents include unrelated
            // controls; measure this copy against actual clip bounds instead.
            const range = document.createRange(); range.selectNodeContents(node);
            const statsClipped = Array.from(range.getClientRects()).some(textBox => {
              if (textBox.left < r.left - 1 || textBox.right > r.right + 1) return true;
              for (let parent = node.parentElement; parent; parent = parent.parentElement) {
                const css = getComputedStyle(parent), bounds = parent.getBoundingClientRect();
                if (/^(hidden|clip|auto|scroll)$/.test(css.overflowX) && (textBox.left < bounds.left - 1 || textBox.right > bounds.right + 1)) return true;
                if (/^(hidden|clip|auto|scroll)$/.test(css.overflowY) && (r.top < bounds.top - 1 || r.bottom > bounds.bottom + 1)) return true;
              }
              return false;
            });
            const copyClipped = node.matches('.phone-menu-stats') ? statsClipped : !compactStatus && geometryHelpers.labelClipped(node, 1);
            return r.width && (r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || (node.matches('.phone-menu-status, .phone-menu-stats') && copyClipped)) ? [{ class: node.getAttribute('class') ?? node.tagName, viewport: { width: innerWidth, height: innerHeight }, box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }, scrollWidth: node.scrollWidth, clientWidth: node.clientWidth, scrollHeight: node.scrollHeight, clientHeight: node.clientHeight }] : [];
          }); }, geometryModule), [], 'Results header and stats fit'); });
          const overlaps = await phone.locator('.ka-controller-player, .ka-controller-link, .phone-menu-actions, .phone-menu-status, .phone-menu-stats').evaluateAll(nodes => {
            const boxes = nodes.map(node => ({ name: node.getAttribute('class'), rect: node.getBoundingClientRect() })).filter(b => b.rect.width && b.rect.height);
            return boxes.flatMap((a, i) => boxes.slice(i + 1).flatMap(b =>
              a.rect.left < b.rect.right - 1 && a.rect.right > b.rect.left + 1 && a.rect.top < b.rect.bottom - 1 && a.rect.bottom > b.rect.top + 1 ? [`${a.name ?? ''} overlaps ${b.name ?? ''}`] : []));
          });
          await check('X-11-tv-selection post-condition 473', () => { assert.deepEqual(overlaps, [], 'Results identity, actions, status and stats do not overlap'); });
          const header = await phone.locator('.ka-controller-header').evaluate(node => getComputedStyle(node).gridTemplateRows.split(' ').length);
          await check('X-11-tv-selection post-condition 475', () => { assert.equal(header, 1, 'D-394/C-68 header has one row'); });
          await check('X-11-tv-selection rendering 488', async () => { assert.ok(await phone.locator('.ka-controller-header').evaluate(node => Math.abs(node.getBoundingClientRect().height - 50) <= 1), 'single 50 px bar'); });
          await targetsFit(phone);
        }
        await shotPhone(phone, `07-results-${index === 0 ? 'leader' : 'non-leader'}-${String(size.width)}x${String(size.height)}-${size.width < size.height ? 'rotate-only' : 'single-bar-and-stats'}`, 'rotate');
      }
      await resizePhone(phone, landscape);
    }
    await h.host.clock.resume();
  }, 360000);

  for (const count of [1, 4, 8]) await step(`08 TR-064/061/053 PLAT-034 Wok Kaki cook picker with ${String(count)} phones`, async () => {
    await room(count); await openGame('tabao-rush');
    await tvAction(h, leader(), 'Start');
    await until(() => visible(h.host.locator('.tr-level-select:not([hidden])')), 'Start opens Wok Kaki level picker');
    await chooseLevel(h, leader());
    for (const size of [tv, { width: 1280, height: 720 }]) {
      const changed = await h.host.evaluate(size => innerWidth !== size.width || innerHeight !== size.height, size);
      const probeStyle = await h.host.addStyleTag({ content: '.room-code-chip:not([data-outgoing]){pointer-events:auto}' });
      try {
        const from = await h.host.evaluate(() => ({width:innerWidth,height:innerHeight}));
        await check(`PLAT-034 cook picker ${String(count)} phones room-code resize frames ${String(size.width)}`, async () => {
          const sampled = changed ? await sampleRoomCodeResize(h.host, from, size, 3, resizeViewport) : null;
          if (sampled && sampled.attemptLog.length > 1) {
            h.note('room-code resize attempts', sampled.attemptLog.length);
            h.note(`room-code resize attempt log ${JSON.stringify(sampled.attemptLog)}`, sampled.attemptLog.length);
          }
          if (!sampled) return;
          assert.ok(sampled.frames > 2, JSON.stringify(sampled));
          assert.equal(sampled.outcome, 'pass', JSON.stringify(sampled));
          assert.ok(sampled.passed, JSON.stringify(sampled));
          assert.ok(sampled.elapsed >= 377, JSON.stringify(sampled));
          assert.deepEqual(sampled.failures, []);
        });
        await resizeViewport(h.host, size);
        const chip = h.host.locator('.room-code-join:not([data-outgoing])[data-fit="fits"][data-corner="top-right"]');
        await until(() => visible(chip), 'cook picker join box clears content at top-right');
        // RoomCode may reconcile at duration.slow, then crossfade for duration.base.
        // Wait with until's normal cap: a loaded 8-phone host can settle late, and waiting
        // longer hides nothing (the per-frame check above guards the fade itself and the
        // strict check below runs on the settled chip).
        await until(() => chip.evaluate(node => {
          if (document.querySelector('.room-code-chip[data-outgoing]')) return false;
          for (let ancestor = /** @type {Element | null} */ (node); ancestor; ancestor = ancestor.parentElement) {
            if (Number(getComputedStyle(ancestor).opacity) !== 1) return false;
          }
          return true;
        }), 'cook picker room code crossfade settled');
        await check(`PLAT-034 cook picker ${String(count)} phones room-code-top-right-fits ${String(size.width)}`, async () => {
          assert.ok(await chip.evaluate(node => {
            const rect = node.getBoundingClientRect();
            if (!rect.width || !rect.height || rect.left < 0 || rect.top < 0 || rect.right > innerWidth || rect.bottom > innerHeight) return false;
            for (let ancestor = /** @type {Element | null} */ (node); ancestor; ancestor = ancestor.parentElement) {
              const css = getComputedStyle(ancestor);
              if (css.display === 'none' || css.visibility !== 'visible' || Number(css.opacity) !== 1) return false;
            }
            // The chip layer ignores pointer input. Enable this box only while
            // sampling paint order, then restore its original inline style.
            const style = node.getAttribute('style');
            try {
              if (!(node instanceof HTMLElement)) return false;
              node.style.pointerEvents = 'auto';
              return [0.05, 0.5, 0.95].every(x => [0.05, 0.5, 0.95].every(y => {
                const top = document.elementFromPoint(rect.left + rect.width * x, rect.top + rect.height * y);
                return !!top && node.contains(top);
              }));
            } finally {
              if (style === null) node.removeAttribute('style'); else node.setAttribute('style', style);
            }
          }), 'join box must be fully visible in the viewport and uncovered');
        });
      } finally {
        await probeStyle.evaluate(node => node.parentNode?.removeChild(node));
      }
      await h.shot(`08-cook-picker-${String(count)}-phones-room-code-top-right-fits-tv-${String(size.width)}`);
    }
    await resizeViewport(h.host, tv);
    // Rule 12: capture the independent renderer fixture before phone checks.
    if (count === 8) {
      const captured = await h.host.evaluate(() => {
        for (const root of document.querySelectorAll('[data-tr-texture-bytes]')) {
          /** @type {unknown} */
          const raw = Reflect.get(root, '__trView');
          const current = /** @type {{players?: unknown} | undefined} */ (raw);
          if (current?.players) return /** @type {unknown} */ (JSON.parse(JSON.stringify(current)));
        }
        throw new Error('Missing current cook-picker public view');
      });
      watcherSnapshot = /** @type {import('../../games/tabao-rush/host/model.ts').View} */ (captured);
      watcherPortraits = await h.host.locator('.tr-cook-card img').evaluateAll(nodes => nodes.map(node => node.getAttribute('src') ?? ''));
    }
    for (const size of [{ width: 667, height: 375 }, landscape, portrait]) {
      await resizePhone(leader(), size);
      // D-454: portrait gameplay, including cook selection, shows the rotate prompt.
      await until(async () => (await leader().locator('.ka-controller-heading').innerText()).includes('○ to take'), 'cook status line');
      await shotPhone(leader(), `08-cook-picker-${String(count)}-phones-status-remote-${String(size.width)}x${String(size.height)}`, 'rotate');
    }
    await resizePhone(leader(), landscape);
    await until(async () => await leader().locator('.ka-layout-engine[data-fits="false"]').count() === 0, 'cook stick fits after rotation');
    await h.settleAnimations();
    // Move each cursor away and back while unready; prove each phone's stick via public picks.
    for (let i = 0; i < count; i++) {
      const phone = phones[i]; assert.ok(phone);
      const before = (await cookView(h.host)).picks?.[i]?.cursor; assert.ok(before !== undefined);
      const adjacent = before % 4 === 3 ? before - 1 : before + 1;
      await cookTarget(phone, i, adjacent);
      await cookTarget(phone, i, before);
    }
    await cookTarget(leader(), 0, 4);
    await cookMove(leader(), 0, 0, 1, async () => await h.host.locator('.tr-cook-team').getAttribute('data-focus') === 'true', 'Team size rail focused');
    await h.shot(`08-cook-picker-${String(count)}-phones-team-size-rail-focus-tv-1920`);
    await cookPress(leader(), 'cross', async () => await h.host.locator('.tr-cook-team').getAttribute('data-focus') === 'false', 'Cross leaves team rail');
    await cookTarget(leader(), 0, 0);
    // Taking the last cook auto-starts. Release the first before readying everybody.
    // Solo Circle immediately exits the picker; there is no solo Ready state to release.
    if (count === 1) h.note('Solo Cross release unavailable: Circle immediately starts', 1);
    if (count > 1) {
      await cookPress(leader(), 'circle', async () => (await cookView(h.host)).picks?.[0]?.ready === true, 'Circle takes cook');
      await until(async () => await leader().locator('.ka-controller-heading').innerText() === 'Ready · × to release', 'D-403 ready status');
      await cookPress(leader(), 'cross', async () => (await cookView(h.host)).picks?.[0]?.ready === false, 'Cross releases cook');
      await h.shot(`08-cook-picker-${String(count)}-phones-cross-released-tv-1920`);
    }
    for (let i = 0; i < count; i++) {
      const phone = phones[i]; assert.ok(phone);
      const current = await cookView(h.host);
      const own = current.picks?.[i]; assert.ok(own);
      const taken = new Set(current.picks.filter(p => p.ready && p.player !== own.player).map(p => p.head));
      const target = !taken.has(own.head) ? own.head : Array.from({ length: 8 }, (_, head) => head).find(head => !taken.has(head));
      assert.ok(target !== undefined, 'a free cook exists for this seat');
      await cookTarget(phone, i, target);
      const arrived = await cookView(h.host);
      assert.equal(arrived.picks?.[i]?.direction, 0, 'stick neutral before Circle');
      assert.ok(!arrived.picks.some(p => p.player !== own.player && p.ready && p.head === target), 'intended cook still free before Circle');
      await cookPress(phone, 'circle', async () => (await cookView(h.host)).phase !== 'pick' || (await cookView(h.host)).picks?.[i]?.ready === true, `seat ${String(i + 1)} Circle takes and readies`);
    }
    await until(async () => (await cookView(h.host)).phase !== 'pick', 'all cooks ready starts round');
    await h.shot(`08-cook-picker-${String(count)}-phones-circle-all-ready-started-tv-1920`);
    await resizePhone(leader(), portrait);
    await until(() => visible(leader().locator('.ka-controller-portrait')), 'D-454 cook gameplay rotate prompt');
    assert.equal(await leader().locator('.ka-controller-play').isVisible(), false, 'D-454 gameplay controls hidden in portrait');
    assert.equal(await leader().locator('.ka-controller-portrait').isVisible(), true, 'D-454 gameplay retains rotate prompt');
    assert.equal(await leader().locator('.phone-game-controls button:visible').count(), 0, 'D-454 portrait gameplay hides face controls');
    // The hidden gameplay LayoutEngine cannot fit a zero-sized play region.
    // Assert this rotate-only state directly; shotPhone remains strict for remotes.
    await h.shot(`08-cook-gameplay-${String(count)}-phones-portrait-rotation-prompt`, leader());
    await resizePhone(leader(), landscape);
  }, 240000);

  await step('08b TR-064 watcher rail display (real renderer, explicit presentation fixture)', async () => {
    // A watcher cannot be created in the co-op pick phase by the browser UI. Exercise
    // the shipped renderer with a labelled snapshot, as R-20 does for podium extremes.
    const snapshot = watcherSnapshot; assert.ok(snapshot, 'DEPENDENT SKIP (slice fails): eight-player picker setup failed before watcher fixture capture');
    const portraits = watcherPortraits; await check('X-11-tv-selection rendering 574', () => { assert.ok(portraits.length > 0, 'Cook portraits captured before unmount'); });
    await resizeViewport(h.host, tv);
    await h.host.goto(h.origin);
    const renderer = `/@fs${new URL('../../games/tabao-rush/host/cook-picker.ts', import.meta.url).pathname}`;
    await h.host.evaluate(async ({ renderer, snapshot, portraits }) => {
      const loadedRenderer = /** @type {unknown} */ (await import(/* @vite-ignore */ renderer));
      const cookModule = /** @type {{ createCookPicker: (root: HTMLElement, portraits: Map<string,string>) => { update(view: import('../../games/tabao-rush/host/model.ts').View, width:number, height:number):void } }} */ (loadedRenderer);
      document.body.replaceChildren();
      const root = document.createElement('div'); document.body.append(root);
      const heads = ['cap', 'uncle', 'auntie', 'makcik', 'bun', 'specs', 'turban', 'songkok'];
      const images = new Map(heads.map((head, index) => [head, portraits[index] ?? '']));
      cookModule.createCookPicker(root, images).update({ ...snapshot, phase: 'pick', players: snapshot.players.map((p, index) => index === 7 ? { ...p, name: 'Watcher', spectating: true } : p) }, 1920, 1080);
    }, { renderer, snapshot, portraits });
    assert.ok(await visible(h.host.getByText('Watcher · watching', { exact: true })));
    await h.shot('08b-cook-picker-watcher-watching-rail-presentation-fixture-tv-1920');
  });

  await step('09 PLAT-025 C-38 room team mutation mid-match — covered by unit tests, not a browser step', async () => {
    await Promise.resolve();
    // eslint-disable-next-line no-console -- recorded in the run log for the integrator
    console.log('C-38 cannot be driven by this browser UAT: room team assignment is only exposed during team setup. Integrator must run packages/platform/src/session/c10-review.test.ts, c10-round2.test.ts and c10-round3.test.ts (change → null → reassign; continued simulation, no pause). No app mutation or fabricated browser pass.');
  });

  await step('10 C-13b DATA-002/PLAT-006 TV Settings remote portrait-landscape-portrait', async () => {
    await room(1);
    await prepareLobbyUtility(leader()); await leader().getByRole('button', { name: 'Settings', exact: true }).click();
    // menuScreen(view.settings) renders the console controller, not phone-settings.
    const settings = h.host.locator('.settings-screen:not([inert])');
    await until(() => visible(settings), 'TV Settings open');
    await until(() => visible(control(leader(), 'Down')), 'TV Settings console remote');
    const selected = () => settings.locator('.settings-row[data-selected="true"]');
    for (const [rotation, size] of [portrait, landscape, portrait].entries()) {
      await resizePhone(leader(), size);
      await until(() => visible(control(leader(), 'Down')), 'settings remote after rotation');
      const before = await selected().locator('label').innerText();
      await press(leader(), 'Down', async () => await selected().locator('label').innerText() !== before, 'remote selects next TV setting after rotation', { expect: 'move', delta: 1 });
      const value = () => selected().evaluate(node => node.querySelector('select')?.value ?? node.querySelector('output')?.textContent);
      const previous = await value();
      // Down cycles Music → Effects → Detail level. Avoid wrapping Auto (index 0)
      // to Lower (index 2): the declared value effect requires a signed one-notch move.
      const atMinimum = await selected().evaluate(node => {
        const select = node.querySelector('select');
        return select ? select.selectedIndex === 0 : Number.parseFloat(node.querySelector('output')?.textContent ?? '') === 0;
      });
      const direction = atMinimum ? 'Right' : 'Left';
      await press(leader(), direction, async () => await value() !== previous, 'phone changes TV setting', { expect: 'value', delta: (['Up', 'Left'].includes(direction) ? -1 : 1) });
      await targetsFit(leader());
      await h.shot(`10-settings-tv-after-rotation-${String(rotation + 1)}-${String(size.width)}x${String(size.height)}`);
      await shotPhone(leader(), `10-settings-phone-rotation-${String(rotation + 1)}-${String(size.width)}x${String(size.height)}`, 'remote');
    }
    await press(leader(), 'Cross', () => visible(leader().locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button')), 'Settings Cross returns to lobby', { expect: 'group' });
  }, 180000);

  appFaults.push(...failures.map(failure => new Error(failure)));
  if (appFaults.length) throw new AggregateError(appFaults, 'X-11-tv-selection: App faults found; independent post-conditions completed');
}
