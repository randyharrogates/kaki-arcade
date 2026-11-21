import { loadAnswerMap } from '../../tools/uat/rabakz-oracle.js';
// RZ-014, PLAT-008, PLAT-025: D-234 team assignment and next-question participation.
import assert from 'node:assert/strict';
import { tvAction, pickGame } from '../../tools/uat/tv-select.js';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function lateTeam(h) {
  assert.equal(h.maxPhones, 4, 'Use --phones 4');
  await h.host.route('**/src/session-adapter.ts', async route => {
    const response = await route.fetch(), source = await response.text();
    assert.ok(source.includes('runner = next;'));
    await route.fulfill({ response, body: source.replace('runner = next;', `runner = next;
      Reflect.set(window, 'c21NewcomerPicked', () => runner === next && next.state ? next.state.players.some(p => p.info.name === 'Newcomer' && p.pick !== null) : false);
      Reflect.set(window, 'c21Public', () => runner === next && next.state ? loaded.game.publicView(next.state) : null);`) });
  });
  /** @typedef {ReturnType<typeof import('../../games/rabakz/src/rules/views').publicView>} Public */
  const view = () => h.host.evaluate(() => {
    /** @type {unknown} */
    const candidate = Reflect.get(window, 'c21Public');
    const read = /** @type {() => Public} */ (candidate);
    return read();
  });
  await h.createRoom();
  const phones = [];
  for (const name of ['Fern', 'Moss', 'Reed']) {
    const phone = await h.newPhone(); phones.push(phone);
    await h.openJoin(phone, name); await phone.getByRole('button', { name: 'Join', exact: true }).click();
    await h.waitSeated(phone, name);
  }
  const leader = phones[0] ?? (() => { throw new Error('Missing leader'); })();
  /** @param {string} label */
  const click = label => tvAction(h, leader, label);
  // RZ-014 / D-355: game/settings/team choices are on TV, driven by the remote.
  await pickGame(h, leader, 'rabakz');
  await h.until(async () => await h.host.locator('.game-tile[data-expanded="true"] .setup-mirror-row[data-focused="true"]').count() === 1,
    { label: 'TV game settings', timeoutMs: 15000 });
  await click('Teams');
  const answers = await loadAnswerMap(h.host);
  await h.host.clock.install(); await click('Start');
  await h.until(async () => await h.host.locator('.team-screen').isVisible(), { label: 'TV team setup', timeoutMs: 15000 }); await click('Start');
  await h.host.locator('.rz-question').waitFor();
  await h.host.clock.pauseAt(await h.host.evaluate(() => Date.now()) + 50);
  /** @param {() => Promise<boolean>} ready */
  async function until(ready) {
    for (let i = 0; i < 90; i++) {
      if (await ready()) return;
      await h.host.clock.runFor(100); await leader.waitForTimeout(30);
    }
    assert.fail('Timed out waiting for Rabakz');
  }
  /** @param {string} name @param {import('playwright').Page} [page] */
  async function shot(name, page = h.host) {
    await h.shot(name, page);
  }
  const before = await view();
  const red = before.players.filter(p => p.team === 0).length;
  const blue = before.players.filter(p => p.team === 1).length;
  assert.notEqual(red, blue);
  const team = red < blue ? 0 : 1;
  const newcomer = await h.newPhone();
  await h.openJoin(newcomer, 'Newcomer'); await newcomer.getByRole('button', { name: 'Join', exact: true }).click();
  await until(async () => (await view()).players.some(p => p.name === 'Newcomer'));
  const joined = (await view()).players.find(p => p.name === 'Newcomer'); assert.ok(joined);
  assert.equal(joined.team, team); assert.equal(joined.score, 0); assert.equal(joined.waiting, true);
  const badge = newcomer.locator('.ka-controller-badge');
  const assertTeamBadge = async () => {
    await badge.waitFor({ state: 'visible' });
    assert.equal(await badge.innerText(), team === 0 ? 'Red team' : 'Blue team');
  };
  await assertTeamBadge();
  await shot('joined-tv'); await shot('joined-phone', newcomer);
  await click('Skip');
  await until(async () => (await view()).round === 2 && (await view()).phase === 'question');
  const current = await view(); assert.ok(current.question);
  const right = answers[current.question.id]; assert.ok(right);
  await newcomer.getByRole('button', { name: right, exact: true }).click();
  // Rabakz holds a correct answer for a 0.25 s tie window (rules/flow.ts).
  // Step finely until the host applies the pick, before advancing to the reveal.
  let picked = false;
  for (let i = 0; i < 90 && !picked; i++) {
    await h.host.clock.runFor(16); await leader.waitForTimeout(30);
    /** @type {unknown} */
    const applied = await h.host.evaluate(() => {
      /** @type {unknown} */
      const candidate = Reflect.get(window, 'c21NewcomerPicked');
      const read = /** @type {() => boolean} */ (candidate);
      return read();
    });
    picked = applied === true;
  }
  assert.ok(picked, 'Host applied the newcomer pick');
  assert.equal((await view()).phase, 'question');
  await newcomer.getByText('Locked in', { exact: true }).waitFor();
  await assertTeamBadge();
  await shot('next-question-locked-in-phone', newcomer);
  await until(async () => (await view()).phase === 'reveal');
  // Settle the rAF score count-up and row stagger, as for the scoreboard below.
  await h.host.clock.runFor(3000); await leader.waitForTimeout(30);
  assert.equal((await view()).phase, 'reveal');
  const revealed = await view();
  const winner = revealed.players.find(p => p.name === 'Newcomer'); assert.ok(winner);
  const award = winner.gained; assert.ok(award > 0);
  assert.equal(winner.score, award, 'Newcomer first score equals the public award (D-349)');
  const teamTotal = (before.teamScores[team] ?? 0) + award;
  assert.equal(revealed.teamScores[team], teamTotal);
  await assertTeamBadge();
  await shot('next-question-settled-score-reveal-tv'); await shot('next-question-reveal-phone', newcomer);
  for (const round of [3, 4, 5]) {
    await until(async () => { const current = await view(); return current.round === round && current.phase === 'question'; });
    await click('Skip');
  }
  await until(async () => (await view()).phase === 'scoreboard');
  assert.equal((await view()).teamScores[team], teamTotal);
  assert.equal(await h.host.locator('.rz-team-panel').count(), 2);
  // The TV clock is paused: run it past the staggered count-up so the still shows settled totals.
  await h.host.clock.runFor(3000); await leader.waitForTimeout(30);
  assert.equal((await view()).phase, 'scoreboard');
  await assertTeamBadge();
  await shot('team-total-scoreboard-tv'); await shot('team-total-scoreboard-phone', newcomer);
  await h.host.clock.resume();
}
