const geometryModule = `/@fs${new URL('../../tools/uat/hit-box.ts', import.meta.url).pathname}`;
import { tvAction, focusPauseControl, remoteControl } from '../../tools/uat/tv-select';
// PLAT-030, PLAT-033 (console seam only), NN-1, NN-2; PLAT-007/009/023, CTRL-003.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function consoleE2e(h) {
  assert.equal(h.maxPhones, 8, 'C-15 requires eight phones');
  // Enable the existing development gate before the registry module evaluates, including reloads.
  await h.host.addInitScript(() => {
    if (location.pathname === '/host') {
      const url = new URL(location.href); url.searchParams.set('fixture', 'console-e2e'); history.replaceState(null, '', url);
    }
  });
  await h.createRoom();
  /** @type {import('playwright').Page[]} */
  const phones = [];
  for (let i = 1; i <= 8; i++) {
    const { page, ms } = await h.joinPhone(`Phone ${String(i)}`);
    assert.ok(ms <= 5000, 'PERF-021 join to seat <= 5 s'); phones.push(page);
    assert.deepEqual(page.viewportSize(), { width: 844, height: 390 });
  }
  const leader = phones[0] ?? h.host, last = phones[7] ?? h.host; assert.equal(phones.length, 8);
  const timings = { reconnectMs: 0, hostRecoveryMs: 0, recoveryBudget: 'No duration budget in PERFORMANCE.md; PLAT-007 seat hold is 120000 ms' };
  /** @param {string} name */
  const shots = async name => { await h.shot(`${name}-tv`); await h.shot(`${name}-phone1`, leader); await h.shot(`${name}-phone8`, last); };
  /** @param {import('playwright').Page} page */
  const privateText = page => page.locator('.ka-private-panel:not(.ka-private-ghost)').innerText();
  const total = () => h.host.locator('[data-console-total]').innerText();
  const step = () => h.host.locator('[data-console-step]').innerText();
  async function start() {
    await leader.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click();
    await h.host.locator('[data-game="console-e2e"][data-focused="true"]').waitFor();
    await tvAction(h, leader, 'Select');
    await tvAction(h, leader, 'Start');
    await h.host.getByRole('main', { name: 'Console test game' }).waitFor();
    await h.host.waitForFunction(() => !document.querySelector('.host-shell .outgoing'));
    for (const phone of phones) await phone.getByRole('button', { name: 'Advance', exact: true }).waitFor();
  }
  async function privacy() {
    for (const [i, phone] of phones.entries()) {
      const own = `Secret seat-${String(i + 1)} seed 15`;
      assert.ok((await privateText(phone)).includes(own));
      assert.ok(!(await h.hostText()).includes(own), 'Private text absent from TV DOM');
      for (const other of phones) if (other !== phone) assert.ok(!(await h.phoneText(other)).includes(own), 'Private text absent from every other phone DOM');
    }
  }
  await h.step('Eight seated browsers', async () => {
    assert.equal(await h.host.locator('.seat[data-empty="false"]:not(.outgoing *)').count(), 8);
    await shots('01-seated');
  });
  /** @type {unknown} */
  let priorScores;
  await h.step('Completed scores checkpoint before interrupted round', async () => {
    await start();
    for (let round = 0; round < 2; round++) for (const phone of phones) await phone.getByRole('button', { name: 'Advance', exact: true }).click();
    await h.host.getByRole('main', { name: 'Results', exact: true }).waitFor();
    await shots('01-completed-results');
    await tvAction(h, leader, 'Back to game picker');
    await h.host.getByRole('main', { name: 'Game picker', exact: true }).waitFor();
    await h.host.keyboard.press('Escape');
    await h.host.waitForFunction(() => sessionStorage.getItem('kaki.host-reconnect.v1')?.includes('"seat-1":{"console-e2e":16'));
    priorScores = await h.host.evaluate(() => sessionStorage.getItem('kaki.host-reconnect.v1')?.match(/"scores":(\{(?:[^{}]|\{[^{}]*\})*\})/)?.[1]);
  });
  await h.step('Leader picks and starts the module', async () => { await start(); await privacy(); await shots('02-started');
    for (const { width, height } of [{ width: 667, height: 375 }, { width: 844, height: 390 }, { width: 932, height: 430 }]) {
      await leader.setViewportSize({ width, height });
      const menu = await leader.getByRole('button', { name: 'Menu', exact: true }).evaluate(async (button, geometryPath) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite variable source URL; the imported module contract is checked below.
    const geometryHelpers = /** @type {typeof import('../../tools/uat/hit-box')} */ (await import(geometryPath)); return geometryHelpers.hitBox(button); }, geometryModule);
      assert.ok(menu.width >= 89 && menu.height >= 68 && menu.x >= 0 && menu.y >= 0 && menu.x + menu.width <= width && menu.y + menu.height <= height);
      await h.shot(`menu-${String(width)}-${String(height)}`, leader);
    }
    await leader.setViewportSize({ width: 844, height: 390 }); });
  await h.step('All eight phones send play inputs', async () => {
    for (const phone of phones) await phone.getByRole('button', { name: 'Advance', exact: true }).click();
    await h.host.waitForFunction(() => document.querySelector('[data-console-total]')?.textContent === '8');
    await shots('03-play');
  });
  await h.step('Keyboard pause and phone resume', async () => {
    await Promise.all([h.frameStrip('keyboard-pause'), h.host.keyboard.press('Escape')]);
    await h.host.getByRole('dialog', { name: 'Paused', exact: true }).waitFor();
    const frozen = await step(), frozenTotal = await total(); await h.host.waitForTimeout(250); assert.equal(await step(), frozen);
    await shots('04-keyboard-paused');
    for (const { width, height } of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
      for (const { role, phone } of [{ role: 'leader', phone: leader }, { role: 'non-leader', phone: last }]) {
        await phone.setViewportSize({ width, height });
        // D-355: phones drive the TV pause menu; game controls are replaced, not veiled.
        await phone.locator('.phone-game-page[data-paused="true"][data-menu="true"]').waitFor();
        assert.equal(await phone.getByRole('button', { name: 'Advance', exact: true }).count(), 0);
        // phone-route.tsx measures the board via ResizeObserver, then renders area.
        // Wait for that render, not for target geometry to pass its conformance checks.
        await phone.waitForFunction(({ width, height }) => {
          const engine = document.querySelector('.ka-layout-engine:not(.ka-layout-ghost)');
          const board = engine?.closest('.phone-game-controls');
          const box = board?.getBoundingClientRect();
          return innerWidth === width && innerHeight === height && engine instanceof HTMLElement && box?.width !== undefined
            && parseFloat(engine.style.width) === box.width && parseFloat(engine.style.height) === box.height;
        }, { width, height });
        await phone.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => { resolve(null); }))));
        const targets = await phone.locator('.ka-layout-engine button').evaluateAll(async (nodes, geometryPath) => {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite variable source URL; the imported module contract is checked below.
          const geometryHelpers = /** @type {typeof import('../../tools/uat/hit-box')} */ (await import(geometryPath));
          return nodes.filter(node => {
            // Renderer snapshots are inert. Keep every live target, regardless of
            // aria-hidden or ghost classes; visibility can be overridden by children.
            if (node.closest('[inert], [hidden]')) return false;
            const visibility = getComputedStyle(node).visibility;
            if (visibility === 'hidden' || visibility === 'collapse') return false;
            for (let ancestor = /** @type {Element | null} */ (node); ancestor; ancestor = ancestor.parentElement) {
              if (getComputedStyle(ancestor).display === 'none') return false;
            }
            return true;
          }).map(node => {
            const labelledBy = node.getAttribute('aria-labelledby');
            const name = labelledBy
              ? labelledBy.split(/\s+/).map(id => document.getElementById(id)?.textContent ?? '').join(' ').trim()
              : node.getAttribute('aria-label') ?? node.textContent.trim();
            const rect = node.getBoundingClientRect();
            const details = { name, class: node.getAttribute('class'), rect: { x: rect.x, y: rect.y, left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height }, viewport: { width: innerWidth, height: innerHeight } };
            try {
              const r = geometryHelpers.hitBox(node);
              return { ...details, width: r.width, height: r.height, hitRect: r,
                inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, error: null };
            } catch (error) {
              return { ...details, width: null, height: null, inside: false, error: String(error) };
            }
          });
        }, geometryModule);
        const failures = targets.filter(r => Number(r.width) < 55 || Number(r.height) < 55 || !r.inside);
        assert.deepEqual(targets.map(target => target.name).sort(), ['Back', 'Choose', 'Square, not used here', 'Triangle, not used here'], `D-355 live remote targets (${role}): ${JSON.stringify(targets)}`);
        assert.ok(failures.length === 0, `D-355 remote targets retain the 55px touch floor and viewport clearance (${role}): ${JSON.stringify(failures)}`);
        for (const name of ['Resume', 'Quit to picker']) {
          const button = h.host.getByRole('dialog', { name: 'Paused', exact: true }).getByRole('button', { name, exact: true });
          const r = await button.boundingBox(); assert.ok(r && r.width >= 89 && r.height >= 68);
        }
        if (role === 'non-leader') {
          await focusPauseControl(h, phone, 'Quit to picker');
          // Negative checks get one real press and a full host-observation window, never retries.
          await remoteControl(phone, 'Circle').click();
          let polls = 0;
          await h.until(async () => {
            assert.equal(await h.host.getByRole('dialog', { name: 'Paused', exact: true }).count(), 1, 'Non-leader cannot quit');
            assert.equal(await total(), frozenTotal, 'Denied quit retains the real game');
            return ++polls >= 5;
          }, { label: 'Follower quit stays refused', stepMs: 100, timeoutMs: 1800 });
        }
        await h.shot(`paused-${role}-${String(width)}-${String(height)}`, phone);
        await phone.setViewportSize({ width: 844, height: 390 });
      }
    }
    await Promise.all([h.frameStrip('phone-resume'), tvAction(h, leader, 'Resume')]);
    await h.host.getByRole('dialog', { name: 'Paused', exact: true }).waitFor({ state: 'hidden' });
    await h.host.waitForFunction(value => document.querySelector('[data-console-step]')?.textContent !== value, frozen);
    await shots('05-phone-resumed');
  });
  await h.step('Phone pause and keyboard resume', async () => {
    await tvAction(h, last, 'Menu');
    await h.host.getByRole('dialog', { name: 'Paused', exact: true }).waitFor();
    // D-355: disabled phone command lists are replaced by a remote. Quit retains leader-only authority on TV.
    assert.equal(await h.host.getByRole('button', { name: 'Quit to picker', exact: true }).getAttribute('data-leader-only'), 'true');
    await shots('06-phone-paused');
    await Promise.all([h.frameStrip('keyboard-resume'), h.host.keyboard.press('Enter')]);
    await h.host.getByRole('dialog', { name: 'Paused', exact: true }).waitFor({ state: 'hidden' });
    await shots('07-keyboard-resumed');
  });
  await h.step('Phone eight reload retains seat, private state and controller', async () => {
    const before = await privateText(last); const beforeOther = await privateText(leader);
    for (const phone of phones.slice(0, 7)) await phone.evaluate(() => {
      document.documentElement.dataset.c15Disconnect = 'false';
      const observer = new MutationObserver(() => { if (/Host disconnected|Reconnecting|Disconnected/.test(document.body.innerText)) document.documentElement.dataset.c15Disconnect = 'true'; });
      observer.observe(document.body, { subtree: true, childList: true, characterData: true });
      window.addEventListener('c15-stop-observing', () => { observer.disconnect(); }, { once: true });
    });
    const began = performance.now(); await h.reloadPhone(last);
    await last.getByRole('button', { name: 'Advance', exact: true }).waitFor();
    timings.reconnectMs = performance.now() - began;
    assert.ok(timings.reconnectMs < 120000); assert.equal(await privateText(last), before);
    assert.equal(await last.locator('.ka-controller-seat').innerText(), '8');
    assert.equal(await privateText(leader), beforeOther);
    for (const phone of phones.slice(0, 7)) assert.equal(await phone.evaluate(() => { window.dispatchEvent(new Event('c15-stop-observing')); return document.documentElement.dataset.c15Disconnect; }), 'false');
    assert.equal(await total(), '8'); await privacy();
    await last.getByRole('button', { name: 'Advance', exact: true }).click();
    await h.host.waitForFunction(() => document.querySelector('[data-console-total]')?.textContent === '9');
    await shots('08-phone-recovered');
  });
  await h.step('Host reload loses round and restores room and all seats automatically', async () => {
    // Hold navigation briefly so phones can visibly report the real host channel loss.
    await h.host.route('**/host?*', async route => { await new Promise(resolve => setTimeout(resolve, 1000)); await route.continue(); }, { times: 1 });
    let began = 0;
    const sawHostDisconnected = phones.map(() => false);
    let capturedLoss = false;
    /** @type {Promise<unknown> | undefined} */
    let reload;
    await h.frameStrip('host-reload-phone1', leader, { frames: 8, everyMs: 250, checkFrame: async index => {
      if (index === 1) { began = performance.now(); reload = h.host.reload(); }
      for (const [i, phone] of phones.entries()) sawHostDisconnected[i] ||= (await h.phoneText(phone)).includes('Host disconnected');
      if (!capturedLoss && sawHostDisconnected.every(Boolean)) { capturedLoss = true; await h.shot('connection-lost-leader', leader); await h.shot('connection-lost-non-leader', last); }
    } });
    await reload;
    await h.host.getByRole('main', { name: 'Host lobby', exact: true }).waitFor();
    // After a TV reload a phone may be mid-backoff (retries cap at 30 s, PHONE_RETRY_MAX_MS); allow 45 s.
    for (const [i, phone] of phones.entries()) await h.waitSeated(phone, `Phone ${String(i + 1)}`, 45000);
    timings.hostRecoveryMs = performance.now() - began;
    assert.ok(sawHostDisconnected.every(Boolean), 'PLAT-009 all eight phones display Host disconnected before automatic recovery');
    assert.equal((await h.host.getByLabel(/^Room code /).getAttribute('aria-label') ?? '').replace(/^Room code /, '').replace(/\s/g, ''), h.code);
    assert.equal(await h.host.locator('[data-console-total]').count(), 0, 'PLAT-009 running round is lost');
    for (const phone of phones) { assert.equal(await phone.locator('.ka-private-panel').count(), 0); assert.equal(await phone.getByRole('button', { name: 'Advance', exact: true }).count(), 0); }
    assert.deepEqual(await h.host.evaluate(() => sessionStorage.getItem('kaki.host-reconnect.v1')?.match(/"scores":(\{(?:[^{}]|\{[^{}]*\})*\})/)?.[1]), priorScores, 'PLAT-009 prior completed scores survive');
    await shots('09-host-recovered-lobby');
    // Frame-strip helpers mutate a shared capture list: use a second real mid-play reload
    // for the TV strip, rather than running two strip builders concurrently.
    await start();
    await h.frameStrip('host-reload-tv', h.host, { frames: 8, everyMs: 250, checkFrame: async index => { if (index === 1) await h.host.reload(); } });
    // After a TV reload a phone may be mid-backoff (retries cap at 30 s, PHONE_RETRY_MAX_MS); allow 45 s.
    for (const [i, phone] of phones.entries()) await h.waitSeated(phone, `Phone ${String(i + 1)}`, 45000);
    await shots('09-second-host-recovered-lobby');
  });
  await h.step('Fresh round then quit retains players', async () => {
    await start(); assert.equal(await total(), '0'); await privacy();
    await h.reducedMotion(true);
    await tvAction(h, leader, 'Menu'); await tvAction(h, leader, 'Quit to picker');
    await h.host.getByRole('main', { name: 'Game picker', exact: true }).waitFor();
    await shots('10-quit-picker');
    await h.host.keyboard.press('Escape');
    // Quitting must not unseat anyone: the default wait, no reconnect allowance.
    for (const [i, phone] of phones.entries()) await h.waitSeated(phone, `Phone ${String(i + 1)}`);
    await shots('11-quit-keeps-eight');
  });
  await h.step('D-099 room gone keeps linked play and offers new room after quit', async () => {
    await start();
    h.expectSignalError(/WebSocket|Failed to load resource|net::ERR_CONNECTION_REFUSED|net::ERR_ABORTED/);
    for (let i = 1; i <= 8; i++) h.expectSignalError(/WebSocket|Failed to load resource|net::ERR_CONNECTION_REFUSED|net::ERR_ABORTED/, `phone${String(i)}`);
    await h.network.resetSignal();
    // The host's live projection exposes no code once the gone report arrives.
    await h.host.waitForFunction(() => !sessionStorage.getItem('kaki.host-reconnect.v1'), undefined, { timeout: 30000 });
    await leader.getByRole('button', { name: 'Advance', exact: true }).click();
    await h.host.waitForFunction(() => document.querySelector('[data-console-total]')?.textContent === '1');
    await shots('12-gone-keeps-play');
    await h.host.keyboard.press('Escape'); await h.host.getByRole('button', { name: 'Quit to picker', exact: true }).click();
    await h.host.getByRole('button', { name: 'Create a new room', exact: true }).waitFor();
    assert.equal(await h.host.getByLabel(/^Room code /).count(), 0);
    assert.equal(await h.host.getByText('Enter: pick a game', { exact: true }).isVisible(), false);
    assert.equal(await h.host.getByText('J: join from this keyboard', { exact: true }).isVisible(), false);
    for (const [i, phone] of phones.entries()) {
      await phone.getByText('Join the new room on the TV.', { exact: true }).waitFor();
      assert.equal(await phone.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').count(), 0);
      await h.shot(`closed-room-phone-${String(i + 1)}`, phone);
    }
    await shots('13-gone-new-room-offer');
  });
  await writeFile(join(h.evidence, 'recovery-timings.json'), JSON.stringify(timings, null, 2) + '\n');
}
