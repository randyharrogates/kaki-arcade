import { loadAnswerMap } from '../../tools/uat/rabakz-oracle.js';
import { tvAction } from '../../tools/uat/tv-select.js';
// RZ-016 RZ-031 RZ-032 PLAT-022: three real phones, FFA ties and team places.
import assert from 'node:assert/strict';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function phonePolish(h) {
  assert.equal(h.maxPhones,3,'Use --phones 3');
  // D-355: public Continue belongs to the TV; the phone only drives its focus.
  async function continueChoice() {
    const leader = phones[0]; assert.ok(leader);
    await leader.locator('[data-part="console-menu-pad"]').waitFor();
    await leader.getByRole('button',{name:'Choose',exact:true}).waitFor();
    await leader.getByRole('button',{name:'Back',exact:true}).waitFor();
    await leader.getByText('Watch the TV',{exact:false}).waitFor();
    assert.equal(await leader.getByRole('button',{name:'Continue',exact:true}).count(),0);
    assert.equal(await leader.locator('.ka-layout-engine:not(.ka-layout-ghost) button').count(),6,'Only D-pad, Choose and Back on the phone');
    const choice = h.host.getByRole('button',{name:'Continue',exact:true});
    await choice.waitFor();
    assert.equal(await choice.getAttribute('data-focused'),'true','TV Continue must be focused');
    return choice;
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
      for (let round=1;round<=10;round++) await h.step(`${mode} question ${String(round)}`,async () => {
        await h.until(async () => { const v=await view(); return v.round === round && v.phase === 'question'; }, { label: 'question', timeoutMs: 10000 });
        const current = await view(), q = current.question; assert.ok(q);
        const right = answers[q.id], wrong = q.options.find(option => option !== right);
        assert.ok(right && wrong);
        if (round === 1) {
          await leader.getByRole('button',{name:wrong,exact:true}).click();
          // The TV clock is paused: advance it until the host applies the wrong answer (as R-15 does).
          await h.until(async () => await panel(leader).getByText('Locked out',{exact:true}).count() > 0, { label: 'lock-out', timeoutMs: 10000 });
          assert.ok((await panel(leader).innerText()).includes(`Your answer: ${wrong}`));
          assert.equal(await panel(leader).locator('.ka-layout-title > span').filter({hasText:'Locked out'}).evaluate(node => node.getAnimations().length),0,'Locked out has no animations');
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
          await winner.getByRole('button',{name:right,exact:true}).click();
        } else if (teams && round === 2) {
          // One fresh correct answer per side gives equal totals despite the 2:1 split.
          const winningTeam = current.players[1]?.team;
          assert.ok(winningTeam === 0 || winningTeam === 1);
          const opponent = current.players.findIndex(player => player.team !== winningTeam);
          assert.ok(opponent >= 0);
          await required(phones[opponent],'opposite-team phone').getByRole('button',{name:right,exact:true}).click();
        } else await click('Skip');
        await h.until(async () => (await view()).phase === 'reveal', { label: 'reveal', timeoutMs: 10000 });
        if (round === 1) {
          await panel(leader).getByText('Wrong',{exact:true}).waitFor();
          await panel(winner).getByText('Right',{exact:true}).waitFor();
          assert.equal(await panel(winner).locator('.ka-layout-title > span').filter({hasText:'Right'}).evaluate(node => node.getAnimations().filter(animation =>
            animation.effect instanceof KeyframeEffect && animation.effect.getKeyframes().some(frame => String(frame.transform).includes('1.05'))).length),1,'Right has one success pulse');
          assert.equal(await panel(leader).locator('.ka-layout-title > span').filter({hasText:'Wrong'}).evaluate(node => node.getAnimations().length),0,'Wrong has no pulse');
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
          assert.equal((await view()).phase,'scoreboard');
          const next = await continueChoice();
          assert.equal(await next.locator('svg').count(),0);
          await h.settleAnimations(leader);
          await h.shot(`${mode}-continue`,leader);
          await h.shot(`${mode}-continue-tv`);
          const totals = await view();
          for (const [i,phone] of phones.entries()) {
            const player = totals.players[i]; assert.ok(player);
            const expected = placing(totals,player,teams);
            await panel(phone).getByText(expected,{exact:true}).waitFor();
            if (teams) await panel(phone).getByText(`${player.team === 0 ? 'Red' : 'Blue'} team`,{exact:true}).waitFor();
            await h.settleAnimations(phone);
            await h.shot(`${mode}-place-phone${String(i+1)}`,phone);
          }
          if (teams) assert.equal(totals.teamScores[0],totals.teamScores[1],'Teams tie for =1st');
          if (!teams) assert.equal(totals.players.filter(p=>p.score === 0).length,2,'FFA has a tie for second');
          await click('Continue');
        }
      });
      await h.until(async () => (await view()).phase === 'over', { label: 'results', timeoutMs: 10000 });
      // The final standings show each phone's place; the leader's Continue then ends the match (as in R-06).
      const finalContinue = await continueChoice();
      await h.until(async () => await finalContinue.isVisible(), { label: 'final Continue', timeoutMs: 10000 });
      const totals = await view();
      if (teams) assert.equal(totals.teamScores[0],totals.teamScores[1],'Final teams tie for =1st');
      await tvAction(h,leader,'Continue');
      // The TV clock is paused: advance it until the results controls reach the leader's phone.
      await h.until(async () => await h.host.getByRole('main',{name:'Results',exact:true}).isVisible(), { label: 'final controls', timeoutMs: 10000 });
      for (const [i,phone] of phones.entries()) {
        const player = required(totals.players[i],'final player');
        // Phone results: the console-menu phone shows 'Place x · Score y' in .phone-menu-stats; other phones show .phone-results (D-355).
        const results = phone.locator('.phone-results, .phone-menu-stats').filter({hasText:/Place .*Score /}).first();
        await results.waitFor();
        const text = (await results.innerText()).replace(/\s+/g,' ');
        assert.ok(text.includes(`Place ${placing(totals,player,teams)}`) && text.includes(`Score ${String(player.score)}`), `phone results: ${text}`);
        await h.settleAnimations(phone);
        await h.shot(`${mode}-final-place-phone${String(i+1)}`,phone);
      }
    }
  } finally { await h.host.clock.resume(); }
}
