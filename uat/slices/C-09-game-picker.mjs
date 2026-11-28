import { postconditions } from '../../tools/uat/postconditions';
const geometryModule = `/@fs${new URL('../../tools/uat/hit-box.ts', import.meta.url).pathname}`;
import { settleAnimations, withClockRunning } from '../../tools/uat/helpers';
import { resizeViewport } from '../../tools/uat/viewport';
import { tvAction, remoteStep } from '../../tools/uat/tv-select';
// PLAT-006, PLAT-009, PLAT-020, PLAT-021; NFR-A11Y, NFR-DES, NFR-TEST.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join as pathJoin } from 'node:path';
import { hostPresets } from '../../tools/uat/core';
const phoneMatrix = Object.fromEntries(/** @type {[number, number][]} */ ([
  [320, 568], [360, 667], [390, 844], [430, 932],
  [568, 320], [667, 375], [844, 390], [932, 430],
]).map(([width, height]) => [`${String(width)}x${String(height)}`, { width, height }]));
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function picker(h) {
  /** @type {Error[]} */ const appFaults = [];
  const check = postconditions(h, appFaults);
  // Enrich the harness-generated table using the actual filenames (including 4K .png).
  const save = h.save.bind(h);
  h.save = async (...args) => {
    await save(...args);
    const report = pathJoin(h.evidence, 'REPORT.md');
    const text = await readFile(report, 'utf8');
    await writeFile(report, text.replace(/(\| !\[([^\]]+)\]\([^)]+\) \| )(UNSETTLED )?\| \|/g,
      (_match, prefix, file, unsettled) => `${String(prefix)}${String(unsettled ?? '')}${String(file).replace(/^\d+-/, '').replace(/\.(jpg|png)$/, '').replaceAll('-', ' ')} | |`));
  };
  if (h.maxPhones < 2) throw new Error('C-09 requires --phones 2');
  if (process.env.C09_DEMO_MATRIX === '1') {
    await resizeViewport(h.host, hostPresets['1080p']);
    for (const layout of ['b']) for (const players of [1, 8]) for (const art of [0, 1]) {
      await h.step(`Start layout ${layout}, ${String(players)} seats, art ${String(art)}`, async () => {
        await h.host.goto(`${h.origin}/host?demo=picker&state=start&players=${String(players)}&art=${String(art)}`);
        await h.host.locator('[data-expanded="true"]').waitFor();
        await h.shot(`layout-${layout}-${String(players)}-art-${String(art)}`); await check('C-09 noScroll', () => noScroll(h.host));
      });
    }
    if (appFaults.length) throw new AggregateError(appFaults, 'C-09 demo matrix: App faults found');
    return;
  }
  await h.createRoom();
  /** @type {string[]} */
  const phoneRuleRequests = [];
  /** @param {string} name */
  const join = async name => h.step(`Join ${name}`, async () => {
    const page = await h.newPhone();
    page.on('request', request => {
      if (/\/games\/.*\/(?:rules\/(?!meta\.ts)|index\.ts)/.test(request.url())) phoneRuleRequests.push(request.url());
    });
    await h.openJoin(page, name);
    await page.getByRole('button', { name: 'Join', exact: true }).click();
    await h.waitSeated(page, name);
    return page;
  });
  let realHeadingSize = '';
  const leader = await join('Cloud Noodle');
  const watcher = await join('Pebble Puff');
  /** @param {string} name */
  const capture = async name => {
    await h.shot(name, h.host);
    if (['real-picker','real-reload-lobby'].includes(name)) for (const page of [leader, watcher]) await h.shot(name, page);
  };
  /** @param {import('playwright').Page} page @param {string} name */
  const action = async (page, name) => tvAction(h, page, name);
  /** @param {string} game */
  const follows = async (game, screen = 'picker') => {
    await h.host.locator(`[data-game][data-focused="true"][data-expanded="${String(screen !== 'picker')}"]`).getByRole('heading', { name: game, exact: true }).waitFor();
    // D-355: the game name/focus is announced visually on TV; phone live text no longer names it.
    for (const page of [leader, watcher]) await page.locator('.phone-menu-status').waitFor();
    await check('C-09-game-picker post-condition 65', async () => { assert.equal(await leader.locator('[data-part="console-menu-choose"] button').count(), 1); });
    await check('C-09-game-picker post-condition 66', async () => { assert.equal(await watcher.locator('[data-part="console-menu-choose"] button').count(), 0); });
  };
  await h.step('Real leader and watcher follow focus, expand, collapse and start', async () => {
    await action(leader, 'Pick a game'); await follows('Wok the Fudge'); await watchTileSettles(h.host); await capture('real-picker');
    for (const page of [leader, watcher]) await page.evaluate(() => {
      const live = document.querySelector('.phone-live'); if (!live) throw new Error('Missing live region');
      live.setAttribute('data-uat-announcements', '');
      new MutationObserver(() => { live.setAttribute('data-uat-announcements', `${live.getAttribute('data-uat-announcements') ?? ''}\n${live.textContent}`); }).observe(live, { childList: true, characterData: true, subtree: true });
    });
    const midMove = h.host.evaluate(async () => {
      while (!document.querySelector('.game-tile-content[data-snapshot]')) await new Promise(requestAnimationFrame);
      const animations = document.getAnimations().filter(a => a.playState === 'running' || a.pending);
      for (const animation of animations) { animation.pause(); animation.currentTime = 150; }
    });
    await action(leader, 'Next'); await midMove;
    await check('C-09 focus frame text containment', () => assertTileFrame(h.host, 'focus')); await h.shot('real-focus-150ms', h.host, undefined, false);
    await h.host.evaluate(() => { for (const animation of document.getAnimations()) if (animation.playState === 'paused') animation.play(); });
    await follows('Ali Bomb'); await capture('real-focus');
    for (const page of [leader, watcher]) {
      const announcements = await page.locator('.phone-live').getAttribute('data-uat-announcements');
      // D-355: changing the TV tile does not duplicate its game-name announcement on phones.
      // Blank live-region clears are silent; every non-blank announcement still fails.
      await check('C-09-game-picker post-condition 88', () => { assert.deepEqual((announcements ?? '').split('\n').map(text => text.trim()).filter(Boolean), []); });
      await check('C-09-game-picker post-condition 89', async () => { assert.equal(await h.host.locator('.game-tile[data-focused="true"] h2').innerText(), 'Ali Bomb'); });
      await check('C-09-game-picker post-condition 90', async () => { assert.equal(await page.locator('[aria-live]').count(), 1, 'Only one live region'); });
    }
    await withClockRunning(h.host, async () => {
    const continuity = h.host.evaluate(() => new Promise(/** @param {(result: {errors: unknown[], largestGap: number, motionSamples: number}) => void} resolve */ resolve => {
      const read = () => [...document.querySelectorAll('[data-game]')].map(tile => {
        const r = tile.getBoundingClientRect(); return [r.left, r.top, r.width, r.height];
      });
      let boxes = /** @type {number[][]} */ ([]); let previousTime = 0; let start = 0;
      let largestGap = 0; let motionSamples = 0;
      /** @type {unknown[]} */
      const errors = [];
      /** @type {Map<Element, number>} */
      const speeds = new Map();
      const sample = () => {
        const now = Number(document.timeline.currentTime); const next = read();
        if (!boxes.length) { boxes = next; previousTime = now; start = now; document.documentElement.setAttribute('data-uat-sampling', 'true'); requestAnimationFrame(sample); return; }
        largestGap = Math.max(largestGap, now - previousTime);
        if (document.querySelector('.game-tile-content[data-snapshot]')) motionSamples++;
        const stage = document.querySelector('.picker-stage')?.getBoundingClientRect();
        // Peak easing derivative is 2.86 (about 8.6 px/ms for the longest move).
        // Use each tile animation's own travel and duration, including interrupted moves.
        const limits = [...document.querySelectorAll('[data-game]')].map(tile => {
          const animation = tile.getAnimations().find(a => a.effect instanceof KeyframeEffect && a.effect.getKeyframes().some(k => k.transform));
          if (!(animation?.effect instanceof KeyframeEffect)) return (speeds.get(tile) ?? 0) * (now - previousTime) + 2;
          const frames = animation.effect.getKeyframes();
          const first = frames[0]; const last = frames.at(-1);
          const translation = new DOMMatrix(String(first?.transform ?? 'none'));
          const travel = Math.max(Math.abs(translation.m41), Math.abs(translation.m42),
            Math.abs(parseFloat(String(first?.width)) - parseFloat(String(last?.width))),
            Math.abs(parseFloat(String(first?.height)) - parseFloat(String(last?.height))));
          const speed = travel * 2.86 / Number(animation.effect.getTiming().duration);
          const bound = Math.max(speed, speeds.get(tile) ?? 0) * (now - previousTime) + 2;
          speeds.set(tile, speed);
          return bound;
        });
        for (let i = 0; i < next.length; i++)
          if (next[i]?.some((value, j) => Math.abs(value - (boxes[i]?.[j] ?? value)) > (limits[i] ?? 2)))
            errors.push({ tile: i, time: Math.round(now - start), from: boxes[i]?.map(Math.round), to: next[i]?.map(Math.round), allowed: Math.round(limits[i] ?? 2) });
        for (let i = 0; i < next.length; i++) {
          const box = next[i];
          if (stage && box?.[0] !== undefined && box[1] !== undefined && box[2] !== undefined && box[3] !== undefined && (box[0] < stage.left - 1 || box[1] < stage.top - 1 ||
              box[0] + box[2] > stage.right + 1 || box[1] + box[3] > stage.bottom + 1))
            errors.push({ tile: i, time: Math.round(now - start), outsideStage: box, stage: [stage.left, stage.top, stage.right, stage.bottom] });
        }
        boxes = next; previousTime = now;
        if (now - start < 1000) requestAnimationFrame(sample);
        else resolve({ errors, largestGap, motionSamples });
      };
      requestAnimationFrame(sample);
    }));
    await h.host.waitForFunction(() => document.documentElement.getAttribute('data-uat-sampling') === 'true');
    await remoteStep(leader, 'Right');
    await new Promise(resolve => setTimeout(resolve, 60));
    await remoteStep(leader, 'Right');
    const result = await continuity;
    h.note('Largest timeline sample gap (ms)', result.largestGap);
    h.note('Samples during tile motion', result.motionSamples);
    // rAF cadence is environmental; judge measured displacement against elapsed timeline time.
    // An occluded/throttled run must still observe motion, rather than pass on settled endpoints.
    assert.ok(result.motionSamples >= 6, 'inconclusive: fewer than six samples during tile motion');
    await check('C-09-game-picker post-condition 150', () => { assert.deepEqual(result.errors, [], 'Two real Next presses 60ms apart have no frame discontinuity'); });
    });
    await follows('Wok the Fudge'); await action(leader, 'Next'); await follows('Ali Bomb');
    await action(leader, 'Select'); await follows('Ali Bomb', 'start'); await tileSettled(h.host); await h.host.evaluate(() => document.fonts.ready); realHeadingSize = await h.host.locator('.picker-screen .incoming h1').evaluate(heading => getComputedStyle(heading).fontSize); await capture('real-selected');
    await action(leader, 'Back'); await follows('Ali Bomb');
    await action(leader, 'Select'); await follows('Ali Bomb', 'start');
    await tileSettled(h.host);
    await action(leader, 'Start');
    // D-355: starting is shown by the TV transition, phones become game controllers.
    await h.until(async () => await h.host.locator('.pp-table').count() === 1, { label: 'Ali Bomb started', timeoutMs: 30000 });
    await check('C-09-game-picker post-condition 160', async () => { assert.deepEqual(await h.host.evaluate(() => document.documentElement.getAttribute('data-uat-clip-errors') ?? '[]'), '[]', 'Every settled real expand/collapse releases its mask and canvas'); });
    await check('C-09 noScroll', () => noScroll(leader)); await check('C-09 noScroll', () => noScroll(watcher));
    await check('C-09-game-picker post-condition 162', () => { assert.deepEqual(phoneRuleRequests, [], 'Phones must never request game rules'); });
  });
  await h.step('Host reload during picker restores lobby; leader departure transfers controls', async () => {
    await h.host.reload(); await h.waitSeated(leader, 'Cloud Noodle');
    await action(leader, 'Pick a game'); await follows('Wok the Fudge');
    await h.host.reload(); await h.waitSeated(leader, 'Cloud Noodle'); await h.waitSeated(watcher, 'Pebble Puff');
    await check('C-09-game-picker post-condition 168', async () => { assert.equal(await h.host.locator('.picker-stage').count(), 0); });
    for (const [page, instruction] of /** @type {[import('playwright').Page,string][]} */ ([[leader, "Pick a game when everyone’s in."], [watcher, 'Waiting for the leader to pick a game.']])) {
      const status = page.locator('.ka-controller-heading .phone-menu-status');
      await status.filter({ hasText: instruction }).waitFor({ state: 'visible' });
      assert.ok((await status.innerText()).includes(instruction));
      for (const viewport of [{ width: 844, height: 390 }, { width: 667, height: 375 }]) {
        await resizeViewport(page, viewport);
        assert.ok(await status.evaluate(el => {
          const header = el.closest('.ka-controller-header');
          if (!header) return false;
          const r = el.getBoundingClientRect(), h = header.getBoundingClientRect();
          return [el, el.parentElement].every(node => node && node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight && getComputedStyle(node).textOverflow !== 'ellipsis') &&
            r.left >= h.left && r.right <= h.right && r.top >= h.top && r.bottom <= h.bottom && r.height <= 2 * parseFloat(getComputedStyle(el).lineHeight) &&
            [...header.querySelectorAll('.ka-controller-link, .phone-menu-actions')].every(node => { const b = node.getBoundingClientRect(); return r.right <= b.left || b.right <= r.left || r.bottom <= b.top || b.bottom <= r.top; });
        }), 'D-465 whole instruction inside header, at most two lines, no clipping or overlap');
      }
      await resizeViewport(page, { width: 844, height: 390 });
    }
    await capture('real-reload-lobby');
    await action(leader, 'Pick a game'); await follows('Wok the Fudge');
    await action(leader, 'Leave');
    await h.until(async () => await watcher.locator('[data-part="console-menu-choose"] button').count() === 1, { label: 'New leader remote mounted', timeoutMs: 15000 });
    await action(watcher, 'Next');
    await h.host.locator('[data-focused="true"]').getByRole('heading', { name: 'Ali Bomb', exact: true }).waitFor();
    await capture('real-leader-left');
    await action(watcher, 'Leave');
    await h.host.locator('.room-code').waitFor();
    // The picker crossfades out over the lobby, so wait for it to leave rather than assert at once.
    await h.host.locator('.picker-stage').waitFor({ state: 'detached' });
    await h.shot('real-empty-lobby-code');
  });
  // D-098: leaving the final seat returns to the join code.
  for (const [preset, viewport] of Object.entries(hostPresets)) {
    await resizeViewport(h.host, viewport);
    // 4K stills are lossless and about 1 MB each: two are enough to judge the layout there.
    for (const query of ['players=0', 'players=8&state=start', ...(preset === '1080p' ? ['players=1&state=start'] : [])]) {
      await h.step(`Demo ${preset} ${query}`, async () => {
        await h.host.goto(`${h.origin}/host?demo=picker&names=wide&${query}`);
        await h.host.locator('.picker-stage').waitFor();
        if (query === 'players=0') {
          await check('C-09-game-picker post-condition 193', async () => { assert.equal(await h.host.getByText('Needs at least 1 player', { exact: true }).count(), 3); });
          await check('C-09 unclippedTileText', () => unclippedTileText(h.host));
        }
        if (query.includes('state=start')) {
          await h.host.locator('[data-expanded="true"]').waitFor();
          await tileSettled(h.host);
          await h.host.evaluate(() => document.fonts.ready);
          await check('C-09 singleLineHeading', () => singleLineHeading(h.host));
          const layout = await h.host.locator('[data-expanded="true"]').evaluate(tile => {
            const content = tile.querySelector(':scope > .game-tile-content:not([data-snapshot])');
            const picture = content?.querySelector('.game-picture-slot')?.getBoundingClientRect();
            const copy = content?.querySelector('.game-copy')?.getBoundingClientRect();
            const heading = content?.querySelector('.game-detail h3')?.getBoundingClientRect();
            const stage = tile.closest('.screen');
            const scale = stage instanceof HTMLElement ? stage.getBoundingClientRect().width / stage.offsetWidth : NaN;
            return {
              topDelta: picture && copy ? copy.top - picture.top : null,
              gapDesignPx: picture && copy && heading ? (heading.top - Math.max(picture.bottom, copy.bottom)) / scale : null,
              scale,
            };
          });
          assert.ok(layout.topDelta !== null && Math.abs(layout.topDelta) <= 1,
            `Expanded copy top aligns with picture top within 1 px: ${JSON.stringify(layout)}`);
          assert.ok(layout.gapDesignPx !== null && Math.abs(layout.gapDesignPx - 13) <= 1,
            `Who's in sits 13 ± 1 design px below the taller picture/copy column: ${JSON.stringify(layout)}`);
        }
        await h.shot(`demo-${preset}-${query.replace(/[=&]/g, '-')}`); await check('C-09 noScroll', () => noScroll(h.host));
      });
    }
  }
  for (const preset of /** @type {const} */ (['720p', '1080p'])) await h.step(`Stable stage band ${preset} with wide names`, async () => {
    await resizeViewport(h.host, hostPresets[preset]);
    /** @type {({x:number,y:number,width:number,height:number} | null)[]} */
    const boxes = [];
    for (const state of ['picker', 'start']) {
      await h.host.goto(`${h.origin}/host?demo=picker&names=wide&state=${state}`);
      await h.host.locator('.picker-stage').waitFor(); await tileSettled(h.host);
      await h.host.evaluate(() => document.fonts.ready);
      boxes.push(await h.host.locator('.picker-stage').boundingBox());
    }
    await check('C-09-game-picker post-condition 232', () => { assert.deepEqual(boxes[0], boxes[1], 'Picker and start reserve identical stage rectangles'); });
  });
  for (const [orientation, viewport] of Object.entries(phoneMatrix)) {
    for (const page of [leader, watcher]) for (const names of ['', '&names=wide']) {
      await resizeViewport(page, viewport);
      for (const state of ['', '&state=start', '&state=starting', '&players=0', '&state=start&players=0', '&state=start&failure=1']) {
        const role = page === leader ? 'leader' : 'watcher';
        const context = `C-09 ${orientation} ${role} ${state || 'picker'} ${names || 'normal names'}`;
        /** @type {ReturnType<typeof postconditions>} */
        const stateCheck = (label, assertion) => check(`${context}: ${label}`, assertion);
        // D-437: only this state's navigation depends on its readiness. A bad header
        // must still expose its geometry faults and let every later state run.
        await stateCheck('demo ready', async () => {
          await page.goto(`${h.origin}/play?demo=picker-${role}${state}${names}`);
          await page.getByRole('button', { name: 'Leave', exact: true }).waitFor();
          // D-355/D-436: starting has the seated header and body transition;
          // picker/start (including empty and failed start) have the remote status.
          const starting = state === '&state=starting';
          const leaderName = state.includes('players=0') ? 'The leader' : names ? 'WWWWWWWWWWWW' : 'Cloud Noodle';
          const expected = role === 'leader' ? 'Watch the TV' : `${leaderName} chooses`;
          await stateCheck('seated identity', async () => {
            const player = page.locator('.ka-controller-player');
            assert.ok((await player.innerText()).includes(names ? 'WWWWWWWWWWWW' : role === 'leader' ? 'Cloud Noodle' : 'Pebble Puff'));
            assert.equal((await player.locator('.ka-controller-seat').innerText()).trim(), role === 'leader' ? '1' : '2');
          });
          await stateCheck('exact header status', async () => {
            if (starting) {
              await page.locator('.ka-controller-heading .phone-menu-status').filter({ hasText: /^Starting Wok the Fudge$/ }).waitFor();
              assert.equal(await page.locator('.ka-controller-header').count(), 1, 'Starting retains one seated header');

              assert.equal(await page.locator('.phone-menu-status').count(), 1, 'Starting has one standard header status');
            } else {
              await page.waitForFunction(expected => {
                const statuses = document.querySelectorAll('.phone-menu-status');
                return statuses.length === 1 && statuses[0]?.textContent === expected;
              }, expected);
              assert.deepEqual(await page.locator('.phone-menu-status').allTextContents(), [expected]);
            }
          });
          await stateCheck('Leave/header geometry', () => leaveGeometry(page, stateCheck));
          if (orientation === '390x844' && !names) await stateCheck('screenshot', () => h.shot(`demo-${orientation}-${state.replace(/[=&]+/g, '-').replace(/^-/, '') || 'picker'}`, page));
          await stateCheck('noScroll', () => noScroll(page));
        });
      }
    }
  }
  for (const [orientation, viewport] of Object.entries(phoneMatrix)) for (const state of ['lobby', 'rename']) for (const names of ['', '&names=wide']) {
    await resizeViewport(leader, viewport);
    await leader.goto(`${h.origin}/play?demo=${state}&leader=1${names}`);
    await leader.getByRole('button', { name: 'Leave', exact: true }).waitFor();
    await check('C-09 lobby Leave/header geometry', () => leaveGeometry(leader, check)); await check('C-09 noScroll', () => noScroll(leader)); if (orientation === '320x568' && names) await h.shot(`phone-${state}-leave-${orientation}-wide`, leader);
  }
  await resizeViewport(h.host, hostPresets['1080p']);
  await h.host.goto(`${h.origin}/host?demo=picker&state=start&players=2`);
  await tileSettled(h.host); await h.host.evaluate(() => document.fonts.ready);
  await check('C-09-game-picker post-condition 252', async () => { assert.equal(await h.host.locator('.picker-screen .incoming h1').evaluate(heading => getComputedStyle(heading).fontSize), realHeadingSize, 'Real and demo headers have identical typography at the same viewport and name'); });
  await h.host.goto(`${h.origin}/host?demo=picker&state=start&failure=1`);
  await h.host.locator('.picker-screen header p').filter({ hasText: 'Could not load Wok the Fudge. Try again.' }).waitFor();
  await tileSettled(h.host);
  await h.shot('load-failure');
  await resizeViewport(h.host, hostPresets['720p']);
  for (const change of ['focus', 'expand', 'collapse']) {
    await h.step(`Same-node ${change} slow10 strip`, async () => {
      // The script triggers the change after initial layout and content have settled.
      await h.host.goto(`${h.origin}/host?demo=picker&focus=tabao-rush&change=${change}${change === 'collapse' ? '&state=start' : ''}`);
      await h.host.locator('[data-game="tabao-rush"]').waitFor();
      await check('C-09-game-picker post-condition 263', async () => { assert.equal(await h.settleAnimations(h.host, 1500), false, 'Demo entrance must settle'); });
      await h.host.evaluate(() => {
        const url = new URL(location.href); url.searchParams.set('slow', '10'); history.replaceState(null, '', url);
      });
      // Half-resolution strip pixels keep all nine complete-stage frames within 12 MB.
      const cdp = await h.host.context().newCDPSession(h.host);
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 0.5, mobile: false });
      const original = await h.host.locator('[data-game="tabao-rush"]').elementHandle(); assert.ok(original);
      const seatWidths = await h.host.locator('.picker-players li').evaluateAll(seats => seats.map(seat => seat.getBoundingClientRect().width));
      await h.host.evaluate(() => { window.dispatchEvent(new Event('picker-demo-change')); });
      const clip = await h.host.locator('.picker-screen').boundingBox(); assert.ok(clip);
      const duration = await original.evaluate(node => Math.max(...node.getAnimations({ subtree: true }).map(a => Number(a.effect?.getTiming().duration))));
      await h.frameStrip(`demo-${change}-slow10`, h.host, { frames: 9, everyMs: duration / 8, clip, checkFrame: async frame => {
        await check('C-09-game-picker post-condition 276', async () => { assert.equal(await original.evaluate(node => node === document.querySelector('[data-game="tabao-rush"]')), true, 'Tile must retain DOM identity'); });
        // Frame nine covers the complete duration; frame two must be part-way.
        await assertTileFrame(h.host, change);
        if (change === 'collapse') for (const [index, width] of (await h.host.locator('.picker-players li').evaluateAll(seats => seats.map(seat => seat.getBoundingClientRect().width))).entries()) assert.ok(Math.abs(width - (seatWidths[index] ?? NaN)) <= 1, 'Collapse seat width stays at expanded geometry');
        if (frame === 0 && change !== 'focus') await check('C-09-game-picker post-condition 280', async () => { assert.equal(await h.host.locator('[data-focused="false"]').evaluateAll(tiles => tiles.every(tile => getComputedStyle(tile).visibility === 'visible')), true, 'Siblings visible in first frame'); });
        if (frame === 1) await check('C-09-game-picker post-condition 281', async () => { assert.equal(await original.evaluate(node => node.getAnimations({ subtree: true }).some(a => {
          const progress = a.effect?.getComputedTiming().progress;
          return a.playState === 'running' && progress !== null && progress !== undefined && progress > 0 && progress < 1;
        })), true, 'Second strip frame must be mid-transition'); });
      } });
      await cdp.send('Emulation.clearDeviceMetricsOverride'); await cdp.detach();
      await tileSettled(h.host);
      await h.shot(`demo-${change}-settled`);
      if (change === 'expand') await check('C-09-game-picker post-condition 289', async () => { assert.equal(await h.host.locator('[data-focused="false"]').evaluateAll(tiles => tiles.every(tile => getComputedStyle(tile).visibility === 'hidden')), true, 'Siblings hide only after expansion'); });
    });
  }
  for (const interruptAt of [60, 144]) await h.step(`Interrupted focus at ${String(interruptAt)} ms preserves every rectangle`, async () => {
    await resizeViewport(h.host, hostPresets['1080p']);
    await h.host.goto(`${h.origin}/host?demo=picker&change=focus`);
    await h.host.locator('.picker-stage').waitFor(); await tileSettled(h.host);
    const result = await h.host.evaluate(async interruptAt => {
      const tiles = [...document.querySelectorAll('[data-game]')];
      const read = () => tiles.map(tile => {
        const r = tile.getBoundingClientRect(); return [r.left, r.top, r.width, r.height];
      });
      const initial = read();
      window.dispatchEvent(new Event('picker-demo-change'));
      await new Promise(resolve => setTimeout(resolve, interruptAt));
      const old = document.getAnimations().filter(a => a.playState === 'running' || a.pending);
      for (const animation of old) animation.pause();
      await new Promise(requestAnimationFrame);
      const before = read();
      window.dispatchEvent(new Event('picker-demo-change'));
      await new Promise(requestAnimationFrame);
      const fresh = document.getAnimations().filter(a => !old.includes(a));
      for (const animation of fresh) { animation.pause(); animation.currentTime = 0; }
      const after = read();
      for (const animation of fresh) animation.play();
      while (tiles.some(tile => tile.getAnimations({ subtree: true }).some(a => a.playState === 'running' || a.pending))) await new Promise(requestAnimationFrame);
      // Two advances focus Rabakz; Tabao and Peek occupy the first and second side rows.
      return { before, after, final: read(), expected: [initial[1], initial[2], initial[0]], focus: tiles.find(tile => tile.getAttribute('data-focused') === 'true')?.getAttribute('data-game') };
    }, interruptAt);
    for (let i = 0; i < result.before.length; i++)
      assert.ok(result.after[i]?.every((value, j) => Math.abs(value - (result.before[i]?.[j] ?? NaN)) <= 2), `Interrupted first frame preserves tile ${String(i)}`);
    await check('C-09-game-picker post-condition 320', () => { assert.equal(result.focus, 'rabakz'); });
    for (let i = 0; i < result.final.length; i++)
      assert.ok(result.final[i]?.every((value, j) => Math.abs(value - (result.expected[i]?.[j] ?? NaN)) <= 2), `Two advances settle tile ${String(i)} to its grid`);
    await tileSettled(h.host);
  });
  await h.step('Reduced motion retains final state without tile animation', async () => {
    await h.reducedMotion(true);
    for (const change of ['focus', 'expand', 'collapse']) {
      await h.host.goto(`${h.origin}/host?demo=picker&slow=10&change=${change}${change === 'collapse' ? '&state=start' : ''}`);
      await h.host.locator('.picker-stage').waitFor();
      await h.host.evaluate(() => { window.dispatchEvent(new Event('picker-demo-change')); });
      await h.host.waitForFunction(change => change === 'focus'
        ? document.querySelector('[data-game="peek-poker"]')?.getAttribute('data-focused') === 'true'
        : document.querySelector('[data-game="tabao-rush"]')?.getAttribute('data-expanded') === String(change === 'expand'), change);
      await check('C-09-game-picker post-condition 334', async () => { assert.equal(await h.host.evaluate(() => [...document.querySelectorAll('[data-game]')].some(node => node.getAnimations({ subtree: true }).some(a => a.playState === 'running' && Number(a.effect?.getTiming().duration) > 0))), false); });
      await tileSettled(h.host);
      await h.shot(`demo-reduced-${change}`);
    }
    for (const page of [leader, watcher]) {
      await page.goto(`${h.origin}/play?demo=picker-${page === leader ? 'leader' : 'watcher'}&state=start`);
      await page.locator('.phone-menu-status').waitFor();
      await h.shot('demo-reduced-start', page); await check('C-09 noScroll', () => noScroll(page));
    }
  });
  if (appFaults.length) throw new AggregateError(appFaults, 'C-09-game-picker: App faults found; independent post-conditions completed');
}
/** @param {import('playwright').Page} page */
async function noScroll(page) {
  assert.equal(await page.evaluate(() => {
    const elements = [document.documentElement, document.body, document.querySelector('.phone-game-page, .phone-page')].filter(Boolean);
    return elements.every(e => !e || e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight);
  }), true, 'No scrolling');
}

/** @param {import('playwright').Page} page
 * @param {ReturnType<typeof postconditions>} check */
export async function leaveGeometry(page, check) {
  await check('C-09 compact identity / Leave geometry', async () => { assert.equal(await page.locator('.phone-id strong, .ka-controller-player strong').evaluate(name => {
    const style = getComputedStyle(name);
    const fullFit = name.scrollWidth <= name.clientWidth && name.scrollHeight <= name.clientHeight;
    if (!name.matches('.ka-controller-player strong')) return fullFit && style.textOverflow !== 'ellipsis';
    // D-433: compact remote headers may truncate, preserving the full nickname in title.
    return fullFit || style.textOverflow === 'ellipsis' && style.overflowX === 'hidden' &&
      style.overflowY === 'hidden' && style.whiteSpace === 'nowrap' &&
      name.getAttribute('title') === name.textContent && !!name.textContent &&
      name.scrollHeight <= name.clientHeight;
  }), true, 'Nickname fits fully or compact remote ellipsis preserves the full nickname in title'); });
  if (await page.locator('.ka-controller-player strong').count()) {
    await check('C-09 compact identity / Leave geometry', async () => { assert.equal(await page.locator('.ka-controller-seat').evaluate(seat => {
      const header = seat.closest('.ka-controller-header');
      if (!header) return false;
      const box = seat.getBoundingClientRect();
      const bounds = header.getBoundingClientRect();
      const style = getComputedStyle(seat);
      return box.width > 0 && box.height > 0 && style.visibility === 'visible' && Number(style.opacity) > 0 &&
        seat.scrollWidth <= seat.clientWidth && seat.scrollHeight <= seat.clientHeight &&
        box.left >= bounds.left && box.right <= bounds.right && box.top >= bounds.top && box.bottom <= bounds.bottom &&
        [...header.querySelectorAll('*')].filter(other => other !== seat && !other.contains(seat) && !seat.contains(other)).every(other => {
          const otherStyle = getComputedStyle(other);
          const b = other.getBoundingClientRect();
          if (otherStyle.visibility !== 'visible' || Number(otherStyle.opacity) === 0 || !b.width || !b.height) return true;
          return b.right <= box.left || b.left >= box.right || b.bottom <= box.top || b.top >= box.bottom;
        });
    }), true, 'Seat badge fits fully inside the compact header without overlap'); });
  }
  const leave = page.getByRole('button', { name: 'Leave', exact: true });
  await check('C-09 compact identity / Leave geometry', async () => {
    const result = await leave.evaluate(async (button, geometryPath) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite variable source URL; the imported module contract is checked below.
      const geometryHelpers = /** @type {typeof import('../../tools/uat/hit-box')} */ (await import(geometryPath));

      const box = geometryHelpers.hitBox(button);
      const compact = !!button.closest('.ka-controller-header');
      const expected = { width: compact ? 89 : 55, height: compact ? 68 : 55, fontSize: compact ? '13px' : '21px' };
      const fontSize = getComputedStyle(button).fontSize;
      const pressable = button.classList.contains('ka-pressable');
      const clipped = geometryHelpers.labelClipped(button);
      const fits = box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
      const clearance = [...document.querySelectorAll('button, input')].filter(other => other !== button).map(other => {
        const rect = geometryHelpers.hitBox(other);
        return { element: { tag: other.tagName, id: other.id, class: other.className, text: other.textContent.trim(), label: other.getAttribute('aria-label') },
          box: rect, required: compact && other.closest('.ka-controller-header') ? 8 : 21,
          actual: Math.max(rect.left - box.right, box.left - rect.right, rect.top - box.bottom, box.top - rect.bottom) };
      }).filter(other => other.box.width && other.box.height);
      const failures = [];
      if (box.width < expected.width) failures.push('target width');
      if (box.height < expected.height) failures.push('target height');
      if (fontSize !== expected.fontSize) failures.push('label size');
      if (!pressable) failures.push('missing ka-pressable');
      if (!fits) failures.push('viewport fit');
      if (clipped) failures.push('label clipped');
      for (const other of clearance) if (other.actual < other.required) failures.push(`clearance: ${JSON.stringify(other)}`);
      return { failures, box, expected, fontSize, pressable, clipped, fits, viewport: { width: innerWidth, height: innerHeight }, clearance };
    }, geometryModule);
    assert.deepEqual(result.failures, [], `Leave keeps D-407 compact 89×68 targets / 13px labels (lobby 55×55 / 21px), fits and clears other targets: ${JSON.stringify(result)}`);
  });
}

/** Watch without delaying the real Select, Back, Select sequence.
 * @param {import('playwright').Page} page */
async function watchTileSettles(page) {
  await page.evaluate(() => {
    const seen = new WeakSet();
    /** @type {unknown[]} */
    const errors = [];
    /** @param {HTMLElement} tile */
    const inspect = tile => {
      if (!tile.isConnected || !tile.closest('.picker-screen') || tile.closest('.outgoing, [inert], [aria-hidden="true"]')) return;
      const actual = tile.getBoundingClientRect();
      const clip = getComputedStyle(tile).clipPath;
      const saved = tile.getAttribute('style');
      for (const name of ['position', 'left', 'top', 'width', 'height', 'z-index']) tile.style.removeProperty(name);
      const layout = tile.getBoundingClientRect();
      if (saved === null) tile.removeAttribute('style'); else tile.setAttribute('style', saved);
      if (clip !== 'none' || [actual.x - layout.x, actual.y - layout.y, actual.width - layout.width, actual.height - layout.height].some(delta => Math.abs(delta) > 0.5)) errors.push({ game: tile.getAttribute('data-game'), clip, actual: [actual.x, actual.y, actual.width, actual.height], layout: [layout.x, layout.y, layout.width, layout.height] });
      document.documentElement.setAttribute('data-uat-clip-errors', JSON.stringify(errors));
    };
    const tick = () => {
      for (const tile of document.querySelectorAll('[data-game]')) for (const animation of tile.getAnimations()) {
        if (seen.has(animation) || !(animation.effect instanceof KeyframeEffect) || !animation.effect.getKeyframes().some(frame => 'clipPath' in frame)) continue;
        seen.add(animation);
        animation.addEventListener('finish', () => { queueMicrotask(() => {
          if (!tile.getAnimations().some(a => a.playState === 'running' || a.pending)) inspect(/** @type {HTMLElement} */ (tile));
        }); }, { once: true });
      }
      requestAnimationFrame(tick);
    };
    tick();
  });
}
/** Assert the real rect matches the final CSS grid layout, with no filled clip effect.
 * @param {import('playwright').Page} page */
async function tileSettled(page) {
  assert.equal(await settleAnimations(page), false, 'Picker static layer must settle');
  const tiles = page.locator('.picker-screen [data-game]');
  const result = await tiles.evaluateAll(tiles => {
    const active = tiles.filter(tile => !tile.closest('.outgoing, [inert], [aria-hidden="true"]'));
    return { count: active.length, failures: active.flatMap(tile => {
      const actual = tile.getBoundingClientRect();
      const clip = getComputedStyle(tile).clipPath;
      const saved = tile.getAttribute('style');
      for (const name of ['position', 'left', 'top', 'width', 'height', 'z-index']) tile.style.removeProperty(name);
      const layout = tile.getBoundingClientRect();
      if (saved === null) tile.removeAttribute('style'); else tile.setAttribute('style', saved);
      return clip === 'none' && [actual.x - layout.x, actual.y - layout.y, actual.width - layout.width, actual.height - layout.height].every(delta => Math.abs(delta) <= 0.5)
        ? [] : [{ game: tile.getAttribute('data-game'), clip, actual: [actual.x, actual.y, actual.width, actual.height], layout: [layout.x, layout.y, layout.width, layout.height] }];
    }) };
  });
  assert.ok(result.count > 0, 'tileSettled requires an active picker with tiles present');
  assert.deepEqual(result.failures, [], `Settled tiles have clip-path:none and their final layout rectangle: ${JSON.stringify(result.failures)}`);
}

/** @param {import('playwright').Page} page */
async function singleLineHeading(page) {
  assert.equal(await page.locator('.picker-screen .incoming h1').evaluate(heading => {
    if (!(heading instanceof HTMLElement)) return false;
    const range = document.createRange(); range.selectNodeContents(heading);
    const rects = [...range.getClientRects()];
    const count = document.querySelector('.picker-screen .player-count')?.getBoundingClientRect();
    const right = Math.max(...rects.map(r => r.right));
    return count && new Set(rects.map(r => r.top)).size === 1 &&
      (heading.closest('header')?.dataset.start === 'true'
        ? rects.every(r => r.bottom <= count.top) && getComputedStyle(heading).fontSize === '55px' && getComputedStyle(heading).lineHeight === '76px'
        : right <= count.left - 34 + 1) && right <= innerWidth - 55 + 1 &&
      ['89px', '55px'].includes(getComputedStyle(heading).fontSize);
  }), true, 'D-499 TV start heading fits one line at 55px with a 76px line box');
}

/** Inspect painted text rectangles after ancestor masks, including each tile's own clip.
 * @param {import('playwright').Page} page
 * @param {string} change */
export async function assertTileFrame(page, change) {
  const errors = await page.evaluate(change => {
    const errors = [];
    const heading = document.querySelector('.picker-screen header .incoming h1');
    const count = document.querySelector('.picker-screen .player-count');
    // Board 3 option 2A (DESIGN §4.3) places the count beside the first heading line.
    if (heading && count) {
      const range = document.createRange(); range.selectNodeContents(heading);
      if (heading.closest('header')?.dataset.start === 'true') {
        if (range.getBoundingClientRect().bottom > count.getBoundingClientRect().top) errors.push('Start heading overlaps or sits below player count');
      } else if (Math.abs(heading.getBoundingClientRect().top - count.getBoundingClientRect().top) > 1) errors.push('Player count is not level with header first line');
    }
    const ghost = Number(getComputedStyle(document.documentElement).getPropertyValue('--ka-opacity-ghost'));
    /** @typedef {{ left: number, top: number, right: number, bottom: number }} Rect */
    /** @param {Rect} a @param {Rect} b */
    const intersect = (a, b) => ({ left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) });
    /** @param {Element} element */
    const bounds = element => {
      const box = element.getBoundingClientRect();
      const clip = getComputedStyle(element).clipPath;
      const values = /^inset\(([^)]+)\)/.exec(clip)?.[1]?.split('round')[0]?.trim().split(/\s+/);
      if (!values) return box;
      const sides = [values[0], values[1] ?? values[0], values[2] ?? values[0], values[3] ?? values[1] ?? values[0]];
      const scale = box.width / (element instanceof HTMLElement ? element.offsetWidth : box.width);
      const pixels = sides.map((value, i) => (value ?? '0').endsWith('%') ? parseFloat(value ?? '0') / 100 * (i % 2 ? box.width : box.height) : parseFloat(value ?? '0') * scale);
      return { left: box.left + (pixels[3] ?? 0), top: box.top + (pixels[0] ?? 0), right: box.right - (pixels[1] ?? 0), bottom: box.bottom - (pixels[2] ?? 0) };
    };
    const headerBoxes = [];
    const header = document.querySelector('.picker-screen header');
    if (header) {
      // Inspect all header text, including the static player count and control hints.
      const walker = document.createTreeWalker(header, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.textContent?.trim()) continue;
        const element = node.parentElement;
        const copy = element?.closest('.incoming, .outgoing');
        const role = element?.closest('h1, p, .player-count');
        const range = document.createRange(); range.selectNodeContents(node);
        let opacity = 1;
        let clip = null;
        for (let parent = element; parent; parent = parent.parentElement) {
          const css = getComputedStyle(parent); opacity *= Number(css.opacity);
          if (css.visibility === 'hidden' || css.display === 'none') opacity = 0;
          if (css.overflowX !== 'visible' || css.overflowY !== 'visible' || css.clipPath !== 'none') {
            const r = bounds(parent);
            const mask = { left: css.overflowX !== 'visible' || css.clipPath !== 'none' ? r.left : -Infinity,
              right: css.overflowX !== 'visible' || css.clipPath !== 'none' ? r.right : Infinity,
              top: css.overflowY !== 'visible' || css.clipPath !== 'none' ? r.top : -Infinity,
              bottom: css.overflowY !== 'visible' || css.clipPath !== 'none' ? r.bottom : Infinity };
            clip = clip ? intersect(clip, mask) : mask;
          }
          if (parent === header) break;
        }
        if (!opacity) continue;
        for (const rect of range.getClientRects()) {
          const painted = clip ? intersect(rect, clip) : rect;
          if (painted.right > painted.left && painted.bottom > painted.top) headerBoxes.push({ copy, role, opacity, text: node.textContent.trim(), rect: painted });
        }
      }
    }
    /** Only corresponding title/title or subtitle/subtitle ink in a live opacity crossfade
     * is one logical copy. Each layer still competes with every other header element.
     * @param {Element | null | undefined} copy */
    const fading = copy => !!copy?.getAnimations().some(animation => {
      if (!(animation.effect instanceof KeyframeEffect) || animation.playState !== 'running') return false;
      const frames = animation.effect.getKeyframes();
      return frames.length >= 2 && frames.every(frame => frame.opacity !== undefined &&
        Object.keys(frame).every(key => ['offset', 'computedOffset', 'easing', 'composite', 'opacity'].includes(key))) &&
        frames[0]?.opacity !== frames.at(-1)?.opacity;
    });
    for (let i = 0; i < headerBoxes.length; i++) for (const other of headerBoxes.slice(i + 1)) {
      const box = headerBoxes[i];
      if (!box) continue;
      const overlap = intersect(box.rect, other.rect);
      if (overlap.right - overlap.left <= 1 || overlap.bottom - overlap.top <= 1) continue;
      const incoming = box.copy?.matches('.incoming') ? box : other.copy?.matches('.incoming') ? other : null;
      const outgoing = box.copy?.matches('.outgoing') ? box : other.copy?.matches('.outgoing') ? other : null;
      const paired = incoming && outgoing && incoming.copy !== outgoing.copy &&
        incoming.copy?.parentElement === outgoing.copy?.parentElement && incoming.copy?.parentElement?.matches('.overlap') &&
        outgoing.copy?.matches('[inert][aria-hidden="true"]') &&
        incoming.role?.tagName === outgoing.role?.tagName && ['H1', 'P'].includes(incoming.role?.tagName ?? '') &&
        (incoming.opacity < 1 || outgoing.opacity < 1) && fading(incoming.copy) && fading(outgoing.copy);
      if (!paired) errors.push(`Overlapping header text: ${JSON.stringify({
        first: { text: box.text, role: box.role?.tagName, layer: box.copy?.className, opacity: box.opacity, rect: box.rect },
        second: { text: other.text, role: other.role?.tagName, layer: other.copy?.className, opacity: other.opacity, rect: other.rect }, overlap })}`);
    }
    for (const tile of document.querySelectorAll('[data-game]')) {
      if (getComputedStyle(tile).visibility === 'hidden') continue;
      const visible = bounds(tile);
      const titles = new Set();
      /** @type {{ copy: Element, rect: Rect }[]} */
      const textBoxes = [];
      let strongLine = false;
      const walker = document.createTreeWalker(tile, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.textContent?.trim()) continue;
        const range = document.createRange(); range.selectNodeContents(node);
        let opacity = 1;
        let clips = null;
        for (let parent = node.parentElement; parent; parent = parent.parentElement) {
          const css = getComputedStyle(parent); opacity *= Number(css.opacity);
          if (css.visibility === 'hidden') opacity = 0;
          // Exclude the tile here: this assertion must detect a missing tile clip.
          if (parent !== tile && (css.overflow === 'hidden' || css.clipPath !== 'none')) clips = clips ? intersect(clips, bounds(parent)) : bounds(parent);
          if (parent === tile) {
            if (css.overflow === 'hidden' || css.clipPath !== 'none') clips = clips ? intersect(clips, visible) : visible;
            break;
          }
        }
        if (!opacity) continue;
        if ((change === 'focus' ? tile.getAttribute('data-game') === 'rabakz' : tile.getAttribute('data-focused') === 'false') && opacity !== 1)
          errors.push('Unchanged tile text must stay at opacity 1');
        for (const rect of range.getClientRects()) {
          const painted = clips ? intersect(rect, clips) : rect;
          if (painted.right <= painted.left || painted.bottom <= painted.top) continue;
          if (painted.left < visible.left - 1 || painted.top < visible.top - 1 || painted.right > visible.right + 1 || painted.bottom > visible.bottom + 1) errors.push(`${tile.getAttribute('data-game') ?? ''}: escaped text ${node.textContent}`);
          if (opacity > 0.5 && painted.bottom - painted.top >= rect.height - 1 && painted.right - painted.left >= rect.width - 1) strongLine = true;
          const copy = node.parentElement?.closest('.game-tile-content');
          if (copy) textBoxes.push({ copy, rect: painted });
          if (opacity > ghost + 0.001 && node.parentElement?.closest('h2')) titles.add(node.parentElement.closest('h2'));
        }
      }
      for (let i = 0; i < textBoxes.length; i++) for (const other of textBoxes.slice(i + 1)) {
        const box = textBoxes[i];
        if (!box || box.copy === other.copy) continue;
        const overlap = intersect(box.rect, other.rect);
        if (overlap.right - overlap.left > 1 && overlap.bottom - overlap.top > 1)
          errors.push(`${tile.getAttribute('data-game') ?? ''}: overlapping copy text`);
      }
      if (!strongLine) errors.push(`${tile.getAttribute('data-game') ?? ''}: ghost-only tile`);
      // D-107: on expand and collapse the two layouts sit either side of one boundary, so a
      // title may show once in each; text from the two copies must still never overlap.
      if (change === 'focus' && titles.size > 1) errors.push(`${tile.getAttribute('data-game') ?? ''}: duplicate strong title`);
    }
    return errors;
  }, change);
  assert.deepEqual(errors, [], 'Every strip frame clips text to its tile and has at most one strong title');
}

/** Compare original text ranges, before clipping, with the tile padding box.
 * @param {import('playwright').Page} page */
async function unclippedTileText(page) {
  assert.deepEqual(await page.locator('[data-game]').evaluateAll(tiles => {
    const errors = [];
    for (const tile of tiles) {
      const box = tile.getBoundingClientRect();
      const css = getComputedStyle(tile);
      const scale = box.width / (tile instanceof HTMLElement ? tile.offsetWidth : box.width);
      const walker = document.createTreeWalker(tile, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const text = walker.currentNode;
        if (!text.textContent?.trim() || text.parentElement?.closest('[aria-hidden="true"]')) continue;
        const range = document.createRange(); range.selectNodeContents(text);
        for (const r of range.getClientRects())
          if (r.left < box.left + parseFloat(css.paddingLeft) * scale - 1 ||
              r.right > box.right - parseFloat(css.paddingRight) * scale + 1 ||
              r.top < box.top + parseFloat(css.paddingTop) * scale - 1 ||
              r.bottom > box.bottom - parseFloat(css.paddingBottom) * scale + 1)
            errors.push(text.textContent);
      }
    }
    return errors;
  }), [], 'Original text fits the tile padding box without clipping');
}
