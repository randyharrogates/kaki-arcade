import { prepareLobbyUtility } from '../../tools/uat/controller';
import { measureHitBox } from '../../tools/uat/hit-box';
import { tvAction } from '../../tools/uat/tv-select';
// PLAT-008, RZ-014, PP-013. Integrator runs with --phones 3 (web 5250, signal 5251, UAT 5252).
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
/** @typedef {{round: number; phase: string; teamScores: number[]; question: {id: string}; players: {id: string; team: number | null; score: number; gained: number; waiting: boolean}[]}} JoinView */
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function lateJoin(h) {
  assert.ok(h.maxPhones >= 3, 'C-17 needs --phones 3');
  // Observe public output only; this seam never reads private state or changes game rules.
  await h.host.route('**/src/session-adapter.ts', async route => {
    const response = await route.fetch(); const source = await response.text();
    assert.ok(source.includes('runner = next;'), 'Session observation seam still matches');
    await route.fulfill({ response, body: source.replace('runner = next;', `runner = next;
      Reflect.set(window, 'c17View', () => runner === next && next.state ? loaded.game.publicView(next.state) : null);`) });
  });
  await h.host.addInitScript(() => {
    if (location.pathname === '/host' && sessionStorage.getItem('c17-hold')) {
      const url = new URL(location.href); url.searchParams.set('fixture', 'console-e2e'); history.replaceState(null, '', url);
    }
  });
  // Observe elapsed simulation time at acceptance, never use app-computed worth as the oracle.
  await h.host.route('**/games/rabakz/src/index.ts', async route => {
    const response = await route.fetch(); const source = await response.text();
    assert.ok(source.includes('const rabakz'), 'Rabakz step observation seam still matches');
    await route.fulfill({ response, body: source + `
      const c17OriginalStep = rabakz.step;
      rabakz.step = (state, inputs, dt) => {
        const next = c17OriginalStep(state, inputs, dt);
        if (state.phase === 'question' && next.players.some((p, i) => p.gained > state.players[i].gained)) {
          Reflect.set(window, 'c17AcceptedTime', { elapsedSteps: state.elapsed + 1, wrong: state.wrong.length });
        }
        return next;
      };` });
  });
  await h.createRoom();
  const leader = await h.newPhone(), second = await h.newPhone(), late = await h.newPhone();
  const phones = [leader, second, late];
  const names = ['Fern', 'Moss', 'Cloud'];
  /** @param {number} index */
  async function join(index) {
    const page = phones[index]; assert.ok(page);
    await h.openJoin(page, names[index] ?? 'Player');
    await page.getByRole('button', { name: 'Join', exact: true }).click();
  }
  /** @param {string} label */
  async function shots(label) {
    await h.shot(`${label}-tv`);
    for (const [i, page] of phones.entries()) await h.shot(`${label}-phone${String(i + 1)}`, page);
  }
  /** @param {string} name */
  const click = async name => {
    if (name === 'Menu') expectHostClockReconnect();
    await tvAction(h, leader, name);
  };
  /** @param {string} id */
  async function start(id, teams = false) {
    if (await leader.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').count()) await click('Pick a game');
    for (let i = 0; i < 3; i++) {
      if (await h.host.locator(`[data-game="${id}"][data-focused="true"]`).count()) break;
      await click('Next');
    }
    await h.host.locator(`[data-game="${id}"][data-focused="true"]`).waitFor();
    await click('Select');
    if (teams) await click('Teams');
    await click('Start');
    if (teams) {
      await h.host.getByRole('main', { name: 'Team setup', exact: true }).waitFor();
      await h.shot('13-team-setup-before-start');
      await click('Start');
    }
    await leader.locator('.ka-controller-shell').waitFor();
  }
  async function quit() {
    await click('Menu');
    // Preserve the live entrance: shot's default settling would hide a transient outline.
    await h.shot('menu-open-live-1', h.host, undefined, false);
    await h.host.waitForTimeout(100);
    await h.shot('menu-open-live-2', h.host, undefined, false);
    await click('Quit to picker');
    await h.host.getByRole('main', { name: 'Game picker', exact: true }).waitFor();
  }
  const view = () => h.host.evaluate(() => {
    /** @type {unknown} */
    const candidate = Reflect.get(window, 'c17View');
    const read = /** @type {() => JoinView} */ (candidate);
    return read();
  });
  // Scope clock artefacts to this signal origin and only the host room endpoint.
  const signalHostUrl = new RegExp('^' + h.signalOrigin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/^http/, '(?:https?|wss?)') + '/rooms/[A-Z0-9]{8}/host$');
  function expectHostClockReconnect() {
    h.expectError(/^Failed to load resource: the server responded with a status of 426 \(Upgrade Required\)$/, 'host', signalHostUrl);
    h.expectError(/^net::ERR_ABORTED$/, 'host', signalHostUrl);
  }
  // Phone data channels survive a dead host signalling socket, so this proves the session, not signalling;
  // signalling recovery is proven by Cloud's fresh join after both winds (the team step).
  async function connected() {
    for (const phone of phones) await phone.getByText('Connected', { exact: true }).waitFor();
  }
  let rabakzAward = 0;
  await h.step('Two players seated; third phone has not joined', async () => {
    await join(0); await h.waitSeated(leader, 'Fern');
    await join(1); await h.waitSeated(second, 'Moss');
    await h.openJoin(late, 'Cloud'); await shots('01-two-seated');
  });
  await h.step('Rabakz running with two players', async () => { await start('rabakz'); await shots('02-rabakz-two'); });
  await h.step('Third phone seated with zero and safe next-question controls', async () => {
    const bankDir = new URL('../../content/rabakz/src/questions/', import.meta.url);
    const questionId = (await view()).question.id;
    let answer;
    for (const file of await readdir(bankDir)) {
      if (!file.endsWith('.json')) continue;
      /** @type {unknown} */
      const data = JSON.parse(await readFile(new URL(file, bankDir), 'utf8'));
      const bank = /** @type {{questions: {id: string; answer: string}[]}} */ (data);
      const question = bank.questions.find(q => q.id === questionId);
      if (question) answer = question.answer;
    }
    assert.ok(typeof answer === 'string', 'Current public question exists in the source bank');
    await click(answer);
    await h.host.locator('[data-reveal="true"]').waitFor();
    rabakzAward = (await view()).players.find(p => p.id === 'seat-1')?.gained ?? 0;
    const accepted = await h.host.evaluate(() => {
      /** @type {unknown} */ const observed = Reflect.get(window, 'c17AcceptedTime');
      return /** @type {{elapsedSteps: number; wrong: number} | undefined} */ (observed);
    });
    assert.ok(accepted && Number.isInteger(accepted.elapsedSteps) && accepted.elapsedSteps >= 0, 'Accepted question time recorded');
    assert.equal(accepted.wrong, 0, 'No options eliminated before first answer');
    // RZ-007/D-349: 10 every 5 seconds AFTER the first 5 seconds.
    // D-351 confirms 70 at 20 s: first deduction at 10 s, not 5 s.
    const elapsedSeconds = accepted.elapsedSteps / 60;
    h.note('RZ-007 elapsed seconds at answer acceptance', elapsedSeconds);
    const independentAward = Math.max(50, 100 - 10 * Math.max(0, Math.floor(elapsedSeconds / 5) - 1));
    assert.equal(rabakzAward, independentAward, `RZ-007 no-elimination award at ${String(elapsedSeconds)} s (first deduction at 10 s)`);
    // A correct answer ends question 1 at once: join only once question 2 is open, so the newcomer waits for question 3.
    await h.host.getByText('Question 2 of 10', { exact: true }).waitFor();
    await join(2); await late.getByText('You join at the next question', { exact: true }).waitFor();
    assert.equal(await late.locator('.ka-controller-seat').innerText(), '3');
    const snapshot = await view();
    assert.equal(snapshot.players.find(p => p.id === 'seat-3')?.score, 0);
    assert.equal(snapshot.players.find(p => p.id === 'seat-3')?.waiting, true);
    await shots('03-rabakz-waiting');
  });
  await h.step('Rabakz next question enables third phone at zero', async () => {
    // Winding the page clock ahead of the signal server can trip the host socket's keepalive in fake time;
    // the host then reconnects, and its upgrade-status probe (browser.ts upgradeStatus) is a plain GET that gets 426.
    expectHostClockReconnect();
    await h.host.clock.install();
    try {
      const joinedAt = (await view()).round;
      for (let i = 0; i < 60 && (await view()).round === joinedAt; i++) await h.host.clock.runFor(1000);
    } finally { await h.host.clock.resume(); }
    await connected();
    await h.host.waitForFunction(() => {
      /** @type {unknown} */
    const candidate = Reflect.get(window, 'c17View');
    const read = /** @type {() => JoinView} */ (candidate);
      return read().players.some(p => p.id === 'seat-3' && !p.waiting);
    });
    await late.locator('.ka-layout-options').first().waitFor();
    const scores = (await view()).players;
    const winner = scores.find(p => p.id === 'seat-1'); assert.ok(winner);
    // D-349: preserve the first award across the next-question admission.
    assert.ok(rabakzAward > 0);
    assert.equal(winner.score, rabakzAward);
    assert.equal(scores.find(p => p.id === 'seat-3')?.score, 0);
    await shots('04-rabakz-entered');
    await quit(); await shots('05-rabakz-picker');
    await prepareLobbyUtility(late); await late.getByRole('button', { name: 'Leave', exact: true }).click();
  });
  await h.step('Ali Bomb running with two players', async () => { await start('peek-poker'); await shots('06-poker-two'); });
  await h.step('Third phone seated with no private cards and next-round message', async () => {
    await join(2); await late.getByText('You join at the next round', { exact: true }).waitFor();
    assert.equal(await late.locator('.ka-controller-seat').innerText(), '3');
    assert.equal(await late.locator('.ka-layout-grid, .ka-private-panel').count(), 0);
    const snapshot = await view();
    assert.equal(snapshot.players.find(p => p.id === 'seat-3')?.score, 0);
    assert.equal(snapshot.players.find(p => p.id === 'seat-3')?.waiting, true);
    await shots('07-poker-waiting');
  });
  await h.step('Ali Bomb next round enables the third player at zero', async () => {
    // Advance browser time through the normal simulation, without changing its state.
    // Winding the page clock ahead of the signal server can trip the host socket's keepalive in fake time;
    // the host then reconnects, and its upgrade-status probe (browser.ts upgradeStatus) is a plain GET that gets 426.
    expectHostClockReconnect();
    await h.host.clock.install();
    try {
      let capturedScores = false;
      for (let i = 0; i < 120 && (await view()).round === 1; i++) {
        await h.host.clock.runFor(1000);
        const current = await view();
        if (!capturedScores && current.round === 1 && current.phase === 'scoreboard') {
          // Normal timeout fills missing picks and awards the hand's points (at least 1).
          assert.ok((current.players.find(p => p.id === 'seat-1')?.score ?? 0) > 0);
          assert.equal(current.players.find(p => p.id === 'seat-3')?.score, 0);
          await shots('08-poker-round-one-scores');
          capturedScores = true;
        }
      }
      assert.ok(capturedScores, 'Round 1 earned scores captured before the next deal');
    } finally { await h.host.clock.resume(); }
    await connected();
    const snapshot = await view(); assert.equal(snapshot.round, 2);
    assert.ok((snapshot.players.find(p => p.id === 'seat-1')?.score ?? 0) > 0);
    assert.equal(snapshot.players.find(p => p.id === 'seat-3')?.waiting, false);
    assert.equal(snapshot.players.find(p => p.id === 'seat-3')?.score, 0);
    await late.getByText('You join at the next round', { exact: true }).waitFor({ state: 'hidden' });
    await shots('08-poker-entered'); await quit(); await shots('09-poker-picker');
  });
  await h.step('Rabakz teams assign Cloud by D-234 and admit at the next question with zero', async () => {
    await prepareLobbyUtility(late); await late.getByRole('button', { name: 'Leave', exact: true }).click();
    await start('rabakz', true);
    const before = await view();
    assert.equal(before.players.length, 2);
    assert.ok(before.players.every(p => p.team === 0 || p.team === 1), 'TV public view has every player assigned to a team');
    // D-234 / D-285: smaller team, then fewer team points, then Red.
    const redSize = before.players.filter(p => p.team === 0).length;
    const blueSize = before.players.filter(p => p.team === 1).length;
    const [redPoints, bluePoints] = before.teamScores;
    assert.ok(redPoints !== undefined && bluePoints !== undefined);
    const expected = redSize !== blueSize ? (redSize < blueSize ? 0 : 1)
      : redPoints <= bluePoints ? 0 : 1;
    await join(2);
    await late.getByText('You join at the next question', { exact: true }).waitFor();
    assert.equal(await late.locator('.ka-controller-badge').innerText(), expected === 0 ? 'Red team' : 'Blue team');
    const joined = await view();
    const newcomer = joined.players.find(p => p.id === 'seat-3');
    assert.ok(newcomer);
    assert.equal(newcomer.team, expected);
    assert.equal(newcomer.waiting, true);
    assert.equal(newcomer.score, 0);
    await shots('13-team-assigned-waiting');
    expectHostClockReconnect();
    await h.host.clock.install();
    try {
      for (let i = 0; i < 60 && (await view()).round === joined.round; i++) await h.host.clock.runFor(1000);
    } finally { await h.host.clock.resume(); }
    await connected();
    await late.locator('.ka-layout-options').first().waitFor();
    const entered = await view();
    assert.equal(entered.round, joined.round + 1);
    assert.equal(entered.phase, 'question');
    const playing = entered.players.find(p => p.id === 'seat-3');
    assert.ok(playing);
    assert.equal(playing.team, expected);
    assert.equal(playing.waiting, false);
    assert.equal(playing.score, 0);
    await shots('14-team-next-question-zero');
    await quit();
  });
  // All v1 games allow joining. Use the existing explicitly enabled development fixture
  // for the denied path, in a fresh room, reusing the same three isolated phone contexts.
  await h.host.goto(`${h.origin}/play`);
  await h.host.evaluate(() => { sessionStorage.clear(); sessionStorage.setItem('c17-hold', 'true'); });
  await h.createRoom();
  await h.step('Game with midGameJoin false holds the third phone', async () => {
    await join(0); await h.waitSeated(leader, 'Fern');
    await join(1); await h.waitSeated(second, 'Moss');
    await h.openJoin(late, 'Cloud'); await start('console-e2e');
    await h.host.getByRole('main', { name: 'Console test game', exact: true }).waitFor();
    await h.until(async () => Number(await h.host.locator('[data-console-step]').innerText()) > 0 &&
      await h.host.locator('.picker-screen:visible').count() === 0 &&
      await h.host.getByText('Starting…', { exact: true }).count() === 0,
    { label: 'Denied-join fixture running on TV before third phone joins', timeoutMs: 15000 });
    await shots('10-denied-two');
    await join(2); await late.getByRole('heading', { name: 'Waiting for the lobby', exact: true }).waitFor();
    assert.ok((await h.phoneText(late)).includes('You can join when the current game ends.'));
    const leaveBox = await measureHitBox(late.getByRole('button', { name: 'Leave', exact: true }).last());
    const leave = { right: leaveBox.right, width: await late.evaluate(() => innerWidth) };
    assert.ok(leave.right <= leave.width, `Leave stays on screen (${String(leave.right)} of ${String(leave.width)} px)`);
    await shots('11-held');
  });
  await h.step('Returning to picker admits the held phone automatically', async () => {
    await quit(); await late.locator('.phone-badge, .ka-controller-seat').waitFor();
    // Quit returns to the picker, which has no seat list: the TV counts the admitted phone instead.
    await h.host.getByText('3 of 8 players', { exact: true }).waitFor();
    assert.equal(await late.locator('.phone-badge, .ka-controller-seat').innerText(), '3');
    await late.getByRole('heading', { name: 'Waiting for the lobby', exact: true }).waitFor({ state: 'hidden' });
    await shots('12-held-admitted');
  });
}
