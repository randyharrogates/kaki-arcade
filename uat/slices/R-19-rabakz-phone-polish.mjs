import { postconditions } from '../../tools/uat/postconditions';
import { loadAnswerMap } from '../../tools/uat/rabakz-oracle';
import { tvAction } from '../../tools/uat/tv-select';
// RZ-016 RZ-031 RZ-032 PLAT-022: three real phones, FFA ties and team places.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function phonePolish(h) {
  assert.equal(h.maxPhones,3,'Use --phones 3');
  /** @type {Error[]} */
  const appFaults = [];
  const check = postconditions(h, appFaults);
  // D-400: one action needs a TV hint; Circle advances by phase identity in tvAction.
  /** @param {boolean} teams */
  async function continueChoice(teams) {
    const leader = phones[0]; assert.ok(leader);
    await leader.locator('[data-part="console-menu-stick"]').waitFor();
    await leader.getByRole('button',{name:'Choose',exact:true}).waitFor();
    await leader.getByRole('button',{name:'Back',exact:true}).waitFor();
    // D-377: Watch the TV belongs to the scoreboard; the Results leader
    // has its remote, Leave and personal stats (C-68 places stats below the bar).
    const results = await leader.locator('.phone-game-page[data-results="true"]').count() > 0;
    if (results) {
      await leader.getByRole('button',{name:'Leave',exact:true}).waitFor();
      // D-312 requires personal Score in BOTH modes; collect app faults rather
      // than blocking the remaining match on a missing label.
      const totals = await view();
      await checkResultsStats(leader, totals, 0, teams, 'before-continue');
      await recordAppFault(`${teams ? 'teams' : 'ffa'}-before-continue-status`, async () => {
        const status = (await leader.locator('.phone-menu-status').innerText()).trim();
        await writeFile(join(h.evidence, `${teams ? 'teams' : 'ffa'}-results-status.json`), JSON.stringify({status},null,2)+'\n');
        // D-436 / C-95: the game's final Results has one exact action status.
        await check('R-19-rabakz-phone-polish post-condition 34', () => { assert.equal(status, '○ Continue', `App fault: Results leader status must describe Continue, got ${JSON.stringify(status)}`); });
      });
    } else {
      await check('D-377 scoreboard leader status', async () => { assert.deepEqual(await leader.locator('.phone-menu-status').allTextContents(), ['Watch the TV']); });
      // D-375/R-21: non-leaders keep their Place and Score on the scoreboard; only the leader gets the remote.
      for (const follower of phones.slice(1)) {
        await check('D-375 scoreboard follower stats', async () => {
        const place = follower.getByText(/^Place\b/);
        await place.waitFor();
        const text = await place.innerText();
        await check('R-19-rabakz-phone-polish post-condition 43', async () => { assert.match(text.trim() === 'Place' ? await place.locator('..').innerText() : text, /^Place\s*=?\d+(?:st|nd|rd|th)?$/); });
        });
      }
    }
    await check('R-19-rabakz-phone-polish post-condition 46', async () => { assert.equal(await leader.getByRole('button',{name:'Continue',exact:true}).count(),0); });
    await check('R-19-rabakz-phone-polish post-condition 47', async () => { assert.equal(await leader.locator('.ka-layout-engine:not(.ka-layout-ghost) button').count(),4,'Standard four faces on the phone'); });
    if (!results) {
      const hint = h.host.getByText('○ Leader continues', { exact: false });
      await h.until(() => hint.isVisible(), { label: 'TV leader continues hint', timeoutMs: 10000 });
    }
  }
  // R-08's read-only public-view seam. Inputs always travel from the phones.
  await h.host.route('**/src/session-adapter.ts',async route => {
    const response = await route.fetch(), source = await response.text();
    assert.ok(source.includes('runner = next;'));
    await route.fulfill({response,body:source.replace('runner = next;',`runner = next;
      Reflect.set(window,'r19Public',()=>runner === next && next.state ? loaded.game.publicView(next.state) : null);`)});
  });
  /** @typedef {ReturnType<typeof import('../../games/rabakz/src/rules/views').publicView>} Public */
  const view = () => h.host.evaluate(() => {
    /** @type {unknown} */
    const candidate = Reflect.get(window,'r19Public');
    return /** @type {() => Public} */ (candidate)();
  });
  await h.createRoom();
  /** @type {import('playwright').Page[]} */
  const phones = [];
  for (const name of ['R19Mango','R19Noodle','R19Fern']) {
    const phone = await h.newPhone(); phones.push(phone);
    await h.openJoin(phone,name); await phone.getByRole('button',{name:'Join',exact:true}).click();
    await h.waitSeated(phone,name);
    await phone.emulateMedia({reducedMotion:'no-preference'});
  }
  /** @template T @param {T | undefined} value @param {string} what @returns {T} */
  const required = (value, what) => { if (value === undefined) throw new Error(`Missing ${what}`); return value; };
  const leader = required(phones[0], 'leader phone'), winner = required(phones[1], 'winner phone');
  /** @param {string} name */
  const click = name => tvAction(h, leader, name);
  /** @param {import('playwright').Page} phone */
  const panel = phone => phone.locator('.ka-private-panel:not(.ka-private-ghost)');
  /** @param {Public} totals @param {Public['players'][number]} player @param {boolean} teams */
  function placing(totals,player,teams) {
    const scores = teams ? totals.teamScores : totals.players.map(p=>p.score);
    const score = teams ? required(totals.teamScores[required(player.team,'player team')], 'team score') : player.score;
    const place = 1+scores.filter(s=>s>score).length;
    return `${scores.filter(s=>s===score).length>1 ? '=' : ''}${String(place)}${place === 1 ? 'st' : 'nd'}`;
  }
  /** @param {string} label @param {() => Promise<void>} check @param {import('playwright').Page} [phone] */
  async function recordAppFault(label, check, phone = leader) {
    try { await check(); } catch (error) {
      appFaults.push(error instanceof Error ? error : new Error(String(error)));
      await h.shot(`app-fault-${label}`, phone);
    }
  }
  /** @param {import('playwright').Page} phone @param {Public} totals @param {number} seat @param {boolean} teams @param {string} stage */
  async function checkResultsStats(phone, totals, seat, teams, stage) {
    const player = required(totals.players[seat], 'Results player');
    const label = `${teams ? 'teams' : 'ffa'}-${stage}-phone${String(seat+1)}`;
    await recordAppFault(label, async () => {
      const stats = phone.locator('.phone-results, .phone-menu-stats').first();
      await stats.waitFor();
      const actual = (await stats.innerText()).replace(/\s+/gu,' ').trim();
      const expected = `Place ${placing(totals,player,teams)} · Score ${String(player.score)}`;
      await writeFile(join(h.evidence, `${label}-stats.json`), JSON.stringify({actual,expected,mode:teams ? 'teams' : 'players',seat},null,2)+'\n');
      await check('R-19-rabakz-phone-polish post-condition 106', () => { assert.equal(actual, expected, 'App fault: D-312 Results requires team/player place beside personal Score'); });
    }, phone);
  }
  await click('Pick a game');
  for (const id of ['peek-poker','rabakz']) {
    await click('Next'); await h.host.locator(`[data-game="${id}"][data-focused="true"]`).waitFor();
  }
  await click('Select'); await h.host.locator('.game-tile[data-expanded="true"] .game-setup-mirror').waitFor();
  // R-08 oracle: read the shipped bank on the host, never on a phone.
  const answers = await loadAnswerMap(h.host);
  await h.host.clock.install();
  try {
    for (const teams of [false,true]) {
      const mode = teams ? 'teams' : 'ffa';
      if (teams) {
        // The first match left the TV clock paused: run it normally through the set-up screens.
        await h.host.clock.resume();
        await click('Back to game picker'); await click('Select');
        await h.host.locator('.game-tile[data-expanded="true"] .game-setup-mirror').waitFor();
        await click('Teams');
      }
      await click('Start');
      if (teams) {
        await h.host.locator('.team-screen').waitFor(); await click('Start');
      }
      await h.host.locator('.rz-question').waitFor();
      await h.host.clock.pauseAt(await h.host.evaluate(() => Date.now())+50);
      // RZ-007/RZ-012: an independent ledger; each planned winner answers only
      // once, outside the final double round, so no streak bonus or multiplier.
      const expectedPlayers = phones.map(() => 0);
      const expectedTeams = [0, 0];
      /** @type {string[]} */
      const scoringSteps = [];
      /** @param {Public} totals */
      async function assertTotals(totals) {
        const diagnostic = `${mode} RZ-007 ledger: ${scoringSteps.join('; ')}`;
        await check('R-19-rabakz-phone-polish post-condition 142', () => { assert.deepEqual(totals.players.map(player => player.score), expectedPlayers, diagnostic); });
        if (teams) await check('R-19-rabakz-phone-polish post-condition 143', () => { assert.deepEqual(totals.teamScores, expectedTeams, diagnostic); });
      }
      /** @param {number} seat @param {string} answer @param {boolean} correct @param {number} markedWrong */
      async function answerAtWorth(seat, answer, correct, markedWrong) {
        const before = await view();
        const player = required(before.players[seat], 'answering player');
        const worth = required([100,60,30,10][markedWrong], 'planned worth');
        await check('R-19-rabakz-phone-polish post-condition 150', () => { assert.equal(before.wrong.length, markedWrong, 'Expected marked options before answering'); });
        await check('R-19-rabakz-phone-polish post-condition 151', () => { assert.equal(before.worth, worth, 'Paused question has not crossed a worth decay boundary'); });
        await h.until(async () => await h.host.locator('.rz-worth-chip:not([inert])').getByText(`Worth ${String(worth)}`,{exact:true}).isVisible(), {label:'TV worth before answer', timeoutMs:10000});
        await check('R-19-rabakz-phone-polish post-condition 153', async () => { assert.equal((await view()).worth, worth, 'TV worth remains unchanged before phone input'); });
        // Host time stays paused. A fresh question must still be in its first
        // five seconds, including after waiting for the wrong mark to arrive.
        const oldScore = required(expectedPlayers[seat], 'expected player score');
        const penalty = correct ? 0 : Math.min(50, oldScore);
        expectedPlayers[seat] = correct ? oldScore + worth : Math.max(0, oldScore - 50);
        let teamPenalty = 0;
        if (teams) {
          const team = required(player.team, 'answering team');
          const oldTeam = required(expectedTeams[team], 'expected team score');
          teamPenalty = correct ? 0 : Math.min(50, oldTeam);
          // Exactly one correct responder per question: award once to their team.
          expectedTeams[team] = correct ? oldTeam + worth : Math.max(0, oldTeam - 50);
        }
        scoringSteps.push(`Q${String(before.round)} ${player.name}: worth ${String(worth)}, ${correct ? 'correct award ' + String(worth) : 'wrong cost 50'}, player penalty ${String(penalty)}, team penalty ${String(teamPenalty)}`);
        await required(phones[seat], 'answering phone').getByRole('button',{name:answer,exact:true}).click();
      }
      for (let round=1;round<=10;round++) await h.step(`${mode} question ${String(round)}`,async () => {
        await h.until(async () => { const v=await view(); return v.round === round && v.phase === 'question'; }, { label: 'question', timeoutMs: 10000 });
        const current = await view(), q = current.question; assert.ok(q);
        const right = answers[q.id], wrong = q.options.find(option => option !== right);
        assert.ok(right && wrong);
        if (round === 1) {
          await answerAtWorth(0, wrong, false, 0);
          // The TV clock is paused: advance it until the host applies the wrong answer (as R-15 does).
          await h.until(async () => await panel(leader).getByText('Locked out',{exact:true}).count() > 0, { label: 'lock-out', timeoutMs: 10000 });
          await check('R-19-rabakz-phone-polish post-condition 182', async () => { assert.ok((await panel(leader).innerText()).includes(`Your answer: ${wrong}`)); });
          await check('R-19-rabakz-phone-polish post-condition 180', async () => { assert.equal(await panel(leader).locator('.ka-layout-title > span').filter({hasText:'Locked out'}).evaluate(node => node.getAnimations().length),0,'Locked out has no animations'); });
          await h.settleAnimations(leader);
          await h.shot(`${mode}-locked-out`,leader);
          // Stop the pulse at its first frame as soon as it is created.
          await winner.evaluate(() => {
            /** @type {unknown} */
            const candidate = Reflect.get(Element.prototype,'animate');
            const original = /** @type {Element['animate']} */ (candidate);
            /** @type {Element['animate']} */
            Element.prototype.animate = function (...args) {
              const animation = original.apply(this,args);
              if (this.matches('.ka-layout-title > span') && args[0] && JSON.stringify(args[0]).includes('1.05')) {
                animation.pause(); animation.currentTime = 0;
              }
              return animation;
            };
          });
          await answerAtWorth(1, right, true, 1);
        } else if (teams && round === 2) {
          const winningTeam = required(current.players[1], 'round-one winner').team;
          assert.ok(winningTeam === 0 || winningTeam === 1);
          const opponents = current.players.flatMap((player, seat) => player.team !== winningTeam ? [seat] : []);
          await check('R-19-rabakz-phone-polish post-condition 202', () => { assert.equal(opponents.length, 2, 'Round-two team needs a wrong responder and a distinct correct responder'); });
          const wrongSeat = required(opponents[0], 'round-two wrong responder');
          const rightSeat = required(opponents[1], 'round-two correct responder');
          const team = required(required(current.players[wrongSeat], 'wrong responder').team, 'zero team');
          await check('R-19-rabakz-phone-polish post-condition 206', () => { assert.equal(expectedTeams[team], 0, 'Wrong responder team is zero: penalty is floored away'); });
          await answerAtWorth(wrongSeat, wrong, false, 0);
          await h.until(async () => (await view()).wrong.length === 1, {label:'round-two wrong mark', timeoutMs:10000});
          await panel(required(phones[wrongSeat], 'wrong phone')).getByText('Locked out',{exact:true}).waitFor();
          await answerAtWorth(rightSeat, right, true, 1);
        } else await click('Skip');
        await h.until(async () => (await view()).phase === 'reveal', { label: 'reveal', timeoutMs: 10000 });
        await assertTotals(await view());
        if (round === 1) {
          await panel(leader).getByText('Wrong',{exact:true}).waitFor();
          await panel(winner).getByText('Right',{exact:true}).waitFor();
          await check('Right and Wrong reveals identify each phone’s own answer', async () => {
            // A crossfade can retain an inert panel or individual inert blocks inside its replacement.
            for (const [phone,answer] of /** @type {const} */ ([[leader,wrong],[winner,right]])) {
              const liveBlocks=phone.getByRole('region',{name:'Private display',exact:true})
                .locator(':scope > .ka-private-block:not([inert], [aria-hidden="true"])');
              assert.ok(await liveBlocks.getByText(`Your answer: ${answer}`,{exact:true}).isVisible());
            }
          });
          await check('R-19-rabakz-phone-polish post-condition 217', async () => { assert.equal(await panel(winner).locator('.ka-layout-title > span').filter({hasText:'Right'}).evaluate(node => node.getAnimations().filter(animation =>
            animation.effect instanceof KeyframeEffect && animation.effect.getKeyframes().some(frame => String(frame.transform).includes('1.05'))).length),1,'Right has one success pulse'); });
          await check('R-19-rabakz-phone-polish post-condition 219', async () => { assert.equal(await panel(leader).locator('.ka-layout-title > span').filter({hasText:'Wrong'}).evaluate(node => node.getAnimations().length),0,'Wrong has no pulse'); });
          await h.settleAnimations(leader);
          await h.shot(`${mode}-wrong`,leader); await h.shot(`${mode}-right`,winner,undefined,false);
          await h.frameStrip(`${mode}-right-pulse`,winner,{frames:6,everyMs:0,checkFrame:async index => {
            await winner.evaluate(index => {
              for (const animation of document.getAnimations()) if (animation.effect instanceof KeyframeEffect &&
                animation.effect.target instanceof Element && animation.effect.target.matches('.ka-layout-title > span')) {
                animation.pause(); animation.currentTime = Number(animation.effect.getTiming().duration)*index/5;
              }
            },index);
          }});
          await winner.evaluate(() => { for (const animation of document.getAnimations()) animation.finish(); });
          await h.settleAnimations(winner);
        }
        await h.until(async () => (await view()).phase !== 'reveal', { label: 'after reveal', timeoutMs: 10000 });
        if (round === 5) {
          await check('R-19-rabakz-phone-polish post-condition 235', async () => { assert.equal((await view()).phase,'scoreboard'); });
          // Count-up uses the paused host clock; sample rendered totals before reading places.
          const rows = h.host.locator('.rz-results:not([inert]) .rz-rank');
          const readScores = () => rows.locator('.rz-total').allTextContents();
          let settled = await readScores(), stableMs = 0, elapsedMs = 0;
          while (stableMs < 500 && elapsedMs < 3000) {
            await h.host.clock.runFor(100);
            await leader.waitForTimeout(30);
            const next = await readScores();
            stableMs = next.length === phones.length && JSON.stringify(next) === JSON.stringify(settled) ? stableMs + 100 : 0;
            settled = next; elapsedMs += 100;
          }
          await check('R-19-rabakz-phone-polish post-condition 250', () => { assert.ok(stableMs >= 500, 'app fault: TV scoreboard count-up did not settle within 3000 ms'); });
          await check('R-19-rabakz-phone-polish post-condition 248', async () => { assert.equal((await view()).phase,'scoreboard','Count-up must settle on the scoreboard'); });
          const totals = await view();
          for (const player of totals.players) {
            const row = rows.filter({has:h.host.getByText(player.name,{exact:true})});
            await check('R-19-rabakz-phone-polish post-condition 252', async () => { assert.equal(await row.locator('.rz-total').textContent(),String(player.score),'app fault: settled TV player score'); });
          }
          await continueChoice(teams);
          await h.settleAnimations(leader);
          await h.shot(`${mode}-continue`,leader);
          await h.shot(`${mode}-continue-hint-tv`);
          for (const [i,phone] of phones.entries()) {
            const player = totals.players[i]; assert.ok(player);
            const expected = placing(totals,player,teams);
            if (phone === leader) {
              // D-355/D-400: the leader has the remote, so its place is on the TV.
              // Team scoreboard player rows rank members within their own team.
              const peers = teams ? totals.players.filter(p => p.team === player.team) : totals.players;
              const rank = 1 + peers.filter(p => p.score > player.score).length;
              const tvPlace = `${peers.filter(p => p.score === player.score).length > 1 ? '=' : ''}${String(rank)}`;
              const row = rows.filter({has:h.host.getByText(player.name,{exact:true})});
              await check('R-19-rabakz-phone-polish post-condition 268', async () => { assert.equal(await row.locator('.rz-place').textContent(),tvPlace,'Leader place on TV scoreboard row'); });
              if (teams) {
                const team = required(player.team,'leader team');
                const teamPanel = h.host.locator('.rz-team-panel').filter({has:h.host.getByText(`${team === 0 ? 'Red' : 'Blue'} team`,{exact:true})});
                await check('R-19-rabakz-phone-polish post-condition 272', async () => { assert.equal(await teamPanel.locator(':scope > span').first().textContent(),expected.replace(/st|nd$/u,''),'Leader team place on TV'); });
              }
            } else {
              await panel(phone).getByText(expected,{exact:true}).waitFor();
              if (teams) await panel(phone).getByText(`${player.team === 0 ? 'Red' : 'Blue'} team`,{exact:true}).waitFor();
            }
            await h.settleAnimations(phone);
            await h.shot(`${mode}-place-phone${String(i+1)}`,phone);
          }
          await assertTotals(totals);
          if (teams) await check('R-19-rabakz-phone-polish post-condition 282', () => { assert.equal(totals.teamScores[0],totals.teamScores[1],'Teams tie for =1st'); });
          if (!teams) {
            const second = [...expectedPlayers].sort((a,b) => b-a)[1];
            await check('R-19-rabakz-phone-polish post-condition 285', () => { assert.equal(expectedPlayers.filter(score => score === second).length,2,'Ledger derives two tied runners-up'); });
            await check('R-19-rabakz-phone-polish post-condition 286', () => { assert.equal(totals.players.filter(player => player.score === second).length,2,`FFA tie for second: ${scoringSteps.join('; ')}`); });
          }
          await click('Continue');
        }
      });
      await h.until(async () => (await view()).phase === 'over', { label: 'results', timeoutMs: 10000 });
      // The final standings show each phone's place; the leader's Continue then ends the match (as in R-06).
      await continueChoice(teams);
      await h.shot(`${mode}-final-continue-hint-tv`);
      const totals = await view();
      await assertTotals(totals);
      if (teams) await check('R-19-rabakz-phone-polish post-condition 297', () => { assert.equal(totals.teamScores[0],totals.teamScores[1],'Final teams tie for =1st'); });
      await tvAction(h,leader,'Continue');
      // The TV clock is paused: advance it until the results controls reach the leader's phone.
      await h.until(async () => await h.host.getByRole('main',{name:'Results',exact:true}).isVisible(), { label: 'final controls', timeoutMs: 10000 });
      // C-82: keep this app-fault check independent so phone and team checks continue.
      const heading = h.host.getByRole('main',{name:'Results',exact:true}).locator('h1');
      const words = await heading.evaluate(node => {
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        const words = [];
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
          for (const match of (text.textContent ?? '').matchAll(/\S+/gu)) {
            const range = document.createRange();
            range.setStart(text, match.index); range.setEnd(text, match.index + match[0].length);
            const rects = [...range.getClientRects()].filter(r => r.width > 0 && r.height > 0).map(r => ({x:r.x,y:r.y,width:r.width,height:r.height}));
            const style = getComputedStyle(text.parentElement ?? node);
            words.push({ word:match[0], rects, ellipsis:style.textOverflow === 'ellipsis' && ['hidden','clip'].includes(style.overflowX) && style.whiteSpace === 'nowrap' });
          }
        }
        return words;
      });
      await writeFile(join(h.evidence, `${mode}-winner-heading.json`), JSON.stringify(words,null,2)+'\n');
      try {
        assert.ok(words.length > 0 && words.every(word => word.rects.length > 0 && (word.ellipsis || word.rects.every(rect => Math.abs(rect.y - (word.rects[0]?.y ?? Infinity)) <= 1))), 'App fault C-82: TV winner heading breaks inside a word; see winner-heading.json');
      } catch (error) {
        await h.shot(`${mode}-app-fault-C-82-winner-heading`);
        appFaults.push(error instanceof Error ? error : new Error(String(error)));
      }
      for (const [i,phone] of phones.entries()) {
        if (phone === leader) {
          await check(`${mode} leader platform Results status`, async () => {
            // Host Results can render before its view reaches the phone (rerun 13).
            // Require the complete, exact status; a retained Continue must time out.
            await h.until(async () => {
              const statuses = await phone.locator('.phone-menu-status').allTextContents();
              return statuses.length === 1 && statuses[0] === '○ Play again · ✕ Game picker';
            }, { label: `${mode} leader receives platform Results status`, page: phone, timeoutMs: 10000 });
            assert.deepEqual(await phone.locator('.phone-menu-status').allTextContents(), ['○ Play again · ✕ Game picker']);
          });
          await phone.locator('[data-part="console-menu-stick"]').waitFor();
          await phone.getByRole('button',{name:'Choose',exact:true}).waitFor();
          await phone.getByRole('button',{name:'Back',exact:true}).waitFor();
          await phone.getByRole('button',{name:'Leave',exact:true}).waitFor();
          await check('R-19-rabakz-phone-polish post-condition 330', async () => { assert.equal(await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) button').count(),4,'Leader Results has exactly four standard faces'); });
        } else {
          // menuScreen(results) is true for all seats; controllerLayout returns
          // four unused faces for followers. Their status names the leader.
          await phone.locator('.phone-game-page[data-results="true"]').waitFor();
          await check('R-19-rabakz-phone-polish post-condition 335', async () => { assert.equal(await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) button').count(),4,'Follower Results keeps four unused faces'); });
          await check(`${mode} follower platform Results status`, async () => {
            assert.deepEqual(await phone.locator('.phone-menu-status').allTextContents(), ['R19Mango chooses']);
          });
        }
        await checkResultsStats(phone, totals, i, teams, 'after-continue');
        await h.settleAnimations(phone);
        await h.shot(`${mode}-final-place-phone${String(i+1)}`,phone);
      }
    }
  } finally { await h.host.clock.resume(); }
  if (appFaults.length) throw new AggregateError(appFaults, `R-19 app faults; remaining phone and team checks completed:\n${appFaults.map((fault, index) => `${String(index + 1)}. ${fault.message}`).join('\n')}`);
}
