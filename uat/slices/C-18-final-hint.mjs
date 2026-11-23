import { loadAnswerMap, observeRabakz, currentQuestionId } from '../../tools/uat/rabakz-oracle';
import { resizeViewport } from '../../tools/uat/viewport';
import { tvAction, canContinue } from '../../tools/uat/tv-select';
import assert from 'node:assert/strict';

/** PLAT-022, PLAT-024, PP-032, RZ-032: real eight-phone matches, accelerated only with the browser clock.
 * @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function finalHint(h) {
  await observeRabakz(h.host);
  assert.equal(h.maxPhones, 8, 'Run with --phones 8');
  let installed = false;
  /** @type {import('playwright').Page[]} */
  const phones = [];
  try {
    for (const match of ['peek-poker', 'rabakz-ffa', 'rabakz-teams', 'rabakz-teams-untied', 'rabakz-solo', 'rabakz-four', 'peek-poker-reduced', 'rabakz-reduced']) {
      const game = match.startsWith('peek-poker') ? 'peek-poker' : 'rabakz';
      const reduced = match.endsWith('-reduced');
      await h.host.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
      const teams = match.startsWith('rabakz-teams');
      const scoring = match === 'rabakz-teams-untied';
      const count = match === 'rabakz-solo' ? 1 : match === 'rabakz-four' ? 4 : 8;
      await h.host.goto(h.origin);
      await h.host.evaluate(() => { sessionStorage.removeItem('kaki.host-reconnect.v1'); });
      await h.createRoom();
      for (let i = 0; i < count; i++) {
        let phone = phones[i];
        if (!phone) { phone = await h.newPhone(); phones.push(phone); }
        else {
          await phone.goto(h.origin);
          await phone.evaluate(() => { sessionStorage.removeItem('kaki.phone-reconnect.v1'); });
        }
        await h.openJoin(phone, `Player ${String(i + 1)}`);
        await phone.getByRole('button', { name: 'Join', exact: true }).click();
        await h.waitSeated(phone, `Player ${String(i + 1)}`);
      }
      const leader = phones[0]; assert.ok(leader);
      await leader.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click();
      for (let i = 0; i < 3 && !(await h.host.locator(`[data-game="${game}"][data-focused="true"]`).count()); i++) {
        const previous = await h.host.locator('[data-game][data-focused="true"]').getAttribute('data-game');
        await tvAction(h, leader, 'Next');
        await h.host.waitForFunction(previous => document.querySelector('[data-game][data-focused="true"]')?.getAttribute('data-game') !== previous, previous);
      }
      await h.host.locator(`[data-game="${game}"][data-focused="true"]`).waitFor();
      await tvAction(h, leader, 'Select');
      if (teams) await tvAction(h, leader, 'Teams');
      // Read the shipped bank on the host, as in R-08, solely as an answer oracle.
      const answers = scoring ? await loadAnswerMap(h.host) : {};
      const answered = new Set();
      // Install the fake clock before Start, so the game's timers are created on it.
      if (!installed) { await h.host.clock.install(); installed = true; }
      await tvAction(h, leader, 'Start');
      // RZ-004 / D-349: eight-player Rabakz requires four teams even for
      // the nominal FFA variant. Confirm the actual TV phase, not the match name.
      let teamCount = 0;
      if (teams || game === 'rabakz' && count > 4) {
        await h.host.getByRole('main', { name: 'Team setup', exact: true }).waitFor();
        // D-355: team choices are on the TV.
        await h.host.locator('.team-screen').waitFor();
        teamCount = await h.host.locator('.team-screen .team-quadrant:not([data-empty="true"]), .team-screen .team-label').count();
        assert.ok(teamCount >= 2, 'TV shows the teams used for this match');
        await tvAction(h, leader, 'Start');
      }
      await h.until(() => h.host.locator(game === 'peek-poker' ? '.pp-table' : '.rz-question').isVisible(), { label: `${match}: first game phase`, timeoutMs: 15000 });
      // Unanswered rounds use the games' normal timeout and automatic scoreboard continuation.
      await h.step(`${match}: run ${scoring ? 'scored' : 'unanswered'} rounds to the final screen`, async () => {
        // 100 ms steps, as P-07: one-second jumps left the round-1 reveal stuck at "1".
        for (let tick = 0; tick < 6000 && !(await h.host.locator('.game-final-hint').count()); tick++) {
          if (scoring && answered.size < 3) {
            const id = await currentQuestionId(h.host);
            const right = answers[id];
            if (right && !answered.has(id)) {
              // Give three different phones a win; team membership comes from TV setup.
              const phone = phones[answered.size]; assert.ok(phone);
              const button = phone.getByRole('button', { name: right, exact: true });
              if (await button.isVisible() && await button.isEnabled()) {
                await button.click();
                answered.add(id);
              }
            }
          }
          if (game === 'rabakz' && !await h.host.locator('.game-final-hint').count() && await canContinue(h)) await tvAction(h, leader, 'Continue');
          await h.host.clock.runFor(100);
        }
        if (!(await h.host.locator('.game-final-hint').count())) {
          await h.shot(`${match}-no-final-hint`);
          throw new Error(`${match}: no final hint after 600 s of game time; TV text: ${(await h.host.locator('body').innerText()).slice(0, 400)}`);
        }
      }, 420000);
      if (reduced) {
        await h.frameStrip(`${match}-final-entrance`, h.host, { frames: 6, everyMs: 80, checkFrame: async () => {
          const hint = await h.host.locator('.game-final-layer').evaluate(layer => ({
            opacity: getComputedStyle(layer).opacity,
            running: layer.getAnimations().filter(animation => animation.playState === 'running' || animation.pending).length,
          }));
          assert.equal(hint.opacity, '1', 'Reduced-motion hint is full strength from frame 0');
          assert.equal(hint.running, 0, 'Reduced-motion hint has no running animation');
          await h.host.clock.runFor(80);
        } });
      }
      await h.host.clock.resume();
      await h.host.waitForTimeout(1000);
      const rows = game === 'peek-poker' ? '.pp-score-row' : '[data-player], .rz-rank, .rz-solo';
      assert.equal(await h.host.locator(rows).count(), count);
      if (scoring) {
        assert.equal(answered.size, 3, 'Three phones answered correctly');
        const totals = await h.host.locator('[data-final-team-total]').allTextContents();
        assert.equal(totals.length, teamCount);
        assert.ok(new Set(totals).size > 1, 'Team final scores differ');
        const leader = h.host.locator('.rz-step').filter({ has: h.host.locator('.rz-step-place', { hasText: /^=?1$/ }) });
        const winningTotals = (await leader.locator('[data-final-team-total]').allTextContents()).map(text => Number.parseInt(text, 10));
        assert.ok(winningTotals.every(score => score === Math.max(...totals.map(text => Number.parseInt(text, 10)))), 'First-place teams have the highest total');
      }
      if (game === 'rabakz' && count > 1) {
        const scores = teamCount > 0
          ? (await h.host.locator('[data-final-team-total]').allTextContents()).map(text => Number.parseInt(text.replace(/[^0-9-]/g, ''), 10))
          : Array.from({ length: count }, () => 0);
        const distinct = [...new Set(scores)].sort((a, b) => teamCount > 2 ? b - a : a - b);
        assert.equal(await h.host.locator('.rz-step').count(), distinct.length);
        const places = distinct.map(score => distinct.length === 1 && teamCount <= 2 ? 'Tied for first' : `${scores.filter(value => value === score).length > 1 ? '=' : ''}${String(1 + scores.filter(value => value > score).length)}`);
        assert.deepEqual(await h.host.locator('.rz-step-place').allTextContents(), places);
      }
      if (teamCount > 0) {
        assert.equal(await h.host.locator('[data-final-team-title]').count(), teamCount);
        assert.equal(await h.host.locator('[data-final-team-total]').count(), teamCount);
        assert.equal(await h.host.locator('[data-final-team] [data-player]').count(), count);
      }
      for (const keyboard of [false, true]) {
        if (keyboard) await h.host.keyboard.press('Shift');
        // D-352: current GameFinalHint copy, shared by all games.
        await h.host.getByText(keyboard ? 'Enter: Continue' : '○ Leader continues', { exact: true }).waitFor();
        for (const width of (count < 8 || scoring ? [1920] : [1920, 1280, 3840])) {
          await h.step(`${match}: ${String(width)} ${keyboard ? 'keyboard' : 'phone'} band clearance`, async () => {
            await resizeViewport(h.host, { width, height: width * 1080 / 1920 });
            await h.host.evaluate(async () => { await document.fonts.ready; await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); });
            const geometry = await h.host.locator('.game-final-hint').evaluate((hint, rows) => {
              const box = hint.getBoundingClientRect();
              const margin = 55 * innerWidth / 1920;
              return { height: box.height, clear: box.left >= margin - 0.5 && box.top >= margin - 0.5 && box.right <= innerWidth - margin + 0.5 && box.bottom <= innerHeight - margin + 0.5 && [...document.querySelectorAll(rows)].every(n => {
                const row = n.getBoundingClientRect();
                return row.right <= box.left || row.left >= box.right || row.bottom <= box.top || row.top >= box.bottom;
              }) };
            }, game === 'rabakz' ? `${rows},.rz-podium` : rows);
            // The board scale settles after the resize; poll for up to 1 s before judging.
            for (let tries = 0; tries < 20 && Math.abs(geometry.height - 34 * width / 1920) >= 0.5; tries++) {
              await h.host.waitForTimeout(50);
              Object.assign(geometry, await h.host.locator('.game-final-hint').evaluate((hint, rows) => {
                const box = hint.getBoundingClientRect();
                const margin = 55 * innerWidth / 1920;
              return { height: box.height, clear: box.left >= margin - 0.5 && box.top >= margin - 0.5 && box.right <= innerWidth - margin + 0.5 && box.bottom <= innerHeight - margin + 0.5 && [...document.querySelectorAll(rows)].every(n => {
                const row = n.getBoundingClientRect();
                return row.right <= box.left || row.left >= box.right || row.bottom <= box.top || row.top >= box.bottom;
              }) };
              }, game === 'rabakz' ? `${rows},.rz-podium` : rows));
            }
            assert.ok(Math.abs(geometry.height - 34 * width / 1920) < 0.5, `Hint follows board scale at ${String(width)} (${keyboard ? 'keyboard' : 'phone'}): ${String(geometry.height)} px, expected ${String(34 * width / 1920)}`);
            assert.ok(geometry.clear, 'Final ranking clears the hand-off band');
            await h.shot(`${match}-${String(width)}-${keyboard ? 'keyboard' : 'phone'}`);
          });
        }
      }
      if (match === 'rabakz-ffa') {
        // Observe before the leader acts; freeze the exit on its first DOM commit.
        await h.host.evaluate(() => {
          const hint = document.querySelector('.game-final-layer');
          if (!hint) throw Error('Missing final hint before exit');
          Reflect.set(window, 'c28ExitHint', hint);
          const observer = new MutationObserver(() => {
            if (!hint.closest('.outgoing')) return;
            for (const animation of document.getAnimations()) {
              if (animation.effect instanceof KeyframeEffect && animation.effect.target instanceof Element && animation.effect.target !== hint && animation.effect.target.contains(hint)) animation.pause();
            }
            observer.disconnect();
          });
          observer.observe(document.body, { childList: true, subtree: true });
        });
        await tvAction(h, leader, 'Continue');
        await h.host.locator('.outgoing .game-final-layer').waitFor();
        await h.frameStrip('rabakz-final-exit', h.host, { frames: 6, everyMs: 80, checkFrame: async index => {
          const state = await h.host.evaluate(index => {
            const hint = document.querySelector('.outgoing .game-final-layer');
            if (!hint) throw Error('Hint must remain with the outgoing final screen');
            const exits = document.getAnimations().filter(animation => animation.effect instanceof KeyframeEffect && animation.effect.target instanceof Element && animation.effect.target !== hint && animation.effect.target.contains(hint));
            for (const animation of exits) {
              // Keep the last sample just before removal; assert removal after resuming.
              animation.currentTime = Number(animation.effect?.getTiming().duration) * Math.min(index / 5, 0.99);
            }
            return { same: hint === Reflect.get(window, 'c28ExitHint'), opacity: getComputedStyle(hint).opacity,
              running: hint.getAnimations().filter(animation => animation.playState === 'running' || animation.pending).length, exits: exits.length };
          }, index);
          assert.ok(state.same, 'Exit retains the original hint instance');
          assert.equal(state.opacity, '1', 'Hint stays opaque within its fading outgoing screen');
          assert.equal(state.running, 0, 'Hint does not restart its entrance on exit');
          assert.ok(state.exits > 0, 'Outgoing screen has an exit animation');
        } });
        await h.host.evaluate(() => { for (const animation of document.getAnimations()) if (animation.playState === 'paused') animation.play(); });
        await h.host.locator('.game-final-layer').waitFor({ state: 'detached' });
      }
    }
  } catch (error) {
    // Setup and post-round assertions can fail outside h.step; retain connected seats.
    await h.failureShots();
    throw error;
  } finally { for (const phone of phones) await phone.close(); }
}
