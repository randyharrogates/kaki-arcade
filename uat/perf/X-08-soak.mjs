import { chooseLevel, readyPhones } from '../slices/T-17-one-level.mjs';
/** @typedef {import('playwright').Page} Page */
/** @typedef {import('../../tools/perf/soak.ts').SoakBrowserState} State */
/** @type {import('../../tools/perf/browser.ts').Scenario} */
const scenario = {
  name: 'X-08-soak',
  frameReason: 'D-385 development stability soak; frame budgets assessed separately in production',
  inputReason: 'PERF-030 records every scripted press/release separately',
  feedbackReason: 'PERF-030 stability soak does not assess visual feedback',
  async afterCapture(h) { await h.shot('soak-host'); if (h.phones[0]) await h.shot('soak-phone', h.phones[0]); },
  async run(h, capture) {
    const minutes = Number(process.env.KAKI_SOAK_MIN ?? 30);
    if (!Number.isFinite(minutes) || minutes <= 0 || capture.build !== 'development' || h.maxPhones !== 8) throw Error('X-08 requires development, eight phones and positive KAKI_SOAK_MIN');
    const result = { elapsedMs: 0, phones: 8, completedGames: /** @type {string[]} */ ([]), heap: /** @type {import('../../tools/perf/soak.ts').HeapSample[]} */ ([]), crashes: /** @type {string[]} */ ([]), inputs: Array.from({ length: 8 }, () => /** @type {import('../../tools/perf/soak.ts').InputObservation[]} */ ([])), views: Array.from({ length: 8 }, () => /** @type {import('../../tools/perf/soak.ts').ViewObservation[]} */ ([])) };
    capture.soak = result;
    let seed = 808;
    const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    let watching = true;
    /** @param {Page} page @param {string} name */
    function watch(page, name) {
      page.on('crash', () => { if (watching) result.crashes.push(`${name}: renderer crash`); });
      page.on('pageerror', error => { if (watching) result.crashes.push(`${name}: ${error.message}`); });
      page.on('close', () => { if (watching) result.crashes.push(`${name}: closed`); });
    }
    watch(h.host, 'host');
    const disconnected = () => { if (watching) result.crashes.push('browser disconnected'); };
    h.browser.on('disconnected', disconnected);
    for (let i = 0; i < 8; i++) {
      const { page } = await h.joinPhone(`Soak ${String(i + 1)}`); watch(page, `phone ${String(i + 1)}`);
      await page.evaluate(() => {
        Reflect.set(window, '__soakTimes', { down: null, up: null });
        for (const type of ['pointerdown', 'pointerup', 'pointercancel']) document.addEventListener(type, () => {
          const times = window.__soakTimes;
          times[type === 'pointerdown' ? 'down' : 'up'] = performance.timeOrigin + performance.now();
        }, { capture: true });
        const history = /** @type {{layout:string|null, view:string|null, phase:string|null, at:number}[]} */ ([]);
        Reflect.set(window, '__soakHistory', history);
        const tick = () => {
          const layout = document.querySelector('.ka-layout-engine:not(.ka-layout-ghost)')?.getAttribute('data-revision') ?? null;
          const controls = document.querySelector('[data-soak-private]');
          const view = controls?.getAttribute('data-soak-private') ?? null, phase = controls?.getAttribute('data-soak-phase') ?? null;
          const last = history.at(-1);
          if (last?.layout !== layout || last.view !== view || last.phase !== phase) {
            history.push({ layout, view, phase, at: performance.timeOrigin + performance.now() });
            if (history.length > 120) history.shift();
          }
          requestAnimationFrame(tick);
        }; requestAnimationFrame(tick);
      });
    }
    await h.host.evaluate(() => {
      const state = /** @type {State} */ ({ arm: null, layouts: {}, views: {}, layoutTimes: {}, viewTimes: {}, completed: [], disconnected: false, offsetMs: 0 });
      Reflect.set(window, '__soak', state);
      const peers = window.__kakiPerfPeers;
      for (const peer of peers) peer.addEventListener('connectionstatechange', () => { if (['disconnected', 'failed', 'closed'].includes(peer.connectionState)) state.disconnected = true; });
      Reflect.set(window, '__kakiSoak', /** @param {{kind:'step', inputs:{frames:ReadonlyMap<string,{held:number,axes:readonly number[]}>,actions:readonly {player:string,control:string,value?:string|number}[]}} | {kind:'layout'|'view',seat:number,revision:number|null} | {kind:'complete',gameId:string} | {kind:'connection',connected:boolean}} event */ event => {
        const now = performance.timeOrigin + performance.now() + state.offsetMs;
        if (event.kind === 'layout') { state.layouts[String(event.seat)] = event.revision; state.layoutTimes[String(event.seat)] = now; }
        if (event.kind === 'view') { state.views[String(event.seat)] = event.revision; state.viewTimes[String(event.seat)] = now; }
        if (event.kind === 'complete') state.completed.push(event.gameId);
        if (event.kind === 'connection' && !event.connected) state.disconnected = true;
        if (event.kind !== 'step' || !state.arm) return;
        const arm = state.arm, frame = event.inputs.frames.get(arm.player);
        const held = !!frame && (frame.held !== 0 || frame.axes.some(axis => axis !== 0));
        if (arm.pressedMs !== null && arm.appliedMs === null && (arm.continuous ? held : event.inputs.actions.some(a => a.player === arm.player && a.control === arm.control && a.value === arm.value))) arm.appliedMs = now;
        if (arm.releasedMs !== null && arm.clearedMs === null && frame && !held) arm.clearedMs = now;
      });
    });
    const clocks = /** @type {Record<string,{offsetMs:number,uncertaintyMs:number}>} */ ({});
    Object.assign(result, { clocks, seed: 808 });
    /** @param {Page} page @param {string} name */
    async function calibrate(page, name) {
      let offsetMs = 0, uncertaintyMs = Infinity;
      for (let i = 0; i < 5; i++) {
        const before = performance.timeOrigin + performance.now();
        const remote = await page.evaluate(() => performance.timeOrigin + performance.now());
        const after = performance.timeOrigin + performance.now(), uncertainty = (after - before) / 2;
        if (uncertainty < uncertaintyMs) { offsetMs = (before + after) / 2 - remote; uncertaintyMs = uncertainty; }
      }
      clocks[name] = { offsetMs, uncertaintyMs };
      return offsetMs;
    }
    await h.host.evaluate(offset => { window.__soak.offsetMs = offset; }, await calibrate(h.host, 'host'));
    const cdp = await h.host.context().newCDPSession(h.host);
    await cdp.send('Performance.enable');
    let began = 0, nextHeap = 0;
    async function heap() {
      await h.host.evaluate(offset => { window.__soak.offsetMs = offset; }, await calibrate(h.host, 'host'));
      await cdp.send('HeapProfiler.collectGarbage');
      const metrics = await cdp.send('Performance.getMetrics');
      const bytes = metrics.metrics.find(m => m.name === 'JSHeapUsedSize')?.value;
      if (!bytes) throw Error('Missing Chromium JS heap metric');
      result.heap.push({ elapsedMs: began ? performance.now() - began : 0, bytes });
      nextHeap = performance.now() + 55000;
    }
    /** @param {string} label */
    async function activate(label) {
      await h.host.getByRole('button', { name: label, exact: true }).filter({ visible: true }).waitFor();
      for (let i = 0; i < 60; i++) {
        if (await h.host.evaluate(label => document.activeElement?.textContent.trim() === label, label)) { await h.host.keyboard.press('Enter'); await h.host.waitForTimeout(300); return; }
        await h.host.keyboard.press('ArrowRight');
      }
      throw Error(`Keyboard cannot reach ${label}`);
    }
    /** @param {string} game */
    async function start(game) {
      for (const phone of h.phones) await phone.evaluate(() => { window.__soakHistory.splice(0); });
      if (await h.host.getByRole('main', { name: 'Host lobby', exact: true }).count()) await h.host.keyboard.press('Enter');
      await h.host.getByRole('main', { name: 'Game picker', exact: true }).waitFor();
      for (let i = 0; i < 4 && !await h.host.locator(`[data-game="${game}"][data-focused="true"]`).count(); i++) { await h.host.keyboard.press('ArrowRight'); await h.host.waitForTimeout(250); }
      await h.host.locator(`[data-game="${game}"][data-focused="true"]`).waitFor();
      await h.host.keyboard.press('Enter');
      await h.host.getByRole('button', { name: 'Start', exact: true }).filter({ visible: true }).waitFor();
      await h.host.keyboard.press('Enter');
      await h.host.locator('.team-screen, .tr-level-select, [data-tr-texture-bytes], .pp-table, .rz-question').filter({ visible: true }).first().waitFor({ timeout: 60000 });
      if (await h.host.getByRole('main', { name: 'Team setup', exact: true }).count()) await activate('Start');
      if (game === 'tabao-rush') {
        const leader = h.phones[0]; if (!leader) throw Error('Missing leader');
        await chooseLevel(h, leader, 0); await readyPhones(h.phones);
        await leader.getByRole('button', { name: 'Skip tutorial', exact: true }).click();
      }
    }
    /** @param {Page} phone @param {number} i */
    async function input(phone, i) {
      const root = phone.locator('.ka-layout-engine:not(.ka-layout-ghost)');
      const buttons = root.locator('[data-part] button:not([aria-disabled="true"]):not(:disabled)').filter({ visible: true });
      const count = await buttons.count();
      const sticks = root.locator('.ka-stick').filter({ visible: true });
      const moving = await sticks.count() > 0 && (count === 0 || random() < 0.5);
      if (!count && !moving) return;
      const target = moving ? sticks.first() : buttons.nth(Math.floor(random() * count));
      const detail = await target.evaluate(node => ({ control: node.closest('[data-part]')?.getAttribute('data-part') ?? '', kind: node.closest('[data-kind]')?.getAttribute('data-kind'), id: node.getAttribute('data-control') ?? '' }));
      // Game buttons send continuous frames; options and grid send discrete actions.
      const arm = { player: `seat-${String(i + 1)}`, control: detail.control, value: detail.kind === 'grid' ? Number(detail.id.split(':').at(-1)) : detail.id.slice(detail.control.length + 1), continuous: moving || detail.kind === 'button' || detail.kind === 'dpad', pressedMs: null, appliedMs: null, releasedMs: null, clearedMs: null };
      const offset = await calibrate(phone, `phone-${String(i + 1)}`);
      await h.host.evaluate(arm => { const state = window.__soak; state.arm = arm; }, arm);
      // Trusted input timestamps are copied back without putting timing in the protocol.
      await phone.evaluate(() => { Reflect.set(window, '__soakTimes', { down: null, up: null }); });
      // Arm before pointerdown; host times are epoch timestamps on the same machine.
      await h.host.evaluate(() => { const s = window.__soak; if (s.arm) s.arm.pressedMs = performance.timeOrigin + performance.now(); });
      const box = await target.boundingBox(); if (!box) return;
      const thumb = await h.thumbs(phone);
      try {
        await thumb.down({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
        if (moving) await thumb.move([{ x: box.x + box.width / 2 + (random() < 0.5 ? -34 : 34), y: box.y + box.height / 2 + (random() < 0.5 ? -21 : 21) }], { steps: 1, everyMs: 0 });
        await phone.waitForTimeout(89);
      } finally { try { await thumb.up(); } finally { await thumb.dispose(); } }
      await h.host.evaluate(() => { const s = window.__soak; if (s.arm) s.arm.releasedMs = performance.timeOrigin + performance.now(); });
      await phone.waitForTimeout(89);
      const times = await phone.evaluate(() => window.__soakTimes);
      const observed = await h.host.evaluate(() => window.__soak.arm);
      if (observed) result.inputs[i]?.push({ pressedMs: times.down === null ? NaN : times.down + offset, appliedMs: observed.appliedMs, releasedMs: times.up === null ? NaN : times.up + offset, clearedMs: observed.clearedMs });
    }
    async function views() {
      const expected = await h.host.evaluate(() => { const s = window.__soak; return { layouts: s.layouts, views: s.views, layoutTimes: s.layoutTimes, viewTimes: s.viewTimes }; });
      await Promise.all(h.phones.map(async (phone, i) => {
        const seat = String(i + 1), beganWaiting = performance.now();
        const offset = await calibrate(phone, `phone-${String(i + 1)}`);
        let layoutAt = null, viewAt = null;
        const layoutSent = expected.layoutTimes[seat] ?? NaN, viewSent = expected.viewTimes[seat] ?? NaN;
        while (performance.now() - beganWaiting <= 1000) {
          const history = await phone.evaluate(() => window.__soakHistory);
          const layout = history.find(s => s.phase === 'playing' && s.layout === String(expected.layouts[seat]));
          const view = history.find(s => s.phase === 'playing' && s.view === String(expected.views[seat]));
          if (layout) layoutAt = Math.max(layoutSent, layout.at + offset);
          if (view) viewAt = Math.max(viewSent, view.at + offset);
          if (layoutAt !== null && viewAt !== null) break;
          await phone.waitForTimeout(21);
        }
        result.views[i]?.push({ sentMs: layoutSent, convergedMs: layoutAt }, { sentMs: viewSent, convergedMs: viewAt });
      }));
    }

    try {
      let gameIndex = 0, warmed = false, nextViews = 0;
      const games = ['tabao-rush', 'peek-poker', 'rabakz'];
      while (!began || performance.now() - began < minutes * 60000) {
        const game = games[gameIndex++ % games.length];
        if (!game) throw Error('Missing game');
        await start(game);
        const gameStart = performance.now(), counts = result.inputs.map(samples => samples.length);
        let completed = false;
        while (performance.now() - gameStart < 900000) {
          completed = await h.host.evaluate(game => window.__soak.completed.includes(game), game);
          if (completed || (began && performance.now() - began >= minutes * 60000)) break;
          for (const [i, phone] of h.phones.entries()) await input(phone, i);
          if (began && performance.now() >= nextHeap) await heap();
          if (began && performance.now() >= nextViews && !await h.host.evaluate(() => window.__soak.completed.length > 0)) { await views(); nextViews = performance.now() + 10000; }
          await h.host.waitForTimeout(100);
        }
        if (!completed && (!began || performance.now() - began < minutes * 60000)) throw Error(`Game ${game} did not complete in 15 minutes`);
        if (completed && result.inputs.some((samples, i) => samples.length === counts[i])) throw Error(`Game ${game} completed without inputs from every phone`);
        if (completed && warmed) result.completedGames.push(game);
        if (completed && !warmed) {
          warmed = true; result.inputs.forEach(samples => samples.splice(0));
          await heap(); began = performance.now();
        }
        if (began && performance.now() - began >= minutes * 60000) break;
        if (!await h.host.getByRole('main', { name: 'Results', exact: true }).isVisible()) await h.host.keyboard.press('Enter');
        await h.host.getByRole('main', { name: 'Results', exact: true }).waitFor();
        await h.host.keyboard.press('Escape');
        await h.host.getByRole('main', { name: 'Game picker', exact: true }).waitFor();
        await h.host.evaluate(() => { window.__soak.completed = []; });
      }
    } catch (error) { result.crashes.push(`Scenario failed: ${error instanceof Error ? error.message : String(error)}`); }
    finally {
      if (await h.host.evaluate(() => window.__soak.disconnected)) result.crashes.push('Phone transport disconnected');
      result.elapsedMs = began ? performance.now() - began : 0;
      await heap();
      watching = false; h.browser.off('disconnected', disconnected); await cdp.detach();
    }
  },
};
export default scenario;
