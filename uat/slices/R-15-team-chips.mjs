import { phaseWait } from '../../tools/uat/phase-budget';
import { loadAnswerMap } from '../../tools/uat/rabakz-oracle';
import { resizeViewport } from '../../tools/uat/viewport';
import { tvAction, moveMarker } from '../../tools/uat/tv-select';
// D-355: public selections use the leader phone remote on the TV.
// PLAT-025, RZ-012; D-216, D-349/D-353. Run --phones 8.
// One invocation covers 3:1, 2:2 (long names), then four pairs in fresh rooms.
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

// Read the application tuple without importing the phone's browser dependencies.
const source = await readFile(new URL('../../apps/web/src/phone.ts', import.meta.url), 'utf8');
const nameTaken = /'name-taken': \['([^']+)', '([^']+)'\]/.exec(source);
assert.ok(nameTaken, 'phoneCopy name-taken tuple must exist');
const nameTakenNotice = nameTaken.slice(1).join(' · ');

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function teamChips(h) {
  assert.equal(h.maxPhones, 8, 'Use --phones 8');
  for (const split of [3, 2, 4]) await runSplit(h, split);
}

/** @param {import('../../tools/uat/harness.ts').Harness} h @param {number} split */
async function runSplit(h, split) {
  // D-349/D-353: four is the largest player count offering two teams.
  const playerCount = split === 4 ? 8 : 4;
  const teamCount = playerCount === 8 ? 4 : 2;
  const labels = ['Red team', 'Blue team', 'Gold team', 'Green team'].slice(0, teamCount);
  try { await access(new URL('../../content/rabakz/generated/', import.meta.url)); }
  catch { throw new Error('Missing content/rabakz/generated/. Before starting dev, run pnpm --filter @kaki/content-rabakz build; R-15 does not build content.'); }
  // Reuse C-17's read-only public-view observation seam. Never inspect simulation secrets.
  await h.host.unroute('**/src/session-adapter.ts');
  await h.host.route('**/src/session-adapter.ts', async route => {
    const response = await route.fetch(), source = await response.text();
    assert.ok(source.includes('runner = next;'), 'C-17 observation seam changed');
    await route.fulfill({ response, body: source.replace('runner = next;', `runner = next;
      Reflect.set(window, 'r15Public', () => runner === next && next.state ? loaded.game.publicView(next.state) : null);`) });
  });
  /** @typedef {ReturnType<typeof import('../../games/rabakz/src/rules/views').publicView>} Public */
  const view = () => h.host.evaluate(() => {
    /** @type {unknown} */
    const candidate = Reflect.get(window, 'r15Public');
    const read = /** @type {() => Public} */ (candidate);
    return read();
  });
  /** @type {import('playwright').Page[]} */
  const phones = [];
  const names = Array.from({ length: playerCount }, (_, i) => split === 2 ? i === 0 ? 'W'.repeat(12) : 'W'.repeat(10) + ` ${String(i + 1)}` : `R15Guest${String(i + 1)}`);
  await h.newRoom();
  for (const phone of h.phones) await h.resetPhone(phone);
  for (const name of names) {
    const phone = h.phones[phones.length] ?? await h.newPhone(); phones.push(phone);
    await h.openJoin(phone, split === 2 ? 'W'.repeat(12) : name); await phone.getByRole('button', { name: 'Join', exact: true }).click();
    try {
      // D-454: a duplicate name is numbered; the standard header carries the full notice.
      if (split === 2 && phones.length > 1) { await phone.locator('.ka-controller-header').getByText(nameTakenNotice, { exact: true }).waitFor(); await h.hostSeat(name).waitFor(); }
      else await h.waitSeated(phone, name);
    } catch (error) { await h.shot('join-failure-phone', phone); await h.shot('join-failure-tv'); throw error; }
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
    await h.shot(`split${String(split)}-${name}`, page);
  }
  /** @param {string} label */
  async function shots(label) {
    await h.host.clock.runFor(800);
    const viewport = h.host.viewportSize(); assert.ok(viewport);
    for (const { width, height } of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
      await resizeViewport(h.host, { width, height });
      await shot(`${label}-${String(width)}-tv`, h.host);
    }
    await resizeViewport(h.host, viewport);
    for (const [i, phone] of phones.entries()) await shot(`${label}-phone${String(i + 1)}`, phone);
  }
  await click('Pick a game');
  for (const id of ['peek-poker', 'rabakz']) {
    await click('Next'); await h.host.locator(`[data-game="${id}"][data-focused="true"]`).waitFor();
  }
  await click('Select'); await h.host.locator('.game-setup-mirror').waitFor();
  // D-349: eight players now require teams, so do not toggle an already enabled row.
  if (!(await h.host.locator('.setup-mirror-row').filter({ hasText: 'Teams' }).innerText()).includes('On')) await click('Teams');
  // Independent oracle from shipped content, on the host only (R-06 pattern).
  const answers = await loadAnswerMap(h.host);
  assert.ok(Object.keys(answers).length >= 10, 'Built bank supplies default match');
  await h.host.clock.install();
  await click('Start');
  await h.until(() => h.host.locator('.team-screen').isVisible(), { label: 'TV team setup', timeoutMs: 15000 });
  assert.match(await h.host.locator('.team-screen header p').innerText(), new RegExp(`${String(teamCount)} teams`));
  // The four-team run keeps automatic pairs; two-team runs cover 3:1 and 2:2.
  for (let i = 0; i < phones.length; i++) {
    const card = h.host.locator(`.team-player[data-seat="${String(i + 1)}"]`);
    const target = String(teamCount === 4 ? i % 4 : i < split ? 0 : 1);
    if (await card.getAttribute('data-team') !== target) await moveMarker(h, leader, i + 1, Number(target));
  }
  await shot('team-setup-tv'); await shot('team-setup-phone', leader); await click('Start');
  await h.host.locator('.rz-question').waitFor();
  await h.host.clock.pauseAt(await h.host.evaluate(() => Date.now()) + 50);
  for (let round = 1; round <= 5; round++) await h.step(`Team chips question ${String(round)}`, async () => {
    await until(async () => { const v = await view(); return v.round === round && v.phase === 'question'; }, 'question');
    const current = await view(); const q = current.question; assert.ok(q);
    const right = answers[q.id]; assert.ok(right);
    assert.deepEqual(await h.host.locator('.rz-answered-team > header .rz-team-chip').allTextContents(), labels);
    for (const [i, phone] of phones.entries()) {
      const player = current.players.find(p => p.seat === i + 1); assert.ok(player);
      assert.equal(await phone.locator('.ka-controller-badge').innerText(), labels[player.team ?? 0]);
    }
    if (round === 1) {
      await shots('question');
      // One player from Red and Blue locks out; the other players remain eligible.
      for (const team of [0, 1]) {
        const index = current.players.findIndex(p => p.team === team);
        const phone = phones[index]; assert.ok(phone);
        const teamWrong = q.options.filter(option => option !== right)[team]; assert.ok(teamWrong);
        await phone.getByRole('button', { name: teamWrong, exact: true }).click();
        // The TV clock is paused: advance it until the host applies the wrong answer, as R-08 does.
        const id = current.players[index]?.id;
        await until(async () => (await view()).players.find(p => p.id === id)?.lockedOut === true, `team ${String(team)} lock-out`);
        await phone.getByText('Locked out', { exact: true }).waitFor();
        await shot(`lock-out-team-${String(team)}-phone`, phone);
      }
      await until(async () => (await view()).players.filter(p => p.lockedOut).length === 2, 'split Answered row');
      await shot('answered-split-tv');
      const viewport = h.host.viewportSize(); assert.ok(viewport);
      await resizeViewport(h.host, { width: 1280, height: 720 });
      await shot('answered-split-720-tv');
      await resizeViewport(h.host, viewport);
    }
    // Choose a seat that stays eligible after both wrong presses; repeat wins force a streak.
    const winner = phones[split === 2 ? 1 : 2]; assert.ok(winner);
    await winner.getByRole('button', { name: right, exact: true }).click();
    await until(async () => (await view()).phase === 'reveal', 'reveal');
    const reveal = await view();
    const award = reveal.players.filter(p => p.gained > 0).reduce((sum, p) => sum + p.gained, 0);
    // Sample the rendered count-up, not just the public snapshot's final scores.
    // A bounded stable window includes both team totals and individual player scores.
    const teams = h.host.locator('.rz-answered-team');
    const readScores = async () => Promise.all(labels.map(async (_, team) => ({
      total: await teams.nth(team).locator('header strong').textContent(),
      gained: await teams.nth(team).locator('header > span:last-child:not(.rz-team-chip)').allTextContents(),
      players: await teams.nth(team).locator('.rz-team-score').allTextContents(),
    })));
    let settled = await readScores();
    let stableMs = 0;
    let elapsedMs = 0;
    while (stableMs < 500 && elapsedMs < 3000) {
      await h.host.clock.runFor(100); await leader.waitForTimeout(30);
      const next = await readScores();
      stableMs = JSON.stringify(next) === JSON.stringify(settled) ? stableMs + 100 : 0;
      settled = next;
      elapsedMs += 100;
    }
    assert.ok(stableMs >= 500, 'app fault: TV reveal count-up did not settle within 3000 ms');
    assert.equal((await view()).phase, 'reveal', 'Count-up checks must remain in reveal');
    for (const [team, scores] of settled.entries()) {
      const label = required(labels[team], 'team label');
      const expectedPlayers = reveal.players.filter(p => p.team === team);
      assert.equal(scores.players.length, expectedPlayers.length, `${label} player score count`);
      const displayedPlayers = scores.players.map(text => Number(text.replace(/\s*pts\s*$/, '').trim()));
      assert.ok(displayedPlayers.every(Number.isFinite), 'app fault: nonnumeric TV player score');
      const expectedTotal = expectedPlayers.reduce((sum, p) => sum + p.score, 0);
      assert.equal(Number(scores.total), expectedTotal, `app fault: settled ${label} total differs from sum of player scores`);
      assert.equal(displayedPlayers.reduce((sum, score) => sum + score, 0), expectedTotal,
        `app fault: settled ${label} displayed player scores differ from public scores`);
    }
    const winningPlayer = required(reveal.winners[0], 'reveal winner');
    const winningTeam = required(winningPlayer.team, 'winning team');
    const outcome = await h.host.locator('.rz-outcome').innerText();
    assert.ok(outcome.includes(winningPlayer.name), 'Reveal line names the winner');
    if (teamCount <= 2) {
      assert.ok(outcome.includes(`+${String(award)} to ${required(labels[winningTeam], 'winning team label')}`));
    } else {
      assert.deepEqual(required(settled[winningTeam], 'winning team chip').gained, [`+${String(award)}`],
        'Winning team chip shows the award after count-up settles');
    }
    if (round === 1) await shots('reveal-award');
    if (round === 3) {
      assert.match(await h.host.locator('.rz-outcome').innerText(), /Streak 3/);
      // Deliberately full worth: paused clock, no wrong options in round 3,
      // and only bounded 500 ms input ticks before reveal (below the first worth drop).
      assert.equal(award, 150);
      await shots('reveal-streak');
    }
  }, 180000);
  await until(async () => (await view()).phase === 'scoreboard', 'scoreboard');
  assert.equal(await h.host.locator('.rz-team-panel .rz-team-chip').count(), teamCount);
  await shots('scoreboard');
  await h.host.clock.resume();
}
