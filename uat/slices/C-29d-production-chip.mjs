import '../../tools/uat/register.mjs';
const { duration } = await import('../../packages/ui/src/motion-tokens');
const { TUTORIAL_LEVEL } = await import('../../games/tabao-rush/src/rules/tutorial');
const { FIRST_KITCHEN } = await import('../../games/tabao-rush/src/levels/catalogue');
const { ROOM_SLOT } = await import('../../games/tabao-rush/host/card-layout');
const { phaseWait, budgetStep } = await import('../../tools/uat/phase-budget');
const { createRequestPhaseTracker, isUnexpectedRequest } = await import('../../tools/uat/request-phase');
const { readyPhones } = await import('../../tools/uat/cook-picker');
const { rabakzStage, checkRabakzShot } = await import('../../tools/uat/rabakz-stage');
const { sampleRoomCodeResize, roomCodeVisibility } = await import('../../tools/uat/room-code-visibility');
const { assertClockRunning, withClockRunning } = await import('../../tools/uat/helpers');
const { resizeViewport } = await import('../../tools/uat/viewport');
const { tvAction } = await import('../../tools/uat/tv-select');
const { prepareController } = await import('../../tools/uat/controller');
const { chooseLevel, stick } = await import('./T-17-one-level.mjs');
// PERF-023, PLAT-034, PLAT-035; D-315. Production pixels through real paired inputs only.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function productionChip(h) {
  assert.equal(h.maxPhones, 3, 'Use --phones 3');
  const html = await budgetStep(h, 'check production HTML', async () => (await h.host.request.get(h.origin)).text());
  assert.ok(!html.includes('/@vite/client') && html.includes('/assets/'), 'Production build required');
  /** @type {import('playwright').Page[]} */ const phones = [];
  await budgetStep(h, 'install host clock', () => h.host.clock.install());
  /** Paused clocks need simulation time as well as real Web Animation time.
   * @param {() => Promise<boolean>} predicate @param {string} label */
  async function until(predicate, label) {
    await phaseWait(h, predicate, label, 100);
  }
  /** T-19: keep pressing until the receiving state acknowledges the action.
   * @param {import('playwright').Locator} button @param {() => Promise<boolean>} changed */
  async function press(button, changed) {
    return budgetStep(h, 'tutorial input acknowledgement', async () => {
      for (let n = 0; n < 10; n++) {
        if (await changed()) return;
        if (await button.isVisible()) await budgetStep(h, 'press tutorial button', () => button.click());
        await budgetStep(h, 'clock.runFor blocked (200 ms)', () => h.host.clock.runFor(200), 15000); await h.host.waitForTimeout(100);
      }
      assert.ok(await changed(), 'Input acknowledged');
    });
  }
  // RoomCode measures after slow; fadeChip then enters/crossfades over base.
  // Real-time waits alone cannot settle either on the paused host timeline.
  async function settleChip() {
    await budgetStep(h, 'settle room chip measurement and fade', () => h.host.clock.runFor(duration.slow + duration.base), 15000);
    const settled = () => h.host.locator('.room-code-chip:not([data-outgoing])').evaluateAll(chips =>
      chips.length === 1 && chips.every(el => getComputedStyle(el).opacity === '1' && el.getAnimations().length === 0)
      && !document.querySelector('.room-code-chip[data-outgoing]'));
    if (!await settled()) await budgetStep(h, 'final room chip settle step (100 ms)', () => h.host.clock.runFor(100), 15000);
    await h.check('room chip settled within slow + base + 100 ms', async () => { assert.ok(await settled()); });
  }
  /** D-472: include incoming and outgoing visible chips, with browser layout-unit edges.
   * @param {string} label */
  async function clearance(label) {
    const result = await h.host.evaluate(({ tutorialLevel, roundLevel }) => {
      /** @typedef {{x:number,y:number,width:number,height:number}} Box */
      const root = document.querySelector('[data-tr-kitchen-bounds]');
      /** @type {Box | null} */
      const kitchen = root ? /** @type {Box | null} */ (JSON.parse(root.getAttribute('data-tr-kitchen-bounds') ?? 'null')) : null;
      /** @type {Box[]} */
      const cards = root ? /** @type {Box[]} */ (JSON.parse(root.getAttribute('data-tr-card-bounds') ?? '[]')) : [];
      const scale = innerWidth / 1920;
      const board = (/** @type {Box} */ box) => ({ x: box.x * scale, y: box.y * scale, width: box.width * scale, height: box.height * scale });
      // Cross-check copies the geometry model's constants, without reading the app's bounds or kitchenFit().
      // Both affine destinations must be reserved during the switch. At rest the
      // tutorial is 1:1, shifted left; the round fits above its three order cards.
      const canvas = document.querySelector('canvas[aria-label="Wok the Fudge kitchen"]')?.getBoundingClientRect();
      const source = (/** @type {{width:number,height:number}} */ level) => {
        const tile = 120, depth = 0.866, wall = 1.2;
        const centreY = Math.min(540, 1080 - 55 - 144 - 55 - level.height * depth * tile / 2);
        return {x: 960 - level.width * tile / 2 - 21,
          y: centreY - level.height * depth * tile / 2 - wall * tile / 2 - 13,
          width: level.width * tile + 2 * 21,
          height: level.height * tile * depth + wall * tile / 2 + 13 + 13};
      };
      const tutorial = source(tutorialLevel), round = source(roundLevel);
      const bottom = 1080 - 55 - (3 * 89 + 2 * 5) - 5;
      const fit = Math.min(1, (1920 - 2 * 55) / round.width, (bottom - 60) / round.height);
      const fitted = {x:(1920-round.width*fit)/2, y:bottom-round.height*fit, width:round.width*fit, height:round.height*fit};
      const tutorialBox = {...tutorial, x:tutorial.x-Math.round((1920-1187)/2)};
      const visibleTutorial = document.querySelector('.tr-tutorial:not([hidden])');
      const exiting = visibleTutorial && [...visibleTutorial.querySelectorAll('*')].some(el => el.getAnimations().some(a =>
        a.effect instanceof KeyframeEffect && a.effect.getKeyframes().at(-1)?.opacity === '0'));
      const candidates = visibleTutorial ? exiting ? [tutorialBox, fitted] : [tutorialBox] : [fitted];
      const toCanvas = (/** @type {Box} */ box) => ({x:(canvas?.x ?? 0)+box.x*(canvas?.width ?? 0)/1920,
        y:(canvas?.y ?? 0)+box.y*(canvas?.height ?? 0)/1080,
        width:box.width*(canvas?.width ?? 0)/1920,height:box.height*(canvas?.height ?? 0)/1080});
      const rail = document.querySelector('.tr-tutorial:not([hidden]) .tr-tutorial-rail')?.getBoundingClientRect();
      const obstacles = [...(kitchen ? [board(kitchen)] : []), ...cards.map(board), ...(rail ? [rail] : [])];
      const lu = (/** @type {number} */ value) => Math.round(value * 64) / 64;
      const overlap = (/** @type {Box} */ a, /** @type {Box} */ b) => lu(a.x) < lu(b.x + b.width) && lu(a.x + a.width) > lu(b.x) && lu(a.y) < lu(b.y + b.height) && lu(a.y + a.height) > lu(b.y);
      const collisions = [...document.querySelectorAll('.room-code-chip')].filter(el => {
        const style = getComputedStyle(el);
        return Number(style.opacity) > 0 && style.visibility !== 'hidden' && style.display !== 'none';
      }).flatMap(el => {
        const rect = el.getBoundingClientRect();
        return obstacles.filter(box => overlap(rect, box)).map(box => ({ outgoing: el.hasAttribute('data-outgoing'), chip: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, obstacle: box }));
      });
      const published = kitchen ? board(kitchen) : null;
      const contains = (/** @type {Box} */ outer, /** @type {Box} */ inner) =>
        lu(outer.x) <= lu(inner.x) && lu(outer.y) <= lu(inner.y)
        && lu(outer.x+outer.width) >= lu(inner.x+inner.width) && lu(outer.y+outer.height) >= lu(inner.y+inner.height);
      return { published: kitchen !== null, collisions, containsDrawnKitchen: !!canvas && !!published && candidates.every(box => contains(published, toCanvas(box))) };
    }, {tutorialLevel: {width: TUTORIAL_LEVEL.width, height: TUTORIAL_LEVEL.height}, roundLevel: {width: FIRST_KITCHEN.width, height: FIRST_KITCHEN.height}});
    await h.check(`${label}: published drawn kitchen bounds`, () => { assert.ok(result.published); });
    await h.check(`${label}: published bounds enclose independent canvas kitchen geometry`, () => { assert.ok(result.containsDrawnKitchen); });
    await h.check(`${label}: every visible chip clears kitchen, rail and cards`, () => { assert.deepEqual(result.collisions, []); });
  }
  const readStage = () => h.host.locator('.rz-frame, main[aria-label="Results"]').evaluateAll(rabakzStage);
  /** @param {string} name @param {'scoreboard'} [stage] */
  async function capture(name, stage) {
    return budgetStep(h, `capture ${name}`, async () => {
      for (const [width, height] of [[1920, 1080], [1280, 720]]) {
        assert.ok(width && height); await resizeViewport(h.host, { width, height });
        await budgetStep(h, 'clock.runFor blocked (600 ms)', () => h.host.clock.runFor(600), 15000); await h.host.waitForTimeout(600);
        await settleChip();
        const chip = h.host.locator('.room-code-chip:not([data-outgoing])');
        assert.ok(await chip.isVisible(), `${name}: chip visible`);
        assert.equal(await chip.evaluate(el => getComputedStyle(el).opacity), '1', `${name}: chip fully opaque at capture`);
        if(name.startsWith('wok-kaki'))assert.equal(await chip.getAttribute('data-fit'),'fits',`${name}: chip must avoid reserved content`);
        assert.equal((await chip.locator('strong').innerText()).replace(/\s/g, ''), h.code);
        if (name.startsWith('ali-bomb-') || name.startsWith('rabakz-')) {
          const text = await chip.innerText();
          assert.equal(text.replace(/\s/g, ''), h.code, `${name}: code only at ${String(width)}`);
          assert.equal(await chip.locator('span, a').count(), 0, `${name}: no join address or URL`);
          assert.ok(!text.includes('/play') && !text.includes(new URL(h.origin).host), `${name}: no join address text`);
        }
        if (name.startsWith('wok-kaki-')) await clearance(`${name}-${String(width)}`);
        const label = `${name}-${String(width)}`;
        if (stage) await checkRabakzShot(h, label, stage, readStage);
        else await h.shot(label);
      }
    });
  }
  /** Drive the visible co-op picker with the paired leader before any human readies.
   * @param {import('playwright').Page} leader */
  async function fillActiveKitchen(leader) {
    const picker = h.host.locator('.tr-cook-picker:not([hidden])');
    const controls = leader.locator('.ka-layout-engine:not(.ka-layout-ghost)');
    await controls.locator('[data-part="move"] .ka-stick').waitFor();
    await prepareController(leader);
    const team = picker.locator('.tr-cook-team');
    const releasedCursor = picker.locator('.tr-cook-cursor[data-held="false"]').filter({ has: h.host.getByLabel('Seat 1', { exact: true }) });
    /** Hold to the end of the grid or rail and wait for the TV to receive the release.
     * @param {number} x @param {number} y @param {import('playwright').Locator} target */
    async function move(x, y, target) {
      await stick(leader, x, y, () => target.waitFor({ timeout: 5000 }));
      await releasedCursor.waitFor({ state: 'attached', timeout: 5000 });
    }
    await team.filter({ hasText: 'Team size · 3 cooks' }).waitFor();
    await move(0, 1, team.filter({ hasText: 'Team size ‹ 3 ›' }));
    await move(1, 0, team.filter({ hasText: 'Team size ‹ 8 ›' }));
    await controls.locator('[data-part="circle"] button').click();
    const bots = picker.locator('.tr-cook-person:visible').filter({ hasText: /Bot [4-8].*✓ Ready/ });
    await bots.nth(4).waitFor();
    const botRows = await bots.allInnerTexts();
    assert.equal(botRows.length, 5, 'Three paired cooks joined by five ready bots');
    await h.shot('production-eight-cook-picker-1920');
    await controls.locator('[data-part="cross"] button').click();
    await team.filter({ hasText: 'Team size · 8 cooks' }).waitFor();
    // The saved grid cell is in the bottom row and its head now belongs to a bot.
    await move(0, -1, leader.locator('.ka-controller-heading').filter({ hasText: /^Cap · ○ to take$/ }));
    return botRows;
  }
  let failed = false;
  try {
    for (const [game, switchWidth] of /** @type {[string, number][]} */ ([['tabao-rush', 1920], ['tabao-rush', 1280], ['peek-poker', 1920], ['rabakz', 1920]])) {
      await budgetStep(h, `${game}: production chip flow`, async () => {
        await h.host.clock.resume();
        await h.host.goto(h.origin);
        await h.host.evaluate(() => { sessionStorage.clear(); localStorage.removeItem('kaki.host-reconnect.v1'); });
        const oldCode = h.code; await h.createRoom(); assert.notEqual(h.code, oldCode);
        for (let index = 0; index < 3; index++) {
          const phone = phones[index] ?? await h.newPhone(); phones[index] = phone;
          // Reuse three contexts; discard remembered seats before joining a new group.
          await phone.goto(h.origin); await phone.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
          await h.openJoin(phone, `Player ${String(index + 1)}`);
          await budgetStep(h, 'click Join', () => phone.getByRole('button', { name: 'Join', exact: true }).click());
          await h.waitSeated(phone, `Player ${String(index + 1)}`);
        }
        const leader = phones[0]; assert.ok(leader);
        await budgetStep(h, 'click Pick a game', () => leader.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click());
        for (let n = 0; n < 3 && !await h.host.locator(`[data-game="${game}"][data-focused="true"]`).count(); n++) {
          await tvAction(h, leader, 'Next');
        }
        await h.host.locator(`[data-game="${game}"][data-focused="true"]`).waitFor();
        await tvAction(h, leader, 'Select');
        await tvAction(h, leader, 'Start');
        if (game === 'tabao-rush') {
          await chooseLevel(h,leader);
          // Pairing HTTP probes/creation and anonymous counts are the only non-asset endpoints.
          // Sources: packages/netcode/src/pairing.ts, apps/web/src/browser.ts.
          /** @type {Promise<{url:string, page:string, time:string, hostTimeMs:number, phase:string, unexpected:boolean}>[]} */
          const pendingRequests = [];
          const samplePhase = createRequestPhaseTracker();
          // The TV prewarms a visible Results layer under the kitchen with an inert wrapper.
          const activeResults = 'main[aria-label="Results"]:not([inert], [inert] *)';
          const observeAssets = (/** @type {import('playwright').Request} */ request) => {
            const url = new URL(request.url());
            if (url.origin !== new URL(h.origin).origin) return;
            const time = new Date().toISOString();
            // Sample the host DOM on receipt, including for requests made by phones.
            // Tutorial wins over the outgoing picker's crossfade at the boundary.
            const snapshot = samplePhase(h.host.evaluate(selector => ({
              hostTimeMs: performance.now(),
              phase: document.querySelector(selector)?.checkVisibility() ? 'results'
                : document.querySelector('.tr-tutorial:not([hidden])') ? 'tutorial'
                : document.querySelector('.tr-cook-picker:not([hidden])') ? 'picker' : 'kitchen',
            }), activeResults));
            const pairingEndpoint = /^\/rooms(?:\/[A-Z0-9]+\/(?:host|phone))?$/.test(url.pathname);
            const countsBeacon = url.pathname === '/counts';
            pendingRequests.push(snapshot.then(state => ({ url: request.url(), page: request.frame().page() === h.host ? 'host' : `phone-${String(phones.indexOf(request.frame().page()) + 1)}`,
              time, ...state, unexpected: isUnexpectedRequest(state.phase, pairingEndpoint || countsBeacon) })));
          };
          const observingFrom = new Date().toISOString();
          for (const page of [h.host, ...phones]) page.on('request', observeAssets);
          try {
            const tutorial = h.host.locator('.tr-tutorial:not([hidden])');
            const botRows = switchWidth === 1920 ? await fillActiveKitchen(leader) : [];
            await readyPhones(phones,h.host);
            await tutorial.waitFor();
            await h.host.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
            await clearance('first tutorial entry before settled measure');
            await h.host.waitForTimeout(duration.slow);
            await h.host.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
            await h.host.clock.pauseAt(await h.host.evaluate(() => Date.now()) + 50);
            await capture('wok-kaki-tutorial');
            await resizeViewport(h.host, { width: switchWidth, height: switchWidth * 1080 / 1920 }); await budgetStep(h, 'clock.runFor blocked (600 ms)', () => h.host.clock.runFor(600), 15000); await h.host.waitForTimeout(600);
            /** @type {boolean[]} */ const chipStrip = [];
            /** @type {number[]} */ const stripTimestamps = [];
            const strip = h.frameStrip(`tutorial-to-kitchen-chip-clearance-${String(switchWidth)}`, h.host, { frames: 10, everyMs: 150, timestamps: stripTimestamps, checkFrame: async index => {
              if (index === 1) {
                await press(leader.getByRole('button', { name: 'Skip tutorial', exact: true }), async () => !await tutorial.isVisible());
              }
              await clearance(`switch frame ${String(index)} before clock step`);
              await budgetStep(h, 'clock.runFor blocked (100 ms)', () => h.host.clock.runFor(100), 15000);
              await clearance(`switch frame ${String(index)}`);
              const hidden = await h.host.locator('.room-code-chip').evaluateAll(chips => !chips.some(el => {
                const style = getComputedStyle(el);
                return style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;
              }));
              chipStrip.push(hidden);
            } });
            await strip;
            let hiddenAt = null, longestHiddenMs = 0;
            for (const [index, hidden] of chipStrip.entries()) {
              const time = stripTimestamps[index];
              await h.check('strip timestamp exists', () => { assert.ok(typeof time === 'number'); });
              if (typeof time !== 'number') continue;
              if (hidden) hiddenAt ??= time;
              if (hiddenAt !== null) {
                longestHiddenMs = Math.max(longestHiddenMs, time-hiddenAt);
                if (!hidden) hiddenAt = null;
              }
            }
            h.note(`tutorial-to-kitchen-${String(switchWidth)} longest sampled chip hide (ms)`, longestHiddenMs);
            await until(async () => !await tutorial.isVisible(), 'kitchen');
            await settleChip();
            await capture('wok-kaki-kitchen');
            const chip=h.host.locator('.room-code-chip:not([data-outgoing])');
            const rect=await chip.boundingBox();assert.ok(rect);
            // D-461 places the compact code in the right HUD column.
            const scale=1280/1920;
            // Both sides are rounded to 1/64 px before comparing: an allowance of at most 1/64 px, as R-04 uses (-1/64).
            // The 1280 slot edge (1243.333…) is not representable; the measured excess was 4e-5 px of float noise.
            const lu=(/** @type {number} */ v)=>Math.round(v*64)/64;
            assert.ok(lu(rect.x)>=lu(ROOM_SLOT.x*scale) && lu(rect.y)>=lu(ROOM_SLOT.y*scale) && lu(rect.x+rect.width)<=lu((ROOM_SLOT.x+ROOM_SLOT.width)*scale) && lu(rect.y+rect.height)<=lu((ROOM_SLOT.y+ROOM_SLOT.height)*scale),`Kitchen chip stays in the right HUD column: chip ${JSON.stringify(rect)}, slot ${JSON.stringify({x:ROOM_SLOT.x*scale,y:ROOM_SLOT.y*scale,right:(ROOM_SLOT.x+ROOM_SLOT.width)*scale,bottom:(ROOM_SLOT.y+ROOM_SLOT.height)*scale})}`);
            if (switchWidth === 1920) {
              // capture() ends at 1280. Restore the production workload viewport.
              await resizeViewport(h.host, { width: 1920, height: 1080 });
              const startedAt = Date.now();
              // Captures leave the host clock paused. Let the production round expire
              // naturally; runFor executes every timer/frame and can consume the wall
              // budget without a blocked individual step. Keep requests observed until
              // the incoming Results screen is visible and interactive.
              await budgetStep(h, 'resume production round clock', () => h.host.clock.resume(), 15000);
              await budgetStep(h, 'production round clock is running', () => assertClockRunning(h.host, 'PERF-023'), 15000);
              const results = h.host.locator(activeResults);
              const prepared = h.host.locator('[data-prepared] main[aria-label="Results"]');
              const foregroundKitchen = () => h.host.evaluate(selector =>
                !document.querySelector(selector)
                && document.querySelector('canvas[aria-label="Wok the Fudge kitchen"]:not([inert], [inert] *)')?.checkVisibility() === true,
              activeResults);
              let attemptedEndShot = false;
              await h.until(async () => {
                if (await results.isVisible()) return true;
                if (!attemptedEndShot && await prepared.isVisible()) {
                  attemptedEndShot = true;
                  await h.check('PERF-023 near-end still shows the foreground kitchen throughout capture', async () => {
                    assert.ok(await foregroundKitchen(), 'Kitchen active before the near-end still');
                    await h.shot('production-round-end-1920', h.host, undefined, false);
                    assert.ok(await foregroundKitchen(), 'Kitchen active after the near-end still');
                  });
                }
                return false;
              }, { label: 'PERF-023 full production round ends', stepMs: 1000, timeoutMs: 900000 });
              const wallMs = Date.now() - startedAt;
              await h.check('PERF-023 near-end capture window observed', () => { assert.ok(attemptedEndShot); });
              const scoreLabel = results.locator('.winner-score .coop-score-phrase').first();
              await scoreLabel.waitFor();
              const scoreText = await scoreLabel.innerText();
              const points = /^(\d[\d,]*) points?$/.exec(scoreText)?.[1];
              const score = points === undefined ? null : Number(points.replaceAll(',', ''));
              await writeFile(`${h.evidence}/perf023-active-kitchen.json`, JSON.stringify({
                viewport: h.host.viewportSize(), humans: phones.length, botRows, scoreText, score,
                requests: 'perf023-requests-1920.json',
              }, null, 2));
              await h.check('PERF-023 bot kitchen served an order before natural Results', () => {
                assert.ok(score !== null && score > 0, `Expected a positive co-op score, received ${scoreText}`);
              });
              await h.shot('production-scored-results-1920');
              assert.equal(await scoreLabel.innerText(), scoreText, 'Active Results retained the score across capture');
              await writeFile(`${h.evidence}/perf023-round-clock.json`, JSON.stringify({ width: switchWidth, clockMode: 'natural', wallMs,
                wallBudgetMs: 900000, roundSeconds: 210 }, null, 2));
            }
          } finally {
            for (const page of [h.host, ...phones]) page.off('request', observeAssets);
            const observingUntil = new Date().toISOString();
            const requests = await Promise.all(pendingRequests);
            const assetRequests = requests.filter(request => request.unexpected);
            await writeFile(`${h.evidence}/perf023-requests-${String(switchWidth)}.json`, JSON.stringify({ observingFrom, observingUntil, observedPages: 1 + phones.length, requests, unexpected: assetRequests }, null, 2));
            await h.check('PERF-023 endpoint allowlist: zero unexpected app-origin requests from tutorial to results', () => { assert.deepEqual(assetRequests, [], `App fault PERF-023 requests: ${assetRequests.map(request => `${request.phase}: ${request.url}`).join(', ')}`); });
          }
          if (switchWidth === 1920) {
            await resizeViewport(h.host, { width: 1280, height: 720 });
          }

        } else {
          const first = game === 'peek-poker' ? '.pp-table[data-phase="memorise"]' : '.rz-question';
          await h.host.locator(first).waitFor();
          await h.host.clock.pauseAt(await h.host.evaluate(() => Date.now()) + 50);
          await capture(game === 'peek-poker' ? 'ali-bomb-memorise' : 'rabakz-question');
          if (game === 'rabakz') {
            await h.host.keyboard.press('Escape'); await budgetStep(h, 'clock.runFor blocked (600 ms)', () => h.host.clock.runFor(600), 15000); await h.host.waitForTimeout(400);
            assert.ok(await h.host.locator('.host-pause').isVisible(), 'Chosen pause opens during question');
            assert.ok(await h.host.locator('.room-code-chip:not([data-outgoing])').isVisible(), 'Chip survives chosen pause');
            await settleChip();
            assert.equal(await h.host.locator('.room-code-chip:not([data-outgoing])').evaluate(el => getComputedStyle(el).opacity), '1', 'Paused chip fully opaque at capture');
            await h.shot('chosen-pause-chip');
            await budgetStep(h, 'click TV Resume', () => h.host.getByRole('button', { name: 'Resume', exact: true }).click()); await budgetStep(h, 'clock.runFor blocked (600 ms)', () => h.host.clock.runFor(600), 15000); await h.host.waitForTimeout(400);
          }
          if (game === 'rabakz') await until(async () => !await h.host.locator('.host-pause:not([inert])').isVisible(), 'Resume acknowledged: pause dismissed');
          const next = game === 'peek-poker' ? '.pp-table[data-phase="pick"]' : '.rz-frame[data-reveal="true"]';
          await until(async () => {
            if (await h.host.locator(next).isVisible()) return true;
            if (game === 'rabakz') {
              const skip = leader.getByRole('button', { name: 'Skip', exact: true });
              if (await skip.isVisible() && await skip.isEnabled()) await skip.click();
            }
            return false;
          }, next);
          await capture(game === 'peek-poker' ? 'ali-bomb-pick' : 'rabakz-reveal');
          if (game === 'rabakz') {
            const heading = await h.host.locator('.rz-header > span').first().innerText();
            const progress = /Question (\d+) of (\d+)/.exec(heading);
            assert.ok(progress, `Rabakz question progress: ${heading}`);
            assert.equal(Number(progress[2]), 10, 'Production game uses the ten-question match');
            const currentQuestion = Number(progress[1]);
            assert.ok(currentQuestion >= 1 && currentQuestion <= 5, 'Question-five scoreboard is still ahead');
            /** @param {'scoreboard' | 'final-round' | 'podium'} stage @param {number} questions */
            const advanceTo = async (stage, questions) => {
              await phaseWait(h, async () => {
                const current = await readStage();
                if (current === stage) return true;
                assert.notEqual(current, 'podium', `Rabakz reached the podium before capturing ${stage}`);
                assert.notEqual(current, 'shell-results', 'Platform results replaced the Rabakz screen');
                const skip = leader.getByRole('button', { name: 'Skip', exact: true });
                if (await skip.isVisible() && await skip.isEnabled()) await skip.click();
                return false;
              }, `Reach Rabakz ${stage}`, 100, questions * 45000);
            };
            await advanceTo('scoreboard', 6 - currentQuestion);
            await capture('rabakz-scoreboard-5', 'scoreboard');
            await h.host.emulateMedia({ reducedMotion: 'reduce' });
            await capture('rabakz-scoreboard-5-reduced', 'scoreboard');
            await h.host.emulateMedia({ reducedMotion: 'no-preference' });
            await resizeViewport(h.host, { width: 1920, height: 1080 });
            await tvAction(h, leader, 'Continue');
            await h.step('PLAT-034 Final round room code during 1920 to 1280 resize', async () => {
              await advanceTo('final-round', 4);
              await settleChip();
              const probe = await h.host.addStyleTag({content: '.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
              try {
                for (const width of [1920, 1280]) {
                  if (width === 1280) await h.check('Final round code visible and uncovered through live resize', async () => {
                    const sample = await withClockRunning(h.host, () => sampleRoomCodeResize(h.host,
                      { width: 1920, height: 1080 }, { width, height: 720 }, 3, resizeViewport));
                    h.note(`Final round resize samples ${JSON.stringify(sample.attemptLog)}`, sample.attemptLog.length);
                    assert.ok(sample.frames > 2 && sample.elapsed >= 377 && sample.passed, JSON.stringify(sample));
                    assert.equal(sample.outcome, 'pass');
                    assert.deepEqual(sample.failures, []);
                  });
                  const chip = h.host.locator('.room-code-chip:not([data-outgoing])');
                  await h.check(`Final round code readable at ${String(width)}`, async () => {
                    assert.equal(await readStage(), 'final-round');
                    assert.equal(await h.host.evaluate(() => innerWidth), width);
                    assert.deepEqual(await h.host.evaluate(roomCodeVisibility), { present: true, visible: true, uncovered: true, readable: true });
                    assert.equal((await chip.innerText()).replace(/\s/g, ''), h.code);
                    assert.equal(await chip.evaluate(el => getComputedStyle(el).opacity), '1');
                  });
                  await checkRabakzShot(h, `rabakz-final-round-${String(width)}`, 'final-round', readStage);
                }
              } finally { await probe.evaluate(el => el.parentNode?.removeChild(el)); }
            }, 5 * 45000, { independent: true });
            await advanceTo('podium', 1);
            for (const motion of /** @type {const} */ (['no-preference', 'reduce'])) {
              await h.host.emulateMedia({ reducedMotion: motion });
              for (const width of [1920, 1280]) {
                await resizeViewport(h.host, { width, height: width * 9 / 16 });
                await h.host.clock.runFor(600);
                await checkRabakzShot(h, `rabakz-final-podium-${motion}-${String(width)}`, 'podium', readStage);
              }
            }
          }
        }
      }, game === 'rabakz' ? 120000 + 10 * 45000 : game === 'tabao-rush' ? (switchWidth === 1920 ? 1020000 : 240000) : 240000);
    }
  } catch (error) { failed = true; throw error; }
  finally { if (!failed) await budgetStep(h, 'cleanup clock.resume', () => h.host.clock.resume(), 5000); }
}
