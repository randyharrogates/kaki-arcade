import { postconditions } from '../../tools/uat/postconditions';
import { writeFile } from 'node:fs/promises';
import { join as joinPath } from 'node:path';
const geometryModule = `/@fs${new URL('../../tools/uat/hit-box.ts', import.meta.url).pathname}`;
import { loadAnswerMap, readRabakz } from '../../tools/uat/rabakz-oracle';
import { resizeViewport } from '../../tools/uat/viewport';
import { remotePress, remoteStep, remoteControl } from '../../tools/uat/tv-select';
// RZ-004/005/007/012/016/031/032, PLAT-022/025; D-349/350/353/360/371/373/378.
// Integrator: --phones 8 --timeout-min 20 --max-mb 32. No browser execution in the issue lane.
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

/** @typedef {import('playwright').Page} Page */
/** @typedef {ReturnType<typeof import('../../games/rabakz/src/rules/views').publicView>} Public */
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function teamsAndClocks(h) {
  /** @type {Error[]} */ const appFaults = [];
  const check = postconditions(h, appFaults);
  assert.equal(h.maxPhones, 8, 'X-12 requires --phones 8');
  await h.host.emulateMedia({ reducedMotion: 'reduce' });
  await resizeViewport(h.host, { width: 1920, height: 1080 });
  let matchStarted = false;
  /** @type {{url:string,reason:string}[]} */ const matchNavigations = [];
  let navigationReason = 'No Vite reload signal observed';
  h.host.on('websocket', socket => socket.on('framereceived', event => {
    const payload = String(event.payload);
    if (payload.includes('full-reload') || payload.includes('"type":"update"')) navigationReason = `Vite: ${payload}`;
  }));
  h.host.on('framenavigated', frame => {
    if (frame === h.host.mainFrame() && matchStarted) {
      const failure = { url: frame.url(), reason: navigationReason };
      matchNavigations.push(failure); h.note(`X-12 unexpected mid-match navigation: ${JSON.stringify(failure)}`, 1);
    }
  });
  const assertMatchDocument = () => {
    for (const failure of matchNavigations.splice(0)) appFaults.push(new Error(`TV document reloaded mid-match: ${JSON.stringify(failure)}`));
  };
  await h.host.exposeFunction('x12MatchStarted', () => { matchStarted = true; });
  // Fixed seed and read-only public observation, as in R-08. Never expose bank/state to phones.
  await h.host.route('**/src/session-adapter.ts*', async route => {
    if (matchStarted) matchNavigations.push({ url: route.request().url(), reason: `Session adapter fetched mid-match; ${navigationReason}` });
    const response = await route.fetch(), source = await response.text();
    assert.ok(source.includes('const seed = o.seed();') && source.includes('runner = next;'));
    await route.fulfill({ response, body: source.replace('const seed = o.seed();', 'const seed = 1212;').replace('runner = next;', `runner = next;
      window.x12MatchStarted();
      Reflect.set(window, 'x12Public', () => runner === next && next.state ? loaded.game.publicView(next.state) : null);`) });
  });
  const view = async () => {
    assertMatchDocument();
    // Navigation can replace window before its module observer is installed.
    // Bound that handover; never accept a missing snapshot as a game phase.
    await h.until(() => h.host.evaluate(() => typeof Reflect.get(window, 'x12Public') === 'function'),
      { label: 'X-12 current-document public observer installed', timeoutMs: 5000 });
    const current = await h.host.evaluate(() => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Read-only browser observer injected at the checked module seam.
      const read = /** @type {undefined | (() => Public | null)} */ (/** @type {unknown} */ (Reflect.get(window, 'x12Public')));
      const current = read?.();
      if (!current) throw new Error(`X-12 public observer unavailable after navigation: ${location.href}; document=${document.readyState}; TV=${document.body.innerText.slice(0, 300)}`);
      return current;
    });
    matchStarted = true; assertMatchDocument(); return current;
  };
  /** @type {Page[]} */ const phones = [];
  // Advance installed phone clocks with the TV, so accelerated waits exercise both local timers.
  const runHost = h.host.clock.runFor.bind(h.host.clock);
  h.host.clock.runFor = async ms => {
    await runHost(ms);
    await Promise.all(phones.filter(p => !p.isClosed() && p.url() !== 'about:blank').map(p => p.clock.runFor(ms)));
    await delay(30);
  };
  /** @template T @param {T | undefined} value @returns {T} */
  const need = value => { assert.ok(value !== undefined); return value; };
  /** @param {() => Promise<boolean>} predicate @param {string} label @param {number} [timeoutMs] */
  const until = (predicate, label, timeoutMs = 15000) => h.until(predicate, { label, timeoutMs, stepMs: 100 });
  /** @param {Page} phone @param {string} control */
  async function press(phone, control) {
    if (['Up', 'Down', 'Left', 'Right'].includes(control)) await remoteStep(phone, /** @type {'Up'|'Down'|'Left'|'Right'} */ (control));
    else await remoteControl(phone, /** @type {'Circle'|'Cross'} */ (control)).click();
    await h.host.clock.runFor(100); await delay(50);
  }
  /** Acknowledge a discrete selection before retrying; never repeat an unobserved toggle.
   * @param {Page} phone @param {string} control @param {() => Promise<boolean>} done @param {import('../../tools/uat/tv-select').RemoteEffect} effect */
  async function choose(phone, control, done, effect) {
    // D-355: wait for the console menu remote while advancing both paused clocks.
    await remotePress(h, phone, /** @type {import('../../tools/uat/tv-select.ts').RemoteKey} */ (control), done, `${control} acknowledged`, effect);
  }
  /** @param {string} label @param {Page} [page] */
  async function shot(label, page = h.host) {
    // Timer animations intentionally last a whole question. Freeze only those for the still,
    // preserving all transition/score animation checks in h.shot.
    await page.evaluate(() => {
      const timers = document.getAnimations().filter(a => a.effect instanceof KeyframeEffect && a.effect.target instanceof Element && a.effect.target.matches('[data-question-timer-bar], .ka-timer-fill') && a.playState === 'running');
      timers.forEach(a => { a.pause(); }); Reflect.set(window, 'x12StillTimers', timers);
    });
    try { await h.shot(label, page); }
    finally { await page.evaluate(() => { for (const a of /** @type {Animation[]} */ (Reflect.get(window, 'x12StillTimers'))) a.play(); }); }
  }
  let fitProbe = 0;
  /** @param {Page} page @param {string} selector */
  async function fits(page, selector, checkLayout = true) {
    await check('X-12-rabakz-teams post-condition 66', async () => { assert.deepEqual(await page.locator(selector).evaluateAll(async (nodes, geometryPath) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite variable source URL; the imported module contract is checked below.
    const geometryHelpers = /** @type {typeof import('../../tools/uat/hit-box')} */ (await import(geometryPath)); return nodes.flatMap(/** @returns {Record<string, unknown>[]} */ node => {
      const r = node.getBoundingClientRect(), style = getComputedStyle(node);
      // D-413/433/438 deliberately ellipsise nickname/status, with full title.
      // Validate those leaves separately; all other header ink stays strict.
      const headerClipped = node.matches('.ka-controller-header') && [...node.querySelectorAll('strong, .ka-controller-seat, .ka-controller-badge-label, .ka-controller-heading, .ka-controller-link, button')].some(el => {
        const box = el.getBoundingClientRect(), css = getComputedStyle(el);
        if (!box.width || !box.height || css.display === 'none') return false;
        const title = el.getAttribute('title') ?? el.querySelector('[title]')?.getAttribute('title');
        if (el.matches('strong, .ka-controller-heading') && css.textOverflow === 'ellipsis' && title === el.textContent.trim()) {
          const range = document.createRange(); const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode();
          if (!text?.textContent) return true;
          range.setStart(text, 0); range.setEnd(text, 1);
          const first = range.getBoundingClientRect();
          return first.left < box.left - 2 || first.right > box.right + 2 || box.left < r.left - 1 || box.right > r.right + 1;
        }
        return geometryHelpers.labelClipped(el, 2);
      });
      if (style.display === 'none' || style.visibility === 'hidden' || !r.width || !r.height) return [];
      /** @param {Element} node */
      const identity = node => {
        const box = node.getBoundingClientRect();
        return { tag: node.tagName.toLowerCase(), class: node.getAttribute('class'),
          data: Object.fromEntries([...node.attributes].filter(a => a.name.startsWith('data-')).map(a => [a.name, a.value])),
          ariaLabel: node.getAttribute('aria-label'), text: node.textContent,
          rect: { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height },
          client: [node.clientWidth, node.clientHeight], scroll: [node.scrollWidth, node.scrollHeight],
          overflow: [getComputedStyle(node).overflowX, getComputedStyle(node).overflowY],
          parent: node.parentElement ? { tag: node.parentElement.tagName.toLowerCase(), class: node.parentElement.getAttribute('class'), target: node.parentElement.getAttribute('data-target'), ariaLabel: node.parentElement.getAttribute('aria-label') } : null };
      };
      if (node.matches('[data-part]') && node.querySelector('.ka-stick-slot')) {
        const slot = node.querySelector('.ka-stick-slot');
        const stick = node.querySelector('.ka-stick'), container = node.closest('.ka-layout-engine');
        if (!slot || !stick || !container) return [{ element: 'Missing stick capture or engine' }];
        const capture = stick.getBoundingClientRect();
        const engine = container.getBoundingClientRect();
        const visual = slot.getBoundingClientRect();
        /** @param {DOMRect} box */
        const outsideViewport = box => box.left < -1 || box.top < -1 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1;
        const invalidDescendants = [...node.querySelectorAll('*')].filter(el => !el.closest('.ka-stick')).filter(el => {
          const box = el.getBoundingClientRect(), css = getComputedStyle(el);
          // Part renders exactly content > visual slot > expanded capture.
          // Only this text-free wrapper inherits the capture's scrollable overflow.
          // Its own viewport bounds and all label/control descendants stay strict.
          const captureWrapper = el.matches('div.ka-layout-content[data-kind="stick"]') &&
            el.children.length === 1 && el.firstElementChild === slot && slot.children.length === 1 &&
            slot.firstElementChild === stick && !el.textContent.trim();
          return css.display !== 'none' && css.visibility !== 'hidden' && box.width > 0 && box.height > 0 &&
            (outsideViewport(box) || (!el.matches('.ka-stick-slot') && !captureWrapper && el.scrollWidth > el.clientWidth + 2));
        }).map(identity);
        const invalidDescendant = invalidDescendants.length > 0;
        /** @param {DOMRect} box */
        const numbers = box => ({ left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height });
        /** @param {DOMRect} box @param {DOMRect} bounds */
        const outside = (box, bounds) => box.left < bounds.left || box.top < bounds.top || box.right > bounds.right || box.bottom > bounds.bottom;
        /** @param {DOMRect} a @param {DOMRect} b */
        const intersects = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const obstacles = [...container.querySelectorAll('.ka-layout-part, .ka-private-panel, .ka-motion-status'), ...document.querySelectorAll('.ka-controller-header')]
          .filter(el => el !== node && !el.contains(node) && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0 && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden');
        const clauses = {
          captureOutsideViewport: outsideViewport(capture),
          captureOutsideEngine: outside(capture, engine),
          captureDoesNotContainPart: outside(r, capture),
          captureDoesNotContainVisualSlot: outside(visual, capture),
          partOutsideEngine: outside(r, engine),
          visualSlotOutsideEngine: outside(visual, engine),
          visualSlotOutsideViewport: outsideViewport(visual),
          partScrollHeight: node.scrollHeight > node.clientHeight + 2,
          invalidDescendant,
          partOutsideViewport: r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight,
        };
        const geometry = { invalidDescendants, capture: numbers(capture), engine: numbers(engine), visualSlot: numbers(visual), partRect: numbers(r) };
        return [
          ...Object.entries(clauses).filter(([, failed]) => failed).map(([clause]) => ({ clause, part: node.getAttribute('data-part'), ...geometry, clientHeight: node.clientHeight, scrollHeight: node.scrollHeight })),
          ...obstacles.filter(el => intersects(capture, el.getBoundingClientRect())).map(el => ({ clause: 'captureIntersectsObstacle', part: node.getAttribute('data-part'), ...geometry, obstacle: el.className, obstacleRect: numbers(el.getBoundingClientRect()) })),
        ];
      }

      return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || (node.matches('.ka-controller-header') ? headerClipped : node.matches('button, .phone-menu-actions') ? geometryHelpers.labelClipped(node, 2) : node.scrollHeight > node.clientHeight + 2) || node.scrollWidth > node.clientWidth + 2 ? [{ element: node.getAttribute('class') ?? node.tagName, part: node.getAttribute('data-part'), rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom }, client: [node.clientWidth, node.clientHeight], scroll: [node.scrollWidth, node.scrollHeight] }] : [];
    }); }, geometryModule), [], `Visible ${selector} fits ${JSON.stringify(page.viewportSize())}`); });
    if (checkLayout) await check('X-12-rabakz-teams post-condition 73', async () => { const failed = await page.locator('[data-fit="failed"], .ka-layout-engine:not(.ka-layout-ghost)[data-fits="false"]').evaluateAll(nodes => nodes.map(node => ({ element: node.outerHTML.slice(0, 800), visible: !!(node.getBoundingClientRect().width && node.getBoundingClientRect().height) && getComputedStyle(node).visibility !== 'hidden' }))); await writeFile(joinPath(h.evidence, `fit-markers-${String(++fitProbe)}.json`), JSON.stringify({ viewport: page.viewportSize(), selector, failed }, null, 2) + '\n'); assert.deepEqual(failed.filter(node => node.visible), [], 'Every visible layout fits (hidden portrait renderer is inactive)'); });
  }
  /** @param {number} index @param {boolean} [running] */
  async function join(index, running = false) {
    const existing = phones[index];
    const phone = existing ?? await h.newPhone(); phones[index] = phone;
    if (existing) await phone.clock.resume();
    await h.resetPhone(phone);
    // D-355: landscape exposes the menu remote; portrait shows the rotation prompt.
    await resizeViewport(phone, { width: 844, height: 390 });
    if (!existing) await phone.clock.install();
    await phone.emulateMedia({ reducedMotion: 'reduce' });
    await h.openJoin(phone, `X12Guest${String(index + 1)}`);
    await phone.getByRole('button', { name: 'Join', exact: true }).click();
    if (running) {
      // D-371/RZ-014: a running room has no lobby Player seats list.
      // Collect acknowledgement faults so the other joins and next question still run.
      await check(`D-371 running join ${String(index + 1)} acknowledged`, async () => {
        await until(async () => await phone.locator('.phone-game-page .ka-controller-shell').isVisible() &&
          (await view()).players.some(p => p.name === `X12Guest${String(index + 1)}` && p.seat === index + 1), 'running phone and public roster acknowledge exact joiner');
      });
    } else await h.waitSeated(phone, `X12Guest${String(index + 1)}`);
    // Keep join/render timers running; freeze only seated controllers for stable stills.
    await phone.clock.pauseAt(await phone.evaluate(() => Date.now()) + 50);
    return phone;
  }
  /** @param {number} count @param {number} seconds */
  async function setup(count, seconds) {
    // Disconnected old phones must not reconnect into the next room.
    assertMatchDocument(); matchStarted = false;
    if (phones.length) await h.host.clock.resume();
    for (const phone of phones) {
      // Clock state survives navigation: resume before unloading a seated phone.
      await phone.clock.resume();
      if (await phone.evaluate(() => !!document.fullscreenElement)) await phone.evaluate(() => document.exitFullscreen());
      await phone.goto('about:blank');
    }
    if (phones.length) await h.newRoom();
    else { await h.createRoom(); await h.host.clock.install(); }
    // Pairing needs live timers on both ends; freeze the TV only after seating.
    for (let i = 0; i < count; i++) await join(i);
    await h.host.clock.pauseAt(await h.host.evaluate(() => Date.now()) + 50);
    const leader = need(phones[0]);
    await leader.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click();
    await until(() => h.host.locator('[data-game="tabao-rush"][data-focused="true"]').isVisible(), 'picker');
    for (const game of ['peek-poker', 'rabakz']) await choose(leader, 'Right', () => h.host.locator(`[data-game="${game}"][data-focused="true"]`).isVisible(), { expect: 'move', delta: 1 });
    await choose(leader, 'Circle', () => h.host.locator('.setup-mirror-row[data-field="timePerQuestion"]').isVisible(), { expect: 'group' });
    await focusRow('[data-field="timePerQuestion"]');
    const time = h.host.locator('.setup-mirror-row[data-field="timePerQuestion"] dd');
    assert.match(await time.innerText(), /20 s/, 'Default clock is 20 s');
    if (seconds !== 20) await choose(leader, seconds === 15 ? 'Left' : 'Right', async () => (await time.innerText()).includes(`${String(seconds)} s`), { expect: 'value', delta: (['Up', 'Left'].includes(seconds === 15 ? 'Left' : 'Right') ? -1 : 1) });
    await shot(`${String(count)}-players-settings-${String(seconds)}s-tv`);
    await focusRow(':has(dt:text-is("○ Start"))');
    await choose(leader, 'Circle', () => count > 4 ? h.host.locator('.team-quadrants').isVisible() : h.host.locator('.rz-question').isVisible(), { expect: 'group' });
    return leader;
  }
  /** @param {string} suffix */
  async function focusRow(suffix) {
    const target = h.host.locator(`.setup-mirror-row${suffix}`);
    for (let i = 0; i < 10 && await target.getAttribute('data-focused') !== 'true'; i++) {
      const before = await h.host.locator('.setup-mirror-row[data-focused="true"]').innerText();
      await press(need(phones[0]), 'Down');
      await until(async () => await target.getAttribute('data-focused') === 'true' || await h.host.locator('.setup-mirror-row[data-focused="true"]').innerText() !== before, 'settings focus');
    }
    assert.equal(await target.getAttribute('data-focused'), 'true');
  }
  /** @param {number} count @param {number[]} split */
  async function assign(count, split) {
    assert.equal(split.reduce((a, b) => a + b, 0), count);
    // Move each player's own marker with the real phone stick. Defer the last member
    // of a team until an incoming member arrives, preserving nonempty teams throughout.
    const targets = split.flatMap((size, team) => Array.from({ length: size }, () => team));
    for (let pass = 0; pass < count * 3; pass++) {
      const cards = h.host.locator('.team-player');
      const current = (await cards.evaluateAll(nodes => nodes.map(n => Number(n.getAttribute('data-team')))));
      if (current.every((team, i) => team === targets[i])) break;
      let moved = false;
      for (let i = 0; i < count; i++) {
        const from = need(current[i]), target = need(targets[i]);
        if (from === target || current.filter(t => t === from).length === 1) continue;
        // Fixed quadrants; go vertically first except the missing lower-right corner.
        const intermediate = from === 1 && target === 2 ? 0 : from === 2 && target === 1 ? 0 : target;
        const x = from % 2 === intermediate % 2 ? 0 : intermediate % 2 ? 1 : -1;
        const y = x ? 0 : intermediate >= 2 ? 1 : -1;
        const phone = need(phones[i]), box = await phone.locator('[data-part="console-menu-stick"] .ka-stick').boundingBox(); assert.ok(box);
        const marker=h.host.locator(`.team-player[data-seat="${String(i + 1)}"]`);
        // menuKey emits on direction edges, not continuously while held. Release
        // before retrying so a revision race can be retried with a fresh thumb edge.
        for(let attempt=0;attempt<5 && await marker.getAttribute('data-team')===String(from);attempt++) {
          await phone.mouse.move(box.x+box.width/2,box.y+box.height/2);await phone.mouse.down();
          try {
            await phone.mouse.move(box.x+box.width/2+x*55,box.y+box.height/2+y*55,{steps:5});
            await until(async()=>await marker.getAttribute('data-team')!==String(from),'phone stick moved TV marker',2000).catch(/** @param {unknown} error */ error=>{
              if(attempt===4)throw new Error(`app fault: real pointer team stick ignored; seat=${String(i+1)} from=${String(from)} target=${String(intermediate)} box=${JSON.stringify(box)}`,{cause:error});
            });
          } finally {await phone.mouse.up();}
        }
        moved = true; break;
      }
      assert.ok(moved, 'Legal nonempty split has a movable marker');
    }
    assert.deepEqual(await h.host.locator('.team-player').evaluateAll(nodes => nodes.map(n => Number(n.getAttribute('data-team')))), targets);
    await shot(`${split.join('-')}-moved-tv-team-quadrants`);
  }
  const teamNames = ['Red team', 'Blue team', 'Gold team', 'Green team'];
  const tokens = ['team-red', 'team-blue', 'seat-3', 'seat-4'];
  /** @param {number} count @param {number} teams @param {string} label */
  async function identities(count, teams, label) {
    const current = await view();
    await check('X-12-rabakz-teams post-condition 174', () => { assert.equal(current.teamScores.length, teams); });
    await check('X-12-rabakz-teams post-condition 175', async () => { assert.deepEqual(await h.host.locator('.rz-answered-team > header .rz-team-chip').allTextContents(), teamNames.slice(0, teams)); });
    for (let i = 0; i < count; i++) {
      const phone = need(phones[i]), player = current.players.find(p => p.seat === i + 1); assert.ok(player);
      const team = need(player.team), badge = phone.locator('.ka-controller-header .ka-controller-badge');
      await until(async () => await badge.innerText() === teamNames[team], 'phone identity');
      await check('X-12-rabakz-teams post-condition 182', async () => { assert.ok(await badge.evaluate((el, token) => {
        const probe = document.createElement('span'); probe.style.backgroundColor = `var(--ka-${token})`; el.append(probe);
        const correct = getComputedStyle(el).backgroundColor === getComputedStyle(probe).backgroundColor; probe.remove(); return correct;
      }, need(tokens[team]))); });
      await shot(`${label}-phone-${String(i + 1)}-${need(teamNames[team]).replaceAll(' ', '-')}`, phone);
    }
    await shot(`${label}-tv-header-team-chips`);
  }
  const answers = async () => loadAnswerMap(h.host);
  /** @param {Page} leader */
  async function continuePhase(leader) {
    const before = await view();
    if (before.phase === 'reveal') {
      await until(async () => { const v = await view(); return v.phase !== before.phase || v.round !== before.round; }, 'reveal finishes', 15000);
    } else await choose(leader, 'Circle', async () => { const v = await view(); return v.phase !== before.phase || v.round !== before.round; }, { expect: 'group' });
  }
  /** Read actual rendered bars and digits on BOTH devices, never infer phone time from host state. */
  async function clocks(label = 'clock') {
    /** @param {Page} page @param {string} selector */
    const read = (page, selector) => page.locator(selector).evaluate(el => {
      const fill = el.querySelector('[data-question-timer-bar], .ka-timer-fill');
      const track = fill?.parentElement;
      return { fraction: fill && track ? fill.getBoundingClientRect().width / track.getBoundingClientRect().width : -1, digits: el.querySelector('span')?.textContent.trim() ?? '' };
    });
    const tv = await read(h.host, '.rz-timer'), phone = await read(need(phones[0]), '.ka-layout-engine:not(.ka-layout-ghost) .ka-timer');
    await check('X-12-rabakz-teams post-condition 207', () => { assert.ok(tv.fraction >= 0 && phone.fraction >= 0); });
    await check('X-12-rabakz-teams rendering 208', () => { assert.ok(Math.abs(tv.fraction - phone.fraction) < 0.06, `${label}: TV ${JSON.stringify(tv)}, phone ${JSON.stringify(phone)}`); });
    if (tv.digits && phone.digits) await check('X-12-rabakz-teams post-condition 209', () => { assert.ok(Math.abs(Number(tv.digits) - Number(phone.digits)) <= 1); });
    h.note(`${label}-tv-percent`, Math.round(tv.fraction * 100)); h.note(`${label}-phone-percent`, Math.round(phone.fraction * 100));
    return tv.fraction;
  }
  /** @param {Page} phone @param {string} label */
  async function sizes(phone, label) {
    for (const [width, height] of [[844, 390], [667, 375], [390, 844]]) {
      await phone.evaluate(async () => { if (document.fullscreenElement) await document.exitFullscreen(); });
      await resizeViewport(phone, { width: need(width), height: need(height) }); await delay(150);
      const expectedTeam = need(teamNames[need((await view()).players.find(p => p.seat === phones.indexOf(phone) + 1)?.team)]);
      const header = await phone.locator('.ka-controller-header').evaluate(async (node, path) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- browser source helper contract is checked.
        const helpers = /** @type {typeof import('../../tools/uat/hit-box')} */ (await import(path));
        const chip = node.querySelector('.ka-controller-badge'), name = node.querySelector('.ka-controller-player strong');
        const box = chip?.getBoundingClientRect(), style = chip && getComputedStyle(chip);
        const label = chip?.querySelector('.ka-controller-badge-label');
        const range = document.createRange(); if (label) range.selectNodeContents(label);
        const ink = [...range.getClientRects()].filter(r => r.width > 0).map(r => ({left:r.left,right:r.right,top:r.top,bottom:r.bottom}));
        const paddingBox = box && style ? {left:box.left+parseFloat(style.borderLeftWidth)+parseFloat(style.paddingLeft),right:box.right-parseFloat(style.borderRightWidth)-parseFloat(style.paddingRight),top:box.top+parseFloat(style.borderTopWidth),bottom:box.bottom-parseFloat(style.borderBottomWidth)} : null;
        const nameBox = name?.getBoundingClientRect();
        // A shortened name may ellipsise; require its first character to be visible.
        const first = document.createRange();
        if (name?.firstChild) { first.setStart(name.firstChild, 0); first.setEnd(name.firstChild, 1); }
        const firstBox = first.getBoundingClientRect();
        let nameVisible = !!name?.textContent.trim() && !!nameBox?.width && !!nameBox.height && firstBox.width > 0;
        for (let ancestor = name; ancestor; ancestor = ancestor.parentElement) {
          const css = getComputedStyle(ancestor), rect = ancestor.getBoundingClientRect();
          if (/^(hidden|clip|auto|scroll)$/.test(css.overflowX) && (firstBox.left < rect.left - 1 || firstBox.right > rect.right + 1)) nameVisible = false;
        }
        const nameStyle = name && getComputedStyle(name);
        const nameTruncated = !!name && name.scrollWidth > name.clientWidth;
        const nameFits = !nameTruncated || (nameStyle?.textOverflow === 'ellipsis' && nameStyle.overflowX === 'hidden' && name.getAttribute('title') === name.textContent);
        return {text:label?.textContent, compact:innerWidth <= 667, width:box?.width, height:box?.height,
          shortLabel:chip?.getAttribute('data-short-label'), after:chip && getComputedStyle(chip, '::after').content,
          labelDisplay:label && getComputedStyle(label).display, title:chip?.getAttribute('title'), ariaLabel:chip?.getAttribute('aria-label'),
          ink,paddingBox,chipClipped:!chip || helpers.labelClipped(chip),nameVisible:nameVisible && nameFits};
      }, geometryModule);
      await writeFile(joinPath(h.evidence, `${label}-${String(width)}x${String(height)}-header.json`), JSON.stringify(header,null,2)+'\n');
      try {
        await fits(phone, '.ka-controller-header', false);
        const paddingBox = header.paddingBox;
        await check('X-12-rabakz-teams rendering 242', () => { assert.equal(header.compact, need(width) <= 667);
          assert.equal(header.text, expectedTeam);
          assert.ok(header.nameVisible && !header.chipClipped, `Header identity fit: ${JSON.stringify(header)}`);
          if (header.compact) {
            assert.equal(header.width, 34); assert.equal(header.height, 34);
            assert.equal(header.shortLabel, expectedTeam.slice(0, 1));
            assert.equal(header.after, JSON.stringify(expectedTeam.slice(0, 1)));
            assert.equal(header.labelDisplay, 'none');
            assert.equal(header.title, expectedTeam); assert.equal(header.ariaLabel, expectedTeam);
          } else {
            assert.notEqual(header.labelDisplay, 'none');
            assert.ok(header.ink.length && paddingBox && header.ink.every(r => r.left >= paddingBox.left - 1 && r.right <= paddingBox.right + 1 && r.top >= paddingBox.top - 1 && r.bottom <= paddingBox.bottom + 1), `Full team label ink inside padding: ${JSON.stringify(header)}`);
          } });
      } catch (error) {
        await shot(`${label}-${String(width)}x${String(height)}-app-fault-C-83-header`, phone);
        appFaults.push(error instanceof Error ? error : new Error(String(error)));
      }
      if (width === 390) {
        await check('X-12-rabakz-teams post-condition 246', async () => { assert.equal(await phone.locator('.ka-controller-portrait').innerText(), 'Turn your phone sideways'); });
        await check('X-12-rabakz-teams post-condition 249', async () => { assert.ok(await phone.locator('.ka-controller-portrait').isVisible()); });
        await check('X-12-rabakz-teams post-condition 248', async () => { assert.equal(await phone.locator('.ka-controller-play').isVisible(), false); });
        await fits(phone, '.ka-controller-portrait', false);
      } else {
        await check('X-12-rabakz-teams post-condition 251', async () => { assert.equal(await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="answer"] button').count(), 4); });
        await fits(phone, '.ka-private-panel:not(.ka-private-ghost), .ka-layout-engine:not(.ka-layout-ghost) [data-part]');
      }
      await shot(`${label}-${String(width)}x${String(height)}-phone`, phone);
    }
    await resizeViewport(phone, { width: 844, height: 390 });
  }
  /** D-378: scoreboard audiences differ; final results use the shell (PLAT-022/C-37c).
   * @param {string} label @param {boolean} final */
  async function resultPhones(label, final) {
    for (const [index, role] of [[0, 'leader'], [1, 'non-leader']]) {
      const phone = need(phones[Number(index)]);
      for (const [width, height] of [[844, 390], [390, 844]]) {
        await phone.evaluate(async () => { if (document.fullscreenElement) await document.exitFullscreen(); });
        await resizeViewport(phone, { width: need(width), height: need(height) });
        await until(() => phone.locator(final ? '.phone-game-page[data-results="true"]' : '.ka-controller-shell').isVisible(), `${label} ${String(role)} ready`);
        // The app measures phone-game-controls, excluding the Results summary.
        // Compare untransformed CSS dimensions: D-328 scales the painted engine.
        await check(`${label} ${String(role)} resize settled`, async () => {
          await until(async () => {
            await phone.clock.runFor(50);
            if (width === 390) return await phone.locator('.ka-controller-portrait').isVisible() && !await phone.locator('.phone-game-controls').isVisible();
            return phone.evaluate(() => {
              const controls = document.querySelector('.phone-game-controls');
              const engines = [...document.querySelectorAll('.ka-layout-engine:not(.ka-layout-ghost)')];
              const area = controls?.getBoundingClientRect();
              return !!area && engines.length === 1 && engines.every(el => {
                const css = getComputedStyle(el);
                return Math.abs(parseFloat(css.width) - area.width) < 0.1 && Math.abs(parseFloat(css.height) - area.height) < 0.1;
              });
            // D-454: Results and both scoreboard audiences rotate in portrait.
            });
          }, 'screen-specific measured controls or portrait rotate-only screen settled');
        });
        const header = phone.locator('.ka-controller-header');
        if (final) {
          await check(`${label} ${String(role)} final status`, async () => {
            assert.deepEqual(await header.locator('.phone-menu-status').allTextContents(), [index === 0 ? '○ Continue' : 'X12Guest1 chooses']);
          });
          await check(`${label} ${String(role)} personal Results score`, async () => {
            const totals = await view(), player = need(totals.players[Number(index)]);
            const score = need(totals.teamScores[need(player.team)]);
            const place = 1 + totals.teamScores.filter(value => value > score).length;
            const tied = totals.teamScores.filter(value => value === score).length > 1;
            const ordinal = place === 1 ? 'st' : place === 2 ? 'nd' : place === 3 ? 'rd' : 'th';
            assert.equal((await phone.locator('.phone-results-summary .phone-menu-stats').innerText()).trim(), `Place ${tied ? '=' : ''}${String(place)}${ordinal} · Score ${String(player.score)}`);
          });
        }
        if (final && width === 390) {
          await check('X-12-rabakz-teams post-condition 284', async () => { assert.ok(await phone.getByText('Turn your phone sideways', { exact: true }).isVisible()); });
          await check(`${label} ${String(role)} portrait Results summary visible`, async () => { assert.ok(await phone.locator('.ka-controller-play').isVisible()); assert.ok(await phone.locator('.phone-results-summary .phone-menu-stats').isVisible()); });
          for (const selector of ['.phone-game-controls']) await check('X-12-rabakz-teams post-condition 285', async () => { assert.ok(!await phone.locator(selector).isVisible(), `${selector} hidden in portrait results`); });
          await fits(phone, '.ka-controller-header, .phone-results-summary, .ka-controller-portrait');
        } else if (final) {
          const stats = phone.locator('.phone-results-summary .phone-menu-stats');
          await until(() => stats.isVisible(), 'compact final stats');
          await check('X-12-rabakz-teams post-condition 275', async () => { assert.match(await stats.innerText(), /Place/); });
          await check('X-12-rabakz-teams post-condition 276', async () => { assert.match(await stats.innerText(), /Score/); });
          await fits(phone, '.ka-controller-header, .ka-controller-heading, .phone-menu-stats');
        } else if (width === 390) {
          assert.ok(await phone.getByText('Turn your phone sideways', { exact: true }).isVisible(), 'D-454 scoreboard portrait rotate prompt');
          assert.equal(await phone.locator('.phone-game-controls button:visible').count(), 0, 'Scoreboard controls hidden only in portrait');
        } else if (index === 0) {
          assert.ok(await phone.locator('[data-part="console-menu-choose"] button').isVisible(), 'Circle remote');
          const menu = phone.getByRole('button', { name: 'Menu', exact: true });
          const leave = phone.getByRole('button', { name: 'Leave', exact: true });
          await check('X-12-rabakz-teams post-condition 297', async () => { assert.ok(await menu.isVisible() && await leave.isVisible()); });
          const m = await menu.boundingBox(), l = await leave.boundingBox(); assert.ok(m && l);
          await check('X-12-rabakz-teams rendering 299', () => { assert.ok(Math.abs(m.y - l.y) < 2 && (m.x + m.width <= l.x || l.x + l.width <= m.x), 'Menu beside Leave without overlap'); });
          const headerFaults = await header.evaluate(el => {
            const headerBox = el.getBoundingClientRect();
            const parts = ['.ka-controller-seat', '.ka-controller-player strong', '.ka-controller-badge', '.ka-controller-heading', '.ka-controller-link', '.phone-menu-actions'];
            // Exclude fully unpainted boxes, including clipping by the identity flex track.
            // Partially visible elements retain their full box and strict checks.
            // A badge can have a 16 px padding box entirely outside that track.
            const boxes = parts.flatMap(/** @returns {{name: string, box: DOMRect | undefined}[]} */ name => {
              const node = el.querySelector(name);
              if (!node) return [{ name, box: undefined }];
              const rect = node.getBoundingClientRect();
              let left = rect.left, right = rect.right, top = rect.top, bottom = rect.bottom;
              /** @type {Element | null} */ let ancestor = node;
              for (; ancestor; ancestor = ancestor.parentElement) {
                const style = getComputedStyle(ancestor);
                if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return [];
                if (ancestor === node) continue;
                const clip = ancestor.getBoundingClientRect();
                if (['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowX)) { left = Math.max(left, clip.left); right = Math.min(right, clip.right); }
                if (['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowY)) { top = Math.max(top, clip.top); bottom = Math.min(bottom, clip.bottom); }
              }
              if (right <= left || bottom <= top) return [];
              return [{ name, box: rect }];
            });
            const faults = boxes.flatMap(({ name, box }) => !box?.width || !box.height || box.left < headerBox.left - 1 || box.right > headerBox.right + 1 || box.top < headerBox.top - 1 || box.bottom > headerBox.bottom + 1 ? [`${name} outside header: ${JSON.stringify({ box, headerBox })}`] : []);
            for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) {
              if (a.box && b.box && a.box.left < b.box.right - 1 && b.box.left < a.box.right - 1 && a.box.top < b.box.bottom - 1 && b.box.top < a.box.bottom - 1) faults.push(`${a.name} overlaps ${b.name}: ${JSON.stringify({ a: a.box, b: b.box })}`);
            }
            return faults;
          });
          await writeFile(joinPath(h.evidence, `${label}-${String(role)}-${String(width)}x${String(height)}-header-faults.json`), JSON.stringify(headerFaults, null, 2) + '\n');
          try { await check('X-12-rabakz-teams post-condition 315', () => { assert.deepEqual(headerFaults, [], `D-413 header containment and separation at ${String(width)}×${String(height)}`); }); }
          catch (error) { appFaults.push(error instanceof Error ? error : new Error(String(error))); }
          await check('X-12-rabakz-teams post-condition 317', async () => { assert.doesNotMatch(await phone.locator('.ka-controller-shell').innerText(), /Place|Team score|Your points/); });
          await check('X-12-rabakz-teams post-condition 318', async () => { assert.match(await h.host.locator('body').innerText(), /continue/i); });
          try { await fits(phone, '.ka-controller-header, .ka-controller-header > *, .phone-game-controls, .ka-layout-engine:not(.ka-layout-ghost) [data-part]'); }
          catch (error) { appFaults.push(error instanceof Error ? error : new Error(String(error))); }
        } else {
          const panel = phone.locator('.ka-private-panel:not(.ka-private-ghost)');
          if (width === 390) {
            await check(`${label} non-leader portrait rotate-only`, async () => {
              assert.ok(await phone.getByText('Turn your phone sideways', { exact: true }).isVisible());
              assert.ok(!await panel.isVisible());
              assert.ok(!await phone.locator('.phone-game-controls').isVisible());
            });
          } else for (const text of ['Place', 'Red team', 'Team score', 'Your points']) await check('X-12-rabakz-teams post-condition 339', async () => { assert.ok((await panel.innerText()).includes(text)); });
          await check('X-12-rabakz-teams post-condition 325', async () => { const badge = header.locator('.ka-controller-badge');
            assert.equal(await badge.getAttribute('title'), 'Red team');
            assert.equal(await badge.getAttribute('aria-label'), 'Red team');
            assert.ok(await badge.isVisible());
            assert.ok(await badge.evaluate(el => {
              const box = el.getBoundingClientRect(), header = el.closest('.ka-controller-header')?.getBoundingClientRect();
              const probe = document.createElement('span'); probe.style.backgroundColor = 'var(--ka-team-red)'; el.append(probe);
              const colour = getComputedStyle(el).backgroundColor === getComputedStyle(probe).backgroundColor; probe.remove();
              return colour && !!header && box.left >= header.left - 1 && box.right <= header.right + 1 && box.top >= header.top - 1 && box.bottom <= header.bottom + 1 && box.left >= 0 && box.right <= innerWidth;
            }), 'D-438 team colour and fully contained chip');
            if (need(width) <= 667) {
              assert.deepEqual(await badge.evaluate(el => ({ label: getComputedStyle(el.querySelector('.ka-controller-badge-label') ?? el).display, initial: el.getAttribute('data-short-label'), after: getComputedStyle(el, '::after').content, width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height })), { label: 'none', initial: 'R', after: '"R"', width: 34, height: 34 }, 'D-438 compact colour disc and initial');
            } else assert.equal(await badge.innerText(), 'Red team'); });
          // Delivery strips leader-only Continue, so gameplayWatchHeading currently
          // misses this scoreboard. Keep the intended status strict and collect the
          // app fault without a missing-element innerText timeout stopping the slice.
          try {
            await check('X-12-rabakz-teams post-condition 330', async () => { assert.deepEqual(await header.locator('.ka-controller-heading').allTextContents(), ['Watch the TV'], `${label} non-leader scoreboard heading at ${String(width)}×${String(height)}`); });
          } catch (error) { appFaults.push(error instanceof Error ? error : new Error(String(error))); }
          await fits(phone, '.ka-controller-header, .ka-private-panel:not(.ka-private-ghost), .ka-private-panel:not(.ka-private-ghost) > *');
        }
        await shot(`${label}-${String(role)}-${String(width)}x${String(height)}-${final && width === 390 ? 'rotate-only' : final ? 'compact-heading' : index === 0 ? 'remote-menu-leave' : 'team-stats-watch-tv'}-phone`, phone);
      }
      await resizeViewport(phone, { width: 844, height: 390 });
    }
  }
  /** D-443: Playwright keeps pages visible; simulate app lifecycle only.
   * @param {string} label */
  async function backgroundTv(label) {
    await Promise.all(phones.filter(p => p.url() !== 'about:blank').map(p => p.clock.resume()));
    await h.host.clock.resume();
    const original = await h.host.evaluate(() => {
      // Preserve own descriptors as well as the native prototype getters.
      Reflect.set(window, 'x12VisibilityDescriptors', {
        visibilityState: Object.getOwnPropertyDescriptor(document, 'visibilityState'),
        hidden: Object.getOwnPropertyDescriptor(document, 'hidden'),
      });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
      // host-route clears held keyboard input on blur. A tab switch does not
      // navigate away, so it fires no pagehide (browser.ts also listens for it).
      window.dispatchEvent(new Event('blur'));
      return { visibilityState: document.visibilityState, hidden: document.hidden };
    });
    try {
      assert.deepEqual(original, { visibilityState: 'hidden', hidden: true });
      await delay(8000);
      assert.deepEqual(await h.host.evaluate(() => ({ visibilityState: document.visibilityState, hidden: document.hidden })), original, 'TV reads hidden throughout simulated background');
    } finally {
      await h.host.evaluate(() => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Browser-local descriptor snapshot stored through Reflect.
        const descriptors = /** @type {Record<string, PropertyDescriptor | undefined>} */ (/** @type {unknown} */ (Reflect.get(window, 'x12VisibilityDescriptors')));
        for (const key of ['visibilityState', 'hidden']) {
          const descriptor = descriptors[key];
          if (descriptor) Object.defineProperty(document, key, descriptor);
          else Reflect.deleteProperty(document, key);
        }
        Reflect.deleteProperty(window, 'x12VisibilityDescriptors');
        document.dispatchEvent(new Event('visibilitychange'));
      });
      assert.deepEqual(await h.host.evaluate(() => ({ visibilityState: document.visibilityState, hidden: document.hidden })), { visibilityState: 'visible', hidden: false });
      await writeFile(joinPath(h.evidence, `${label}-visibility.json`), JSON.stringify({ simulation: 'D-443', hidden: original, durationMs: 8000, restored: 'visible' }, null, 2) + '\n');
      await delay(300);
      await h.host.clock.pauseAt(await h.host.evaluate(() => Date.now()) + 50);
      await Promise.all(phones.filter(p => p.url() !== 'about:blank').map(async p => p.clock.pauseAt(await p.evaluate(() => Date.now()) + 50)));
    }
  }
  /** @param {string} label */
  async function hideTv(label) {
    await check(`${label} simulated background TV (D-443)`, () => backgroundTv(label));
    await clocks(label);
    await shot(`${label}-resynchronised-tv`); await shot(`${label}-resynchronised-phone`, need(phones[0]));
  }

  await h.step('6 players default to three fixed quadrants and phone identities (D-349/350/353)', async () => {
    const leader = await setup(6, 15);
    await check('X-12-rabakz-teams post-condition 361', async () => { assert.equal(await h.host.locator('.team-quadrant:not([data-empty="true"])').count(), 3); });
    await check('X-12-rabakz-teams post-condition 362', async () => { assert.equal(await h.host.locator('.team-quadrant[data-empty="true"]').count(), 1); });
    await shot('6-players-3-teams-default-quadrants-tv');
    await choose(leader, 'Circle', () => h.host.locator('.rz-question').isVisible(), { expect: 'group' });
    await identities(6, 3, '6-players-default-3-teams');
    await check('X-12-rabakz-teams post-condition 366', async () => { assert.equal((await view()).totalSteps, 15 * 60); });
    await clocks('15s-question');
    await h.host.clock.runFor(11000); await delay(100); await clocks('15s-last-five');
    await shot('15s-last-five-tv'); await shot('15s-last-five-phone', leader);
  }, 180000);

  for (const config of [{ count: 5, split: [3, 1, 1], seconds: 20 }, { count: 8, split: [5, 1, 1, 1], seconds: 30 }]) await h.step(`${config.split.join('-')} full match: clocks, costs, scoreboard and podium`, async () => {
    const { count, split, seconds } = config, leader = await setup(count, seconds), label = split.join('-');
    await check('X-12-rabakz-teams post-condition 374', async () => { assert.equal(await h.host.locator('.team-quadrant:not([data-empty="true"])').count(), split.length); });
    await shot(`${String(count)}-players-${String(split.length)}-teams-default-quadrants-tv`);
    await assign(count, split);
    const oracle = await answers(); assert.ok(Object.keys(oracle).length >= 10);
    await choose(leader, 'Circle', () => h.host.locator('.rz-question').isVisible(), { expect: 'group' });
    for (let round = 1; round <= 10; round++) {
      await until(async () => { const v = await view(); return v.round === round && v.phase === 'question'; }, `question ${String(round)}`, 30000);
      const current = await view(), q = current.question; assert.ok(q);
      await check('X-12-rabakz-teams post-condition 382', () => { assert.equal(current.totalSteps, seconds * 60); });
      const right = oracle[q.id], wrong = q.options.find(o => o !== right); assert.ok(right && wrong);
      if (round === 1) {
        await identities(count, split.length, label);
        await fits(h.host, '.rz-footer, .rz-team-player, .rz-outcome');
        await clocks(`${String(seconds)}s-full`);
        await sizes(leader, `${label}-answer-grid`);
        if (seconds === 30) await hideTv('hidden-8s-mid-question-30s');
      }
      // Three leader wins establish a streak. Fourth question pays a real cost; fifth times out.
      if (round === 4 || round === 5) {
        const team = need(current.players[0]?.team), before = need(current.teamScores[team]);
        await leader.getByRole('button', { name: wrong, exact: true }).click();
        await until(async () => (await view()).players[0]?.lockedOut === true, 'wrong lockout');
        const after = await view(); await check('X-12-rabakz-teams post-condition 396', () => { assert.equal(after.teamScores[team], Math.max(0, before - 50)); });
        await check('X-12-rabakz-teams post-condition 397', () => { assert.equal(after.players[0]?.score, Math.max(0, need(current.players[0]).score - 50)); });
        await shot(`${label}-q${String(round)}-wrong-cost-tv`); await shot(`${label}-q${String(round)}-locked-out-phone`, leader);
      }
      if (round === 1) {
        // A separate team at zero pays zero, independently of the winner's later award.
        const index = split[0], phone = need(phones[need(index)]), team = need(current.players[need(index)]?.team);
        await phone.getByRole('button', { name: wrong, exact: true }).click();
        await until(async () => (await view()).players[need(index)]?.lockedOut === true, 'zero-floor wrong');
        await check('X-12-rabakz-teams post-condition 405', async () => { assert.equal((await view()).teamScores[team], 0); }); await check('X-12-rabakz-teams post-condition 405', async () => { assert.equal((await view()).players[need(index)]?.score, 0); });
        await shot(`${label}-zero-floor-tv`); await shot(`${label}-zero-floor-phone`, phone);
      }
      if (round !== 5) {
        const winner = round === 4 ? need(phones[1]) : leader;
        await winner.getByRole('button', { name: right, exact: true }).click();
      }
      await until(async () => (await view()).phase === 'reveal', 'reveal / timeout', (seconds + 3) * 1000);
      if (round <= 5) {
        if (round === 3) await check('X-12-rabakz-teams post-condition 414', async () => { assert.match(await h.host.locator('.rz-outcome').innerText(), /Streak/); });
        if (round === 5) await check('X-12-rabakz-teams post-condition 415', async () => { assert.match(await h.host.locator('.rz-outcome').innerText(), /Nobody got it right/); });
        await fits(h.host, '.rz-footer, .rz-team-player, .rz-outcome');
        await shot(`${label}-q${String(round)}-${round === 3 ? 'streak' : round === 5 ? 'timeout-nobody-right' : 'reveal'}-tv`);
      }
      if (round === 2 && seconds === 30) {
        // Hide during the reveal; inspect the returned phase and the next question's clocks.
        await check('hidden-8s-during-reveal simulated background TV (D-443)', () => backgroundTv('hidden-8s-during-reveal'));
        const returned = await view();
        await check('X-12-rabakz-teams post-condition 444', () => { assert.ok(returned.phase === 'reveal' && returned.round === 2 || returned.phase === 'question' && returned.round === 3, 'Reveal hide returns to same reveal or its next question'); });
        await shot(`hidden-8s-during-reveal-returned-${returned.phase}-tv`);
        await shot(`hidden-8s-during-reveal-returned-${returned.phase}-phone`, leader);
      }
      if ((await view()).phase === 'reveal') await continuePhase(leader);
      if (round === 2 && seconds === 30) { await until(async () => (await view()).phase === 'question', 'post-reveal question'); await clocks('reveal-hide-next-question'); await shot('reveal-hide-next-question-tv'); await shot('reveal-hide-next-question-phone', leader); }
      if (round === 5) {
        await until(async () => (await view()).phase === 'scoreboard', 'five-question scoreboard');
        await h.host.clock.runFor(1000);
        await check('X-12-rabakz-teams post-condition 438', async () => { assert.equal(await h.host.locator('.rz-team-panel').count(), split.length); });
        await check('X-12-rabakz-teams post-condition 439', async () => { assert.equal(await h.host.locator('.rz-rank .rz-place').count(), count); });
        await check('X-12-rabakz-teams post-condition 455', async () => { assert.ok((await h.host.locator('.rz-place').allTextContents()).some(t => t.startsWith('=')), 'Tied player places'); });
        const panels = await h.host.locator('.rz-team-panel').evaluateAll(nodes => nodes.map(n => { const r = n.getBoundingClientRect(); return { x: r.x, bottom: r.bottom }; }));
        await check('X-12-rabakz-teams post-condition 442', () => { assert.equal(new Set(panels.map(p => Math.round(p.x))).size, 2, 'Team totals use two columns'); });
        const rows = await h.host.locator('.rz-rank').evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().top));
        await check('X-12-rabakz-teams post-condition 459', () => { assert.ok(Math.max(...panels.map(p => p.bottom)) <= Math.min(...rows), 'Teams appear before player rows'); });
        await check('X-12-rabakz-teams post-condition 445', async () => { assert.equal(await h.host.locator('.rz-results h1').evaluate(el => parseFloat(getComputedStyle(el).fontSize)), 55); });
        await shot(`${label}-scoreboard-team-totals-first-tied-player-places-tv`);
        await resultPhones(`${label}-scoreboard`, false);
        await continuePhase(leader);
      }
    }
    await until(async () => (await view()).phase === 'over', 'final podium', 30000);
    await check('X-12-rabakz-teams post-condition 452', async () => { assert.equal(await h.host.locator('.rz-results h1').evaluate(el => parseFloat(getComputedStyle(el).fontSize)), 55); });
    await shot(`${label}-final-podium-tv`); await resultPhones(`${label}-final-results`, true);
  }, 420000);

  await h.step('Labelled R-20-style render fixtures: exact 1500 rows and shared first place', async () => {
    // These are rendering fixtures, not live scoring evidence. Live costs/totals are checked above.
    // Transform only the existing dev demo, never the production session or game rules.
    await h.host.clock.resume();
    await h.host.route('**/host/demo.tsx', async route => {
      if (matchStarted) matchNavigations.push({ url: route.request().url(), reason: `Demo fetched mid-match; ${navigationReason}` });
      const response = await route.fetch(), source = await response.text();
      const seam = 'let state = scenario(from ?? stateName, count);';
      assert.ok(source.includes(seam), 'R-20 demo fixture seam changed');
      await route.fulfill({ response, body: source.replace(seam, `${seam}
        const fixtureTeams = Number(query.get('x12Teams'));
        if (fixtureTeams === 3 || fixtureTeams === 4) {
          const fixtureSplit = fixtureTeams === 3 ? [3, 1, 1] : [5, 1, 1, 1];
          const fixtureIds = fixtureSplit.flatMap((size, team) => Array.from({ length: size }, () => team));
          const members = state.players.map((p, i) => ({ ...p, score: 1500, gained: i === 0 ? 150 : 0,
            info: { ...p.info, team: fixtureIds[i] } }));
          state = { ...state, teams: true, players: members,
            teamScores: Array.from({ length: fixtureTeams }, () => 1500),
            teamChanges: Array.from({ length: fixtureTeams }, (_, i) => i === 0 ? 150 : 0),
            winners: state.winners.map(w => ({ ...w, info: members.find(p => p.info.id === w.info.id)?.info ?? w.info })) };
        }
        Reflect.set(window, 'uatRabakzPublic', () => rabakz.publicView(state));`) });
    });
    const demo = `/@fs${new URL('../../games/rabakz/dev/index.html', import.meta.url).pathname}`;
    for (const teams of [3, 4]) for (const phase of ['reveal-one-winner', 'scoreboard', 'podium']) {
      assertMatchDocument(); matchStarted = false;
      await h.host.goto(`${h.origin}${demo}?state=${phase}&players=${teams === 3 ? '5' : '8'}&at=2500&reduced=1&x12Teams=${String(teams)}`);
      const readiness = { ready: false };
      await check(`fixture ${String(teams)} teams ${phase} ready`, async () => {
        await h.host.waitForFunction(() => document.documentElement.dataset.rzReady === '1');
        readiness.ready = true;
      });
      if (!readiness.ready) continue; // This fixture is unusable; later fixtures and FFA remain independent.
      await h.host.evaluate(() => document.fonts.ready);
      await fits(h.host, '.rz-frame, .rz-team-player, .rz-team-panel, .rz-rank, [data-final-member]');
      if (phase === 'reveal-one-winner') {
        const row = h.host.locator('.rz-team-player').first();
        await check('X-12-rabakz-teams post-condition 486', async () => { assert.equal(await row.locator('.rz-team-status-mark').innerText(), '✓'); });
        const player = (await readRabakz(h.host)).players[0]; assert.ok(player);
        await check('X-12-rabakz-teams post-condition 488', async () => { assert.equal(await row.locator('.rz-team-score').innerText(), String(player.score)); });
        await check('X-12-rabakz-teams post-condition 504', async () => { assert.ok(!await row.locator('[aria-hidden="true"]').last().innerText().then(text => text.includes(`+${String(player.gained)}`))); });
      } else if (phase === 'scoreboard') {
        await check('X-12-rabakz-teams post-condition 491', async () => { assert.equal(await h.host.locator('.rz-team-panel').count(), teams); });
        await check('X-12-rabakz-teams post-condition 507', async () => { assert.ok((await h.host.locator('.rz-place').allTextContents()).every(t => t.startsWith('=1'))); });
      } else await check('X-12-rabakz-teams post-condition 493', async () => { assert.match(await h.host.locator('.rz-step-place').innerText(), /=1/); });
      await shot(`fixture-${String(teams)}-teams-${phase}-1500-tied-first-tv`);
    }
    await h.host.unroute('**/host/demo.tsx');
  }, 120000);

  await h.step('D-371: four-player FFA remains FFA after four real running joins', async () => {
    const leader = await setup(4, 20);
    await check('D-371 starts a fresh four-player FFA question', async () => {
      const start = await view();
      assert.equal(start.phase, 'question'); assert.equal(start.round, 1);
      assert.equal(start.players.length, 4); assert.deepEqual(start.teamScores, []);
      assert.ok(start.players.every(p => !p.waiting && p.team === undefined));
    });
    for (let i = 4; i < 8; i++) await join(i, true);
    await check('D-371 eight exact running participants admitted', async () => {
      const current = await view();
      assert.equal(current.phase, 'question'); assert.equal(current.round, 1);
      assert.deepEqual(current.players.map(p => p.name), Array.from({ length: 8 }, (_, i) => `X12Guest${String(i + 1)}`));
      assert.ok(current.players.slice(0, 4).every(p => !p.waiting));
      assert.equal(current.players.slice(4).length, 4);
      assert.ok(current.players.slice(4).every(p => p.waiting && p.score === 0));
    });
    for (let i = 4; i < 8; i++) await check(`D-371 joiner ${String(i + 1)} waits for next question`, async () => {
      const phone = need(phones[i]);
      await until(() => phone.getByText('You join at the next question', { exact: true }).isVisible(), 'joiner waiting notice');
      assert.equal(await phone.locator('[data-part="answer"] button').count(), 0);
    });
    await check('X-12-rabakz-teams post-condition 503', async () => { assert.deepEqual((await view()).teamScores, []); });
    await check('X-12-rabakz-teams post-condition 519', async () => { assert.ok((await view()).players.every(p => p.team === undefined)); });
    await check('X-12-rabakz-teams post-condition 505', async () => { assert.equal(await h.host.locator('.rz-team-chip').count(), 0); });
    await shot('ffa-started-with-4-now-8-tv'); await shot('ffa-eighth-joiner-waiting-phone', need(phones[7]));
    await leader.getByRole('button', { name: 'Skip', exact: true }).click();
    await until(async () => (await view()).phase === 'reveal', 'FFA reveal'); await continuePhase(leader);
    await until(async () => (await view()).phase === 'question' && (await view()).round === 2, 'FFA newcomers eligible');
    await check('X-12-rabakz-teams post-condition 525', async () => { assert.ok((await view()).players.every(p => !p.waiting && p.team === undefined)); });
    await check('X-12-rabakz-teams post-condition 511', async () => { assert.equal(await need(phones[7]).locator('[data-part="answer"] button').count(), 4); });
    await shot('ffa-8-next-question-tv'); await shot('ffa-eighth-joiner-answering-phone', need(phones[7]));
  }, 180000);
  assertMatchDocument();
  if (appFaults.length) throw new AggregateError(appFaults, `X-12 app faults; remaining checks completed:\n${appFaults.map((fault, index) => `${String(index + 1)}. ${fault.message}`).join('\n')}`);
}
