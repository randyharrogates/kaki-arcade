import { observePhoneWire, phoneWire, assertControllerMessages } from './X-23-wire.mjs';
import { phaseWait } from '../../tools/uat/phase-budget';
import { teamIdentity } from '../../games/rabakz/src/teams';
import { loadAnswerMap } from '../../tools/uat/rabakz-oracle';
import { resizeViewport } from '../../tools/uat/viewport';
import { tvAction } from '../../tools/uat/tv-select';
// RZ-001–016, RZ-020, RZ-026, RZ-030–034, PLAT-025/033.
import assert from 'node:assert/strict';
import { access, writeFile } from 'node:fs/promises';
import { countUpDuration, STAGGER_MS } from '../../packages/ui/src/index';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function fullMatch(h) {
  assert.ok([1, 8].includes(h.maxPhones), 'Use --phones 1 or --phones 8');
  const requestedTeams = process.env.R08_TEAMS === '1';
  assert.ok(!requestedTeams || h.maxPhones === 8, 'R08_TEAMS=1 requires --phones 8');
  // RZ-012 requires teams for the seven-to-eight-player match, regardless of the flag.
  const teams = h.maxPhones === 8;
  /** @typedef {{at: number, seq: number, actorSeat: number, leaderSeat: number | null, accepted: boolean, reason: 'started' | 'not-leader' | 'too-few-players' | 'settings-blocked' | 'player-count' | 'invalid-teams', teamCount: number, players: import('../../apps/web/src/team-setup').TeamSetupView['players']}} TeamReceipt */
  await h.host.addInitScript((multiplayer) => {
    /** @type {TeamReceipt[]} */ const receipts = [];
    Reflect.set(window, 'r08TeamReceipts', receipts);
    /** @type {unknown[]} */ const pressReceipts = [];
    Reflect.set(window, 'r08PressReceipts', pressReceipts);
    Reflect.set(window, 'r08AnswerTimes', []);
    if (multiplayer) Reflect.set(globalThis, '__kakiSoak', (/** @type {{kind:string,inputs:{actions:{control:string,player:string,value?:string|number,receivedAt?:number}[]}}} */ event) => {
      if (event.kind !== 'step') return;
      /** @type {unknown} */ const rawTimes = Reflect.get(window, 'r08AnswerTimes');
      const times = /** @type {{player:string, at:number, value:unknown}[]} */ (rawTimes);
      for (const action of event.inputs.actions) if (action.control === 'answer' && action.receivedAt !== undefined) times.push({ player: action.player, at: action.receivedAt, value: action.value });
    });
    /** @type {unknown} */ const capturedPrevious = Reflect.get(globalThis, '__kakiSoakPressReceipt');
    const previous = /** @type {((receipt: unknown) => void) | undefined} */ (capturedPrevious);
    Reflect.set(globalThis, '__kakiSoakPressReceipt', (/** @type {unknown} */ receipt) => {
      pressReceipts.push(receipt);
      if (pressReceipts.length > 200) pressReceipts.shift();
      previous?.(receipt);
    });
    Reflect.set(globalThis, '__kakiTeamStartReceipt', (/** @type {TeamReceipt} */ receipt) => { receipts.push(receipt); });
  }, h.maxPhones === 8);
  const receipts = () => h.host.evaluate(() => {
    /** @type {unknown} */ const captured = Reflect.get(window, 'r08TeamReceipts');
    return /** @type {TeamReceipt[]} */ (captured);
  });
  try { await access(new URL('../../content/rabakz/generated/', import.meta.url)); }
  catch { throw new Error('Missing content/rabakz/generated/. Before starting dev, run pnpm --filter @kaki/content-rabakz build; R-08 does not build content.'); }
  // Reuse C-17's read-only public-view observation seam. Never inspect simulation secrets.
  await h.host.route('**/src/session-adapter.ts', async route => {
    const response = await route.fetch(), source = await response.text();
    assert.ok(source.includes('runner = next;'), 'C-17 observation seam changed');
    await route.fulfill({ response, body: source.replace('runner = next;', `runner = next;
      Reflect.set(window, 'r08Public', () => runner === next && next.state ? loaded.game.publicView(next.state) : null);`) });
  });
  /** @typedef {ReturnType<typeof import('../../games/rabakz/src/rules/views').publicView>} Public */
  const view = () => h.host.evaluate(() => {
    /** @type {unknown} */
    const candidate = Reflect.get(window, 'r08Public');
    const read = /** @type {() => Public} */ (candidate);
    return read();
  });
  /** @type {import('playwright').Page[]} */
  const phones = [];
  const names = Array.from({ length: h.maxPhones }, (_, i) => `R08Guest${String(i + 1)}`);
  /** @param {import('playwright').Page} page */
  async function observe(page) {
    await page.addInitScript(observePhoneWire);
    // Passive browser transport capture, installed before pairing and again on reload.
    // Retain only received private views; no bank or host state goes to a phone.
    await page.addInitScript(() => {
      Reflect.set(window, 'r08Private', []);
      Reflect.set(window, 'r08ViewRevision', null);
      const Original = RTCPeerConnection;
      window.RTCPeerConnection = class extends Original {
        /** @param {RTCConfiguration} [configuration] */
        constructor(configuration) {
          super(configuration);
          this.addEventListener('datachannel', event => {
            if (event.channel.label === 'kaki-control') {
              Reflect.set(window, 'r08Control', event.channel);
              Reflect.set(window, 'r08Sent', []);
              const send = event.channel.send.bind(event.channel);
              event.channel.send = data => {
                if (typeof data === 'string') {
                  /** @type {unknown} */ const captured = Reflect.get(window, 'r08Sent');
                  const sent = /** @type {string[]} */ (captured);
                  sent.push(data);
                }
                if (typeof data === 'string') send(data);
                else if (data instanceof Blob) send(data);
                else if (data instanceof ArrayBuffer) send(data);
                else send(data);
              };
            }
            event.channel.addEventListener('message', message => {
              if (typeof message.data !== 'string') return;
              try {
                /** @type {unknown} */
                const raw = JSON.parse(message.data);
                const value = /** @type {{t?:string;rev?:number;view?:unknown}} */ (raw);
                if (value.t === 'view') {
                  Reflect.set(window, 'r08ViewRevision', value.rev);
                  /** @type {unknown} */
                  const captured = Reflect.get(window, 'r08Private');
                  const received = /** @type {unknown[]} */ (captured);
                  received.push(value.view);
                }
              } catch { /* Non-JSON data is outside the private-view protocol. */ }
            });
          });
        }
      };
    });
  }
  await h.createRoom();
  // Intentionally open only seven phones initially: the eighth is first opened
  // at question two as R08Newcomer to test next-question admission (RZ-014, D-234).
  // It is neither watching nor waiting in setup; --phones 8 is the final capacity.
  for (const name of names.slice(0, h.maxPhones === 8 ? 7 : h.maxPhones)) {
    const phone = await h.newPhone(); await observe(phone); phones.push(phone);
    await h.openJoin(phone, name); await phone.getByRole('button', { name: 'Join', exact: true }).click();
    await h.waitSeated(phone, name);
  }
  /** @template T @param {T | undefined} value @param {string} what @returns {T} */
  const required = (value, what) => { if (value === undefined) throw new Error(`Missing ${what}`); return value; };
  const leader = required(phones[0], 'leader phone');
  /** @param {string} name */
  const click = async name => tvAction(h, leader, name);
  /** @param {() => Promise<boolean>} ready @param {string} label */
  async function until(ready, label) {
    await phaseWait(h, ready, label, 500);
  }
  /** @param {string} name @param {import('playwright').Page} [page] */
  async function shot(name, page = h.host) {
    await h.shot(name, page);
  }
  /** @param {string} label @param {boolean} [host] */
  async function shots(label, host = true) {
    await h.host.clock.runFor(800);
    if (host) await shot(`${label}-tv`, h.host);
    for (const [i, phone] of phones.entries()) await shot(`${label}-phone${String(i + 1)}`, phone);
  }
  async function assertIncomingTitle(podium = false) {
    assert.ok(await h.host.evaluate(podium => {
      // Hit-testing skips inert subtrees, so lift `inert` from the outgoing layers while probing: wherever an
      // incoming title or podium content is drawn, the topmost element there must not belong to an outgoing layer.
      const blocks = [...document.querySelectorAll('.rz-block')];
      const previous = blocks.map(block => block.getAttribute('style'));
      const olds = [...document.querySelectorAll('[inert]')];
      try {
        for (const block of blocks) if (block instanceof HTMLElement) block.style.pointerEvents = 'auto';
        olds.forEach(o => { o.removeAttribute('inert'); o.setAttribute('data-outgoing', ''); });
        const titles = [...document.querySelectorAll('h1')].filter(h => !h.closest('[data-outgoing]')).map(h => h.getBoundingClientRect());
        const titleOnTop = titles.length > 0 && titles.every(r => [0.1, 0.5, 0.9].every(f => {
          const hit = document.elementFromPoint(r.x + r.width * f, r.y + r.height / 2);
          return !!hit && hit.closest('[data-outgoing]') === null;
        }));
        const targets = [...document.querySelectorAll('.rz-step, .rz-podium-name')].filter(element => !element.closest('[data-outgoing]'));
        return titleOnTop && (!podium || targets.length > 0 && targets.every(element => {
          const r = element.getBoundingClientRect();
          const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return r.width > 0 && r.height > 0 && !!hit && hit.closest('[data-outgoing]') === null;
        }));
      } finally {
        olds.forEach(o => { o.setAttribute('inert', ''); o.removeAttribute('data-outgoing'); });
        blocks.forEach((block, i) => { const style = previous[i]; if (style === null || style === undefined) block.removeAttribute('style'); else block.setAttribute('style', style); });
      }
    }, podium), 'Incoming title and, on the podium, every step and name paint above the outgoing screen');
  }
  /** @param {string} label */
  async function strip(label) {
    if (label === 'podium') {
      const starts = await h.host.evaluate(async () => {
        const animations = document.getAnimations();
        await Promise.all(animations.map(animation => animation.ready));
        const hint = animations.find(animation => animation.effect instanceof KeyframeEffect && animation.effect.target instanceof Element && animation.effect.target.matches('.game-final-layer'));
        const incoming = animations.find(animation => animation.effect instanceof KeyframeEffect && animation.effect.target instanceof Element && animation.effect.target.matches('.rz-block') && !animation.effect.target.closest('[inert]'));
        return { hint: hint?.startTime, incoming: incoming?.startTime };
      });
      assert.equal(typeof starts.hint, 'number', 'Hint entrance has a start time');
      assert.equal(typeof starts.incoming, 'number', 'Incoming podium has a start time');
      assert.ok(Math.abs(Number(starts.hint) - Number(starts.incoming)) <= 17, 'Hint and podium start within one frame');
    }
    if (label === 'podium') await h.host.evaluate(() => {
      for (const animation of document.getAnimations()) if (animation.effect instanceof KeyframeEffect && animation.effect.target instanceof Element && animation.effect.target.matches('.rz-block, .game-final-layer')) animation.pause();
    });
    await h.frameStrip(label, h.host, { frames: 6, everyMs: 80, checkFrame: async index => {
      if (label === 'podium') {
        await h.host.evaluate(index => {
          for (const animation of document.getAnimations()) if (animation.effect instanceof KeyframeEffect && animation.effect.target instanceof Element && animation.effect.target.matches('.rz-block, .game-final-layer')) animation.currentTime = Number(animation.effect.getTiming().duration) * index / 5;
        }, index);
        if (index === 5) await assertIncomingTitle(true);
      } else await h.host.clock.runFor(80);
    } });
    if (label === 'podium') await h.host.evaluate(() => { for (const animation of document.getAnimations()) if (animation.playState === 'paused') animation.play(); });
  }
  /** @param {Public} current */
  async function secrecy(current) {
    assert.equal(current.correct, null, 'TV public view hides the correct index');
    assert.deepEqual(current.winners, []);
    assert.ok(current.players.every(p => p.pick === null && p.answers === null), 'TV hides individual choices before reveal');
    assert.equal(await h.host.locator('.rz-frame[data-reveal="true"]').count(), 0);
    for (const [i, phone] of phones.entries()) {
      await h.check(`NET-001: phone ${String(i + 1)} receives controller messages only; no other nickname reaches a phone`, async () => { assertControllerMessages((await phoneWire(phone)).received); });
      const dom = await phone.locator('body').evaluate(el => el.outerHTML);
      const received = await phone.evaluate(() => JSON.stringify(Reflect.get(window, 'r08Private')));
      assert.notEqual(received, '[]', 'Private-view capture must receive real wire messages');
      /** @type {unknown} */
      const parsed = JSON.parse(received);
      const captured = /** @type {(Record<string, unknown> | null)[]} */ (parsed);
      const publicRosters = new Set();
      for (const message of captured) if (message?.kind === 'room-players') {
        assert.ok(Array.isArray(message.players), 'room-players has a player list');
        for (const player of /** @type {unknown[]} */ (message.players)) {
          assert.ok(player !== null && typeof player === 'object' && !Array.isArray(player), 'Roster entry is an object');
          assert.deepEqual(Object.keys(player).sort(), ['connected', 'name', 'seat'], 'Public roster has exactly seat, name and connected');
        }
        publicRosters.add(message);
      }
      for (const [j, name] of names.entries()) if (i !== j) {
        assert.ok(!dom.includes(name), `Other identity ${name} absent from phone DOM`);
        // The shell's rosters name every player (team-setup and C-29's room-players: seat, name, connected;
        // all on the TV too); game views must not.
        const carrier = captured.find(m => m !== null && m.kind !== 'team-setup' && !publicRosters.has(m) && JSON.stringify(m).includes(name));
        assert.ok(!carrier, `Other identity ${name} absent from received private views: ${carrier ? JSON.stringify(carrier).slice(0,600) : ''}`);
      }
      // Public option labels are allowed; attributed choices/players are not.
      // The room message's `players` is a head count; only a list could carry other seats.
      // The shell's team-setup message lists teams before play (public on the TV); only game views can carry answers.
      for (const m of captured.filter(/** @param {Record<string, unknown> | null} m @returns {m is Record<string, unknown>} */ m => m !== null && m.kind !== 'team-setup' && !publicRosters.has(m))) assert.ok(!['players','answers','winners'].some(k => Array.isArray(m[k]) && m[k].length > 0), `No other-player answer collection on private wire: ${JSON.stringify(m).slice(0,600)}`);
    }
  }
  await click('Pick a game');
  for (const id of ['peek-poker', 'rabakz']) {
    await click('Next'); await h.host.locator(`[data-game="${id}"][data-focused="true"]`).waitFor();
  }
  await click('Select'); await h.host.locator('.game-tile[data-expanded="true"] .game-setup-mirror').waitFor();
  if (teams) assert.match(await h.host.locator('.game-setup-mirror').innerText(), /On · Teams are on for 5 or more players · Required/, 'Seven players require teams');
  // Independent oracle from shipped content, on the host only (R-06 pattern).
  const answers = await loadAnswerMap(h.host);
  assert.ok(Object.keys(answers).length >= 10, 'Built bank supplies default match');
  await h.host.clock.install();
  await h.host.clock.pauseAt(await h.host.evaluate(() => Date.now()) + 50);
  try {
    await click('Start');
    if (teams) {
      await h.until(async () => await h.host.locator('.team-screen').isVisible(), { label: 'R-08 team setup mounted', timeoutMs: 15000 });
      assert.equal(await h.host.locator('.team-player').count(), 7, 'Seven initial players; seat eight reserved for question-two newcomer');
      await shot('team-setup-tv'); await shot('team-setup-phone', leader);
      const follower = required(phones[1], 'follower phone');
      const before = await h.host.locator('.team-screen').evaluate(el => el.outerHTML);
      // Negative protocol attempt on the follower's real authenticated connection.
      // Circle is a marker action for followers, so it cannot exercise teams-start.
      await follower.evaluate(() => {
        /** @type {unknown} */ const captured = Reflect.get(window, 'r08Control');
        const channel = /** @type {RTCDataChannel | undefined} */ (captured);
        if (channel?.readyState !== 'open') throw new Error('Missing authenticated follower control channel');
        /** @type {unknown} */ const viewRev = Reflect.get(window, 'r08ViewRevision');
        if (typeof viewRev !== 'number' || !Number.isInteger(viewRev) || viewRev < 0) throw new Error('Missing follower received view revision');
        channel.send(JSON.stringify({ v: 1, t: 'action', rev: 0, viewRev, data: { control: 'teams-start' } }));
      });
      await h.until(async () => (await receipts()).some(r => r.reason === 'not-leader'), { label: 'Follower Start refused', timeoutMs: 15000 });
      const refused = await receipts();
      assert.equal(refused.length, 1);
      const refusal = required(refused[0], 'refused Start');
      assert.equal(refusal.accepted, false);
      assert.equal(refusal.reason, 'not-leader');
      assert.equal(refusal.actorSeat, 2);
      assert.equal(refusal.leaderSeat, 1);
      assert.equal(await h.host.locator('.team-screen').evaluate(el => el.outerHTML), before, 'Follower Start changes nothing on TV');
      assert.equal(await h.host.locator('.rz-question').count(), 0);
    }
    if (teams) await click('Start');
    await h.until(async () => await h.host.locator('.rz-question').isVisible(), { label: 'R-08 first question after acknowledged Start', timeoutMs: 15000 });
  } catch (error) {
    const wire = await Promise.all(phones.map(phone => phone.evaluate(() => ({
      sent: /** @type {unknown} */ (Reflect.get(window, 'r08Sent')), received: /** @type {unknown} */ (Reflect.get(window, 'r08Private')),
    }))));
    const hostReceipts = await h.host.evaluate(() => /** @type {unknown} */ (/** @type {unknown} */ (Reflect.get(window, 'r08PressReceipts'))));
    throw new Error(`R-08 Start failed: ${error instanceof Error ? error.message : String(error)}; all team-Start receipts=${JSON.stringify(await receipts())}; host press/drop receipts=${JSON.stringify(hostReceipts)}; phone wire (seat order)=${JSON.stringify(wire)}`, { cause: error });
  }
  if (teams) {
    const all = await receipts(), accepted = all.filter(r => r.accepted);
    assert.equal(accepted.length, 1, 'Exactly one accepted team Start');
    const started = required(accepted[0], 'accepted Start');
    assert.equal(started.reason, 'started');
    assert.equal(started.actorSeat, 1);
    assert.equal(started.actorSeat, started.leaderSeat);
    assert.equal(all.length, 2, 'One refused and one accepted Start');
    assert.ok(started.seq > required(all[0], 'refused Start').seq);
    await h.host.clock.runFor(500);
    assert.equal((await receipts()).filter(r => r.accepted).length, 1);
  }
  /** @type {string[]} */
  const questionIds = [];
  const expected = new Map(names.map(name => [name, 0]));
  /** @type {number[]} */
  let expectedTeams = [];
  /** @type {import('playwright').Page | undefined} */
  let joiner;
  for (let round = 1; round <= 10; round++) await h.step(`Question ${String(round)}: NET-001 no other nickname reaches a phone; privacy, inputs, reveal and scores`, async () => {
    await until(async () => { const v = await view(); return v.round === round && v.phase === 'question'; }, `question ${String(round)}`);
    let current = await view(); assert.equal(current.length, 10);
    const q = current.question; assert.ok(q); assert.ok(!questionIds.includes(q.id), `App fault (RZ-015): duplicate question ID ${q.id}`); questionIds.push(q.id);
    const right = answers[q.id]; assert.ok(right);
    const wrong = q.options.find(option => option !== right); assert.ok(wrong);
    await leader.getByRole('button', { name: right, exact: true }).waitFor();
    await secrecy(current);
    if (round === 1) await shots('question');
    if (teams) {
      assert.ok(current.teamScores.length >= 2 && current.teamScores.length <= 4);
      assert.ok(current.players.every(p => p.team !== undefined && p.team >= 0 && p.team < current.teamScores.length));
      if (round === 1) await h.step('PLAT-025: team identity on phones and TV', async () => {
        /** @param {import('playwright').Locator} badge @param {number} team */
        async function badgeColour(badge, team) {
          const colours = await badge.evaluate((el, token) => {
            const expected = document.createElement('span');
            expected.style.backgroundColor = getComputedStyle(el).getPropertyValue(`--ka-${token}`);
            return [getComputedStyle(el).backgroundColor, expected.style.backgroundColor];
          }, teamIdentity(team).token);
          assert.ok(colours[1], 'Team colour token exists');
          assert.equal(colours[0], colours[1], 'Badge uses its team colour');
        }
        for (const [i, phone] of phones.entries()) {
          const player = current.players.find(p => p.name === names[i]); assert.ok(player);
          const badge = phone.locator('.ka-controller-header .ka-controller-badge');
          assert.equal(await badge.innerText(), teamIdentity(required(player.team, 'player team')).name);
          await badgeColour(badge, player.team ?? -1);
        }
        // Only identity chips count; answer option labels may themselves name colours.
        const chips = h.host.locator('.rz-answered-team > header .rz-team-chip');
        assert.deepEqual(await chips.allTextContents(), current.teamScores.map((_, team) => teamIdentity(team).name));
        for (const team of current.teamScores.keys()) await badgeColour(chips.nth(team), team);
      });
    }
    if (round === 2 && h.maxPhones === 8) {
      joiner = await h.newPhone(); await observe(joiner);
      await h.openJoin(joiner, 'R08Newcomer'); await joiner.getByRole('button', { name: 'Join', exact: true }).click();
      {
        await until(async () => (await view()).players.some(p => p.name === 'R08Newcomer'), 'new player admitted');
        await joiner.getByText('You join at the next question', { exact: true }).waitFor();
        const p = (await view()).players.find(p => p.name === 'R08Newcomer'); assert.ok(p); assert.ok(p.waiting); assert.equal(p.score, 0);
        if (teams) {
          assert.ok(p.team !== undefined && p.team < (await view()).teamScores.length);
          const badge = joiner.locator('.ka-controller-badge');
          await badge.waitFor({ state: 'visible' });
          assert.equal(await badge.innerText(), teamIdentity(required(p.team, 'joiner team')).name);
        }
        phones.push(joiner); names[names.length - 1] = 'R08Newcomer'; expected.set('R08Newcomer', 0);
      }
      await shot('joiner-waiting-phone', joiner); await shot('joiner-waiting-tv');
    }
    if (round === 3 && joiner) {
      await joiner.getByRole('button', { name: right, exact: true }).waitFor();
      const p = (await view()).players.find(p => p.name === 'R08Newcomer'); assert.ok(p, 'Newcomer is in the view'); assert.equal(p.waiting, false); assert.equal(p.score, 0);
      await shot('joiner-entered-phone', joiner); await shot('joiner-entered-tv');
    }
    if (round === 4 && h.maxPhones === 8) {
      const phone = leader;
      const seat = await phone.locator('.ka-controller-seat').innerText();
      const before = (await view()).players.find(p => p.name === names[0])?.score;
      await shot('reload-before-phone', phone); await phone.reload();
      await phone.getByRole('button', { name: right, exact: true }).waitFor();
      assert.equal(await phone.locator('.ka-controller-seat').innerText(), seat);
      assert.equal((await view()).players.find(p => p.name === names[0])?.score, before);
      await shot('reload-after-phone', phone);
    }
    // 1–3 leader streak, 4 nobody right, 5 skip, 6 wrong/lock-out then another winner,
    // 7–10 leader wins again, including the doubled final question.
    let winner = 0;
    if (round === 6) {
      await click(wrong); await until(async () => (await view()).phase === 'reveal' || (await view()).players[0]?.lockedOut === true, 'wrong acknowledgement');
      if (h.maxPhones === 8) {
        await leader.getByText('Locked out', { exact: true }).waitFor(); await secrecy(await view()); await shots('lock-out');
        const secondWrong = q.options.find(option => option !== right && option !== wrong); assert.ok(secondWrong);
        const remainingPhones = phones.slice(1, -1);
        const lastPhone = phones.at(-1); assert.ok(lastPhone);
        const lastWrong = q.options.find(option => option !== right && option !== wrong && option !== secondWrong); assert.ok(lastWrong);
        // Queue all other turns on the paused host before one simulation frame.
        const before = await h.host.evaluate(() => {
          /** @type {unknown} */ const raw = Reflect.get(window, 'r08PressReceipts');
          return (/** @type {unknown[]} */ (raw)).length;
        });
        await Promise.all(remainingPhones.map(phone => phone.getByRole('button', { name: secondWrong, exact: true }).click()));
        await h.until(() => h.host.evaluate(({ before, count }) => {
          /** @type {unknown} */ const raw = Reflect.get(window, 'r08PressReceipts');
          const receipts = /** @type {{stage:string}[]} */ (raw);
          return receipts.slice(before).filter(r => r.stage === 'host-forward').length >= count;
        }, { before, count: remainingPhones.length }), { label: 'RZ-006 middle answers reach host-forward', stepMs: 1, timeoutMs: 10000 });
        await phaseWait(h, async () => {
          const applied = await view();
          return applied.phase === 'question' && applied.players.slice(1, 7).every(p => p.lockedOut && p.answered) && applied.wrong.includes(q.options.indexOf(secondWrong));
        }, 'RZ-006 middle wrong answers applied', 16, 10000);
        await h.check('RZ-006 leader remains locked before final turn', async () => {
          assert.equal((await view()).players[0]?.lockedOut, true, 'RZ-006 still locked while the last player has not answered');
          // Disabled answer controls stay mounted. The leader's view does not change
          // until the last player's turn, so this asserts the steady locked state.
          const enabledAnswer = leader.getByRole('button', { name: right, exact: true, disabled: false });
          await h.until(async () => (await view()).players[0]?.lockedOut === true &&
            await leader.getByRole('button', { name: secondWrong, exact: true, disabled: true }).count() === 1, {
            label: 'RZ-006 locked player cannot answer before final turn', stepMs: 16, timeoutMs: 2000,
          });
          assert.equal((await view()).players[0]?.lockedOut, true, 'RZ-006 remains locked after phone delivery');
          assert.equal(await enabledAnswer.count(), 0, 'Locked player cannot answer again');
        });
        await lastPhone.getByRole('button', { name: lastWrong, exact: true }).click();
        await until(async () => (await view()).players.every(p => !p.lockedOut), 'RZ-006 all turns unlock players');
        await h.check('RZ-006 all-turns unlock observed', async () => { assert.ok((await view()).players.every(p => !p.lockedOut)); });
        await leader.getByRole('button', { name: right, exact: true }).waitFor();
        await shots('all-turns-unlocked');
        winner = 1; const other = phones[1]; assert.ok(other); await other.getByRole('button', { name: right, exact: true }).click();
      } else { winner = -1; await shots('lock-out-solo-first-wrong'); }
    } else if (round === 4) { winner = -1; }
    else if (round === 5) { await click('Skip'); winner = -1; }
    else if (round === 1 && h.maxPhones === 8) {
      await h.host.evaluate(() => Reflect.set(window, 'r08AnswerTimes', []));
      const second = phones[2]; assert.ok(second);
      /** @param {number} seat */
      const forwarded = async seat => h.until(() => h.host.evaluate(seat => {
        /** @type {unknown} */ const raw = Reflect.get(window, 'r08PressReceipts');
        const receipts = /** @type {{stage:string,seat:number,message?:{data?:{control?:string}}}[]} */ (raw);
        return receipts.some(r => r.stage === 'host-forward' && r.seat === seat && r.message?.data?.control === 'answer');
      }, seat), { label: `RZ-006 seat ${String(seat)} answer host-forward`, stepMs: 1, timeoutMs: 10000 });
      await leader.getByRole('button', { name: right, exact: true }).click();
      await forwarded(1);
      await h.host.clock.runFor(16);
      await h.until(() => h.host.evaluate(() => {
        /** @type {unknown} */ const raw = Reflect.get(window, 'r08AnswerTimes');
        return (/** @type {{player:string}[]} */ (raw)).some(t => t.player === 'seat-1');
      }), { label: 'RZ-006 first correct answer applied', stepMs: 1, timeoutMs: 10000 });
      await h.host.clock.runFor(130);
      await h.check('D-468 question remains open between correct answers', async () => { assert.equal((await view()).phase, 'question'); });
      await second.getByRole('button', { name: right, exact: true }).click();
      await forwarded(3);
      await h.host.clock.runFor(16);
    } else await click(right);
    await until(async () => (await view()).phase === 'reveal', 'reveal');
    current = await view();
    if (round === 1 && h.maxPhones === 8) await h.check('RZ-006 / D-468 host-time tie awards both correct answers', async () => {
      const times = await h.host.evaluate(() => {
        /** @type {unknown} */ const raw = Reflect.get(window, 'r08AnswerTimes');
        return /** @type {{player:string,at:number,value:unknown}[]} */ (raw);
      });
      const first = times.find(t => t.player === 'seat-1'); const second = times.find(t => t.player === 'seat-3');
      assert.ok(first && second, `Missing applied host timestamps: ${JSON.stringify(times)}`);
      const gap = Math.abs(first.at - second.at);
      await writeFile(`${h.evidence}/rz006-host-times.json`, JSON.stringify({ times, gapMs: gap, players: current.players }, null, 2));
      assert.ok(gap > 0 && gap <= 250, `Host receive gap ${String(gap)} ms exceeds tie window`);
      const tied = current.players.filter(p => p.name === names[0] || p.name === names[2]);
      assert.equal(tied.length, 2); assert.ok(tied.every(p => p.gained > 0), 'App fault RZ-006: both tied answers must score');
      assert.equal(tied[0]?.gained, tied[1]?.gained);

    });
    // D-349: awards include falling worth, wrong/skip costs, streak and final doubling.
    // Accumulate public deltas rather than assuming every correct answer earns full worth.
    for (const p of current.players) {
      expected.set(p.name, (expected.get(p.name) ?? 0) + p.gained);
    }
    if (winner >= 0) {
      const winning = current.players.find(p => p.name === names[winner]); assert.ok(winning);
      assert.ok(winning.gained > 0, 'Correct player earns points');
    } else assert.ok(current.players.every(p => p.gained <= 0), 'No correct answer earns no positive award');
    assert.equal(current.correct, q.options.indexOf(right));
    for (const p of current.players) assert.equal(p.score, expected.get(p.name) ?? 0, `Score for ${p.name}, question ${String(round)}`);
    if (teams) {
      // RZ-007: each wrong press costs the team 50, independently floored.
      // RZ-012: tied team-mates earn only the largest award once (rule details).
      if (round === 1) expectedTeams = current.teamScores.map(() => 0);
      expectedTeams = expectedTeams.map((total, team) => {
        const members = current.players.filter(p => p.team === team);
        const wrongCount = members.reduce((sum, p) => sum + (p.answers ?? []).filter(pick => pick !== current.correct).length, 0);
        const award = Math.max(0, ...members.filter(p => current.winners.some(w => w.id === p.id))
          .map(p => {
            // The driven leader wins 1–3 and 7–10; every other winner wins once.
            const streak = p.name === names[0] ? (round <= 3 ? round : round - 6) : 1;
            return (current.worth + (streak >= 3 ? 50 : 0)) * (round === 10 ? 2 : 1);
          }));
        return Math.max(0, total - 50 * wrongCount) + award;
      });
      assert.deepEqual(current.teamScores, expectedTeams, `RZ-007 RZ-012 team totals, question ${String(round)}`);
    }
    if (round === 10 && h.maxPhones === 8) {
      assert.equal(await h.host.locator('.rz-block:not([inert]) .rz-double-chip').innerText(), 'Double points');
      await shot('final-question-reveal-double-points-tv');
    }
    if (round === 1) { await strip('reveal'); await shots('reveal'); if (h.maxPhones === 8) { await shot('host-time-tied-correct-answers-tv'); for (const [index, phone] of phones.entries()) await shot(`host-time-tied-correct-answers-phone-${String(index + 1)}`, phone); } }
    if (round === 5) {
      await until(async () => (await view()).phase === 'scoreboard', 'five-question scoreboard');
      if (teams) assert.equal(await h.host.locator('.rz-team-panel').count(), (await view()).teamScores.length);
      await shots('scoreboard-5'); await click('Continue');
    }
    if (round === 9) {
      // Approach the boundary in one simulation step so entrance frames are retained.
      await phaseWait(h, async () => (await view()).phase === 'final', 'final round appears', 16);
      await h.step('RZ-009 final-round card and double-points header', async () => {
        const card = h.host.locator('.rz-final-panel');
        await card.waitFor();
        // Freeze the mounted boundary before phone assertions or screenshot setup.
        const freezeBoundary = () => h.host.evaluate(() => {
          for (const animation of document.getAnimations()) if (animation.effect instanceof KeyframeEffect && animation.effect.target instanceof Element && animation.effect.target.classList.contains('rz-block')) animation.pause();
        });
        await freezeBoundary();
        assert.match(await card.innerText(), /Final round/);
        assert.match(await card.innerText(), /The last question scores double/);
        assert.match(await card.innerText(), /×2/);
        for (const phone of phones) await phone.getByText('Final round · Double points', { exact: true }).waitFor();
        if (teams) for (const [index, phone] of phones.entries()) {
          const player = required((await view()).players.find(p => p.name === names[index]), 'final-round player');
          assert.equal(await phone.locator('.ka-controller-badge').innerText(), teamIdentity(required(player.team, 'player team')).name);
        }
        const panelBox = await card.boundingBox(); assert.ok(panelBox);
        const centre = { x: Math.floor(panelBox.x + panelBox.width / 2), y: Math.floor(panelBox.y + panelBox.height / 2), width: 1, height: 1 };
        /** @param {string} name */
        async function cardStrip(name) {
          await h.frameStrip(name, h.host, { frames: 8, everyMs: 0, checkFrame: async index => {
            await h.host.evaluate(index => {
              for (const animation of document.getAnimations()) if (animation.effect instanceof KeyframeEffect && animation.effect.target instanceof Element && animation.effect.target.classList.contains('rz-block')) {
                animation.currentTime = Number(animation.effect.getTiming().duration) * index / 7;
              }
            }, index);
            // Paired crossfade (DESIGN §4 4A): one screen stays fully drawn under the panel centre in every frame,
            // so the frame background never shows through. The centre colour itself blends, by design.
            // .rz-block has pointer-events: none, which elementsFromPoint skips, so test each block's box.
            const opaque = await h.host.evaluate(point => Math.max(0, ...[...document.querySelectorAll('.rz-block')]
              .filter(block => { const r = block.getBoundingClientRect(); return point.x >= r.left && point.x < r.right && point.y >= r.top && point.y < r.bottom; })
              .map(block => Number(getComputedStyle(block).opacity))), centre);
            if (name === 'final-round-card-in' && index === 7) await assertIncomingTitle();
            assert.ok(opaque >= 0.99, `${name}: no fully drawn screen under the panel centre (max opacity ${String(opaque)})`);
          } });
          await h.host.evaluate(() => { for (const animation of document.getAnimations()) if (animation.playState === 'paused') animation.play(); });
        }
        try {
          await cardStrip('final-round-card-in');
          await resizeViewport(h.host, { width: 1920, height: 1080 });
          await shot('final-round-card-1920-tv');
          await resizeViewport(h.host, { width: 1280, height: 720 });
          await shot('final-round-card-1280-tv');
          await resizeViewport(h.host, { width: 1440, height: 900 });
          await shot('final-round-card-1440-letterbox-tv');
          await shots('final-round-double-points', false);
          await resizeViewport(h.host, { width: 1920, height: 1080 });
          await phaseWait(h, async () => (await view()).phase === 'question', 'next question appears', 16);
          await freezeBoundary();
          await cardStrip('final-round-card-out');
          for (const phone of phones) assert.equal(await phone.getByText('Final round · Double points', { exact: true }).count(), 0);
          assert.equal(await h.host.locator('.rz-double-chip').innerText(), 'Double points');
          for (const [width, height] of [[1920, 1080], [1280, 720]]) {
            assert.ok(width && height); await resizeViewport(h.host, { width, height });
            assert.ok(await h.host.locator('.rz-header').evaluate(header => {
              const box = header.getBoundingClientRect();
              const chip = header.querySelector('.rz-double-chip')?.getBoundingClientRect();
              const category = header.querySelector('.rz-header-detail > .rz-copy')?.getBoundingClientRect();
              const best = header.querySelector('.rz-play-best')?.getBoundingClientRect();
              return !!chip && !!category && chip.left >= box.left && chip.top >= box.top && chip.right <= box.right && chip.bottom <= box.bottom && chip.right <= category.left && (!best || chip.right <= best.left);
            }), 'Double points chip fits the header without overlapping category or solo best');
            await shot(`final-question-double-points-${String(width)}-tv`);
          }
          await resizeViewport(h.host, { width: 1920, height: 1080 });
        } finally { await resizeViewport(h.host, { width: 1920, height: 1080 }); }
      });
    }
    if (teams && joiner) assert.ok((await view()).players.some(p => p.name === 'R08Newcomer' && p.team !== undefined && p.team < current.teamScores.length));
  }, 180000);
  // Advance one simulation step at a time to retain the outgoing reveal for the strip.
  for (let step = 0; (await view()).phase !== 'over' && step < 1000; step++) await h.host.clock.runFor(16);
  assert.equal((await view()).phase, 'over', 'final podium');
  await strip('podium');
  const finalTotals = await view();
  // Score in the Rabakz host uses countUpDuration + index * STAGGER_MS.
  // Allow every player/team row's stagger and two animation frames for the RAF start/end.
  await h.host.clock.runFor(countUpDuration() + (finalTotals.players.length + finalTotals.teamScores.length) * STAGGER_MS + 2 * 16);
  const finalScreen = h.host.locator('.rz-block:not([inert]) .rz-results[data-final="true"]');
  if (h.maxPhones === 1) {
    assert.equal(await finalScreen.locator('.rz-solo-total').innerText(), `${String(required(finalTotals.players[0], 'solo player').score)} pts`);
  } else {
    const expected = teams
      ? [...finalTotals.teamScores.map((score, team) => ({ name: teamIdentity(team).name, score })), ...finalTotals.players]
      : finalTotals.players;
    const actual = await finalScreen.locator('.rz-podium-player, .rz-rank').evaluateAll(rows => rows.map(row => ({
      name: row.querySelector('.rz-rank-name')?.textContent,
      score: Number(row.querySelector('.rz-total')?.textContent.replace(/ pts$/, '')),
    })));
    if (teams) actual.push(...await finalScreen.locator('[data-final-team]').evaluateAll(rows => rows.map(row => ({
      name: row.querySelector('[data-final-team-title]')?.textContent,
      score: Number(row.querySelector('[data-final-team-total]')?.textContent.replace(/ pts$/, '')),
    }))));
    const byName = (/** @type {{name: string}} */ a, /** @type {{name: string}} */ b) => a.name.localeCompare(b.name);
    assert.deepEqual(actual.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? '')), expected.map(({ name, score }) => ({ name, score })).sort(byName), 'TV final totals match the public view');
  }
  await shots('podium');
  if (h.maxPhones === 1) {
    await h.host.locator('.rz-solo').waitFor();
    assert.match(await h.host.locator('.rz-solo').innerText(), /(?:Best|best)/);
  } else if (teams) {
    const final = await view();
    assert.deepEqual(final.teamScores, expectedTeams, 'RZ-007 RZ-012 final team totals follow independent penalties and once-per-team awards');
  }
  await h.host.clock.resume();
}
