import { observePhoneWire, phoneWire, assertControllerMessages } from './X-23-wire.mjs';
import { checkLayout } from '../../packages/platform/src/game/layout';
import { decodeHostMessage } from '../../packages/protocol/src/channel';
import { waitForRoundEnd } from '../../tools/uat/round-end';
import { stationLabel } from '../../games/tabao-rush/src/rules/route';
import { TUTORIAL_STEPS } from '../../games/tabao-rush/src/rules/tutorial';
import { readyPhones } from '../../tools/uat/cook-picker';
import { resizeViewport } from '../../tools/uat/viewport';
import { tvAction } from '../../tools/uat/tv-select';
import { chooseLevel } from './T-17-one-level.mjs';
import assert from 'node:assert/strict';
import { floorRoute, floorWaitingTiles, tutorialCounterPoints, tutorialLeadRoutes, walkPoints } from '../../tools/uat/walk';
/** @typedef {import('playwright').Page} Page */
/** Read only the renderer's public snapshot; every action goes through a paired phone. @param {Page} host */
async function view(host) {
  return /** @type {import('../../games/tabao-rush/host/model.ts').View} */ (await host.evaluate(() => /** @type {unknown} */ (Reflect.get(document.querySelector('.tr-tutorial')?.parentElement ?? {}, '__trView'))));
}
/** @param {Page} host @param {Page} phone @param {string} id @param {number} x @param {number} y */
async function walk(host, phone, id, x, y) {
  await walkPoints(phone, async () => {
    const cook = (await view(host)).cooks.find(c => c.id === id); assert.ok(cook); return cook;
  }, [{ x, y }], 0.12);
}
/** @param {Page} phone @param {string} control @param {number} ms */
async function hold(phone, control, ms) {
  const box = await phone.locator(`[data-part="${control}"] button`).boundingBox(); assert.ok(box);
  await phone.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await phone.mouse.down();
  try { await phone.waitForTimeout(ms); } finally { await phone.mouse.up(); }
}
/** @param {import('../../tools/uat/harness.ts').Harness} h @param {Page} phone @param {string} id @param {number} x @param {boolean} [south] @param {boolean} [cucumber] */
async function counter(h, phone, id, x, south=false, cucumber=false) {
  const host = h.host;
  const cook = (await view(host)).cooks.find(c => c.id === id); assert.ok(cook);
  for (const point of tutorialCounterPoints(cook, x, south, cucumber)) await walk(host, phone, id, point.x, point.y);
  // The last small correction can leave the cook facing diagonally, with no target tile.
  // Push straight towards the counter until the cook has a target to act on.
  const stick = phone.locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-stick');
  await h.until(async () => await stick.count() === 1, { label: 'Exactly one live stick', timeoutMs: 5000 });
  assert.equal(await stick.count(), 1, 'Exactly one live stick');
  const box = await stick.boundingBox(); assert.ok(box);
  const anchor = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await phone.mouse.move(anchor.x, anchor.y); await phone.mouse.down();
  try {
    await phone.mouse.move(anchor.x, anchor.y + (south?89:-89));
    await h.until(async () => {
      const cook = (await view(host)).cooks.find(c => c.id === id); assert.ok(cook);
      return cook.targetTile === (cucumber?30:(south?40:8)+Math.floor(x));
    }, { label: `Cook ${id} at the counter must have a target tile`, timeoutMs: 5000 });
  } catch (error) {
    const last = (await view(host)).cooks.find(c => c.id === id);
    throw new Error(`Cook ${id} at the counter has no target tile: ${JSON.stringify(last)}`, { cause: error });
  } finally { h.note(`${id} counter square-up pushes`, 1); await phone.mouse.up(); }
}
/** A cross tap can be dropped (UAT pitfall): press until the cook is (or is not) holding something,
 * or until `ended` says the press already moved the tutorial on.
 * @param {import('../../tools/uat/harness.ts').Harness} h @param {Page} phone @param {string} id @param {boolean} wantHolding @param {string} what @param {() => Promise<boolean>} [ended] */
export async function crossUntil(h, phone, id, wantHolding, what, ended) {
  const holding = async () => (await view(h.host)).items.some(item => item.place.kind === 'held' && item.place.cook === id);
  let presses = 0;
  try { for (let cycle = 0; cycle < 5; cycle++) {
    if ((ended && await ended()) || await holding() === wantHolding) { if (await h.confirmStable(async () => (ended ? await ended() : false) || await holding() === wantHolding)) return; }
    await hold(phone, 'cross', 150); presses++;
    // Cross toggles pick up and put down: give the TV time to apply this press before judging it,
    // or a second press undoes the first.
    try {
      await h.until(async () => (ended ? await ended() : false) || await holding() === wantHolding,
        { label: `${id} ${what}: acknowledge cross press ${String(presses)}`, timeoutMs: 1500 });
      if (await h.confirmStable(async () => (ended ? await ended() : false) || await holding() === wantHolding)) return;
    } catch (error) {
      if (!(error instanceof Error) || !error.message.includes('phase wait timed out')) throw error;
    }
  }
  const state = await view(h.host); const me = state.cooks.find(c => c.id === id);
  throw new Error(`Dropped taps: ${id} ${what} not done after ${String(presses)} cross presses; cook ${JSON.stringify(me)}; items ${JSON.stringify(state.items.map(item => item.place))}`);
  } finally { h.note(`${id} ${what} cross presses`, presses); }
}

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function tutorial(h) {
  assert.equal(h.maxPhones, 3, 'Use --phones 3');
  await h.createRoom();
  await h.host.clock.install();
  /** @type {Page[]} */ const phones = [];
  for (let index = 0; index < 3; index++) {
    const phone = await h.newPhone(); phones.push(phone); await resizeViewport(phone, { width: 844, height: 390 });
    await phone.addInitScript(observePhoneWire);
    await h.openJoin(phone, `Cook ${String(index + 1)}`); await phone.getByRole('button', { name: 'Join', exact: true }).click(); await h.waitSeated(phone, `Cook ${String(index + 1)}`);
  }
  const leaderPhone = phones[0], otherPhone = phones[1];
  assert.ok(leaderPhone && otherPhone);
  const leader = leaderPhone, other = otherPhone;
  async function start() {
    await leader.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click();
    await h.host.locator('[data-game="tabao-rush"][data-focused="true"]').waitFor();
    await tvAction(h, leader, 'Select');
    await tvAction(h, leader, 'Start');
    await chooseLevel(h,leader);
    const tutorialUp = h.host.locator('.tr-tutorial[data-step="1"]:not([hidden])');
    await readyPhones(phones,h.host);
    await tutorialUp.waitFor();
    const state = await view(h.host), level = state.level;
    const lead = state.cooks.find(c => c.id === 'seat-1'); assert.ok(lead);
    const routes = tutorialLeadRoutes(level, lead, [9,11,43,30,11,42,41,43,41,11,41,14]);
    const waiting = floorWaitingTiles(level, routes.slice(0,-1), phones.length-1, routes.slice(-1));
    // Move seat 2 into the alcove first; occupied tiles include cooks still at spawn.
    for (let index=1;index<phones.length;index++) {
      const goal=waiting[index-1];assert.ok(goal!==undefined);
      // Cook 3 waits in the open middle, clear of the Serve and Chop symbols.
      await park(index, index === 2 ? 28 : goal);
    }
  }
  /** @param {number} index @param {number} goal */
  async function park(index, goal) {
    const phone=phones[index];assert.ok(phone);const id=`seat-${String(index+1)}`;
    const state=await view(h.host),level=state.level;
    const cook=state.cooks.find(c=>c.id===id);assert.ok(cook);
    const blocked=new Set(state.cooks.filter(c=>c.id!==id).map(c=>Math.floor(c.y)*level.width+Math.floor(c.x)));
    const route=floorRoute(level,cook,goal,blocked);
    await walkPoints(phone,async()=>{const current=(await view(h.host)).cooks.find(c=>c.id===id);assert.ok(current);return current;},
      route.map(tile=>({x:tile%level.width+0.5,y:Math.floor(tile/level.width)+0.5})),0.12);
  }
  /** @param {number} step */
  async function stills(step) {
    if (step === 5) await park(2, 28);
    await h.host.locator(`.tr-tutorial[data-step="${String(step)}"]:not([hidden])`).waitFor();
    await resizeViewport(h.host, { width: 1920, height: 1080 }); await h.shot(`tv-step-${String(step)}`);
    const signs=await h.host.evaluate(()=>{
      const root=/** @type {{__trView:import('../../games/tabao-rush/host/model.ts').View,__trObserve:()=>{labels:unknown[],stationHints:{text:string,tile:number}[],stationSymbols:{operation:string}[]}}} */ (/** @type {unknown} */ (document.querySelector('.tr-tutorial')?.parentElement));
      const {labels,stationHints,stationSymbols}=root.__trObserve();
      return {labels,hints:stationHints,operations:stationSymbols.map(s=>s.operation),level:root.__trView.level,targets:root.__trView.cooks.map(c=>c.targetTile)};
    });
    assert.equal(signs.labels.length,0,'Tutorial bins and action stations have no permanent words');
    for(const operation of ['chop','grill','plating','serving'])assert.ok(signs.operations.includes(operation),operation+' station symbol');
    const expected=new Set(signs.targets.filter(tile=>tile!==null&&stationLabel(signs.level,tile)));
    assert.deepEqual(new Set(signs.hints.map(hint=>hint.tile)),expected,'Hints follow only the tiles within reach and ahead of a cook');
    for(const hint of signs.hints)assert.equal(hint.text,stationLabel(signs.level,hint.tile));
    // TR-055: the shipped tutorial has a right-hand DOM panel and a kitchen target.
    const lesson = TUTORIAL_STEPS[step - 1]; assert.ok(lesson);
    const panel = h.host.locator('.tr-tutorial-rail');
    await panel.getByText(`Satay · step ${String(step)} of 9`,{exact:true}).waitFor();
    await panel.getByRole('heading',{name:lesson.title,exact:true}).waitFor();
    await panel.getByText(lesson.instruction,{exact:true}).waitFor();
    await panel.getByText('Leader: Skip at the top of your phone',{exact:true}).waitFor();
    const rows = panel.locator('.tr-tutorial-steps li');
    assert.equal(await rows.count(),5);
    assert.equal(await panel.locator('li[data-state="current"]').count(),1);
    for (let i=0;i<5;i++) {
      assert.equal(await rows.nth(i).getAttribute('data-state'),i < lesson.group ? 'done' : i === lesson.group ? 'current' : 'next');
      assert.equal(await rows.nth(i).locator('.tr-tutorial-number').textContent(),i < lesson.group ? '✓' : String(i+1));
    }
    const ring = h.host.locator('.tr-tutorial-ring');
    await ring.waitFor();
    const target = await ring.boundingBox(), rail = await panel.boundingBox();
    assert.ok(target && rail && target.width > 0 && target.height > 0 && target.x >= 0 && target.x + target.width < rail.x,
      'Tutorial glowing target must remain in the kitchen left of the panel');
    assert.ok(await ring.evaluate(node => {
      const style=getComputedStyle(node);
      return parseFloat(style.borderTopWidth)>0 && style.borderTopStyle==='solid' && style.borderTopColor!=='rgba(0, 0, 0, 0)';
    }), 'Tutorial target has a visible ring stroke');
    await h.shot(`phone-leader-step-${String(step)}`, leader); await h.shot(`phone-cook-step-${String(step)}`, other);
    assert.equal(await other.getByRole('button', { name: 'Skip tutorial', exact: true }).count(), 0);
    if (step === 1) { await resizeViewport(h.host, { width: 1280, height: 720 }); await h.shot('tv-step-1-1280'); await resizeViewport(h.host, { width: 1920, height: 1080 }); }
  }
  /** Hold circle until the same ingredient on the faced board is chopped.
   * @param {Page} phone @param {string} id */
  async function chopUntil(phone, id) {
    const state = await view(h.host); const cook = state.cooks.find(c => c.id === id); assert.ok(cook);
    const item = state.items.find(item => item.place.kind === 'counter' && item.place.tile === cook.targetTile);
    assert.ok(item, `Cook ${id} must have an ingredient on its target tile`);
    const box = await phone.locator('[data-part="circle"] button').boundingBox(); assert.ok(box);
    await phone.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await phone.mouse.down();
    try {
      await h.until(async () => { return (await view(h.host)).items.some(current => current.id === item.id && current.kind === 'chopped'); },
        { label: `${id} chops item ${String(item.id)} on tile ${String(cook.targetTile)}`, timeoutMs: 30000 });
    } catch (error) {
      const last = await view(h.host);
      throw new Error(`Chop station tile ${String(cook.targetTile)} did not finish: station ${JSON.stringify(last.stations.find(s => s.tile === cook.targetTile))}; cook ${JSON.stringify(last.cooks.find(c => c.id === id))}; item ${JSON.stringify(last.items.find(current => current.id === item.id))}`, { cause: error });
    } finally { h.note(`${id} chop holds`, 1); await phone.mouse.up(); } // one continuous hold; polls are not presses
  }
  /** The view uses zero-based lessons; screenshots use one-based lesson numbers. @param {number} step */
  async function lessonAdvanced(step) {
    await h.until(async () => {
      const state = await view(h.host);
      return step === 9 ? state.phase === 'play' : state.phase === 'tutorial' && state.tutorial?.step === step;
    }, { label: `Tutorial lesson ${String(step)} actions advance to ${step === 9 ? 'the real round' : `lesson ${String(step + 1)}`}`, timeoutMs: 15000 });
  }
  /** @param {number} tile */
  async function face(tile) {
    // The cucumber diagonal crosses 28: move the spare only during this trip,
    // then return it before the next still. No waiting cook covers Serve.
    if (tile === 30) await park(2, 22);
    await counter(h,leader,'seat-1',tile%8+0.5,tile>=40,tile===30); }
  /** @param {number} tile @param {boolean} held @param {string} action */
  async function transfer(tile,held,action) { await face(tile);await crossUntil(h,leader,'seat-1',held,action); }
  await h.step('Start and capture the first lesson', async () => { await start(); await stills(1); });
  await h.step('Pick satay, chop and grill through paired controls',async()=>{
    await transfer(9,true,'pick satay');await lessonAdvanced(1);await stills(2);
    await transfer(11,false,'place satay');await chopUntil(leader,'seat-1');await lessonAdvanced(2);await stills(3);
    await crossUntil(h,leader,'seat-1',true,'take chopped satay');await transfer(43,false,'place at Grill');
    await h.until(async()=>{const s=(await view(h.host)).stations.find(s=>s.tile===43);return !!s&&s.progress>=s.total/2;},{label:'Grill reaches turn point',timeoutMs:30000});
    await hold(leader,'circle',150);
    await lessonAdvanced(3);await stills(4);
  },120000);
  await h.step('Chop cucumber and set out a plate',async()=>{
    await transfer(30,true,'pick cucumber');await lessonAdvanced(4);await stills(5);
    await transfer(11,false,'place cucumber');await chopUntil(leader,'seat-1');await lessonAdvanced(5);await stills(6);
    await transfer(42,true,'take plate');await transfer(41,false,'set plate');await lessonAdvanced(6);await stills(7);
  },120000);
  await h.step('Combine cooked satay and chopped cucumber, then serve',async()=>{
    await transfer(43,true,'take satay');await transfer(41,false,'add satay');await lessonAdvanced(7);await stills(8);
    await transfer(11,true,'take cucumber');await transfer(41,false,'add cucumber');await lessonAdvanced(8);await stills(9);
    await crossUntil(h,leader,'seat-1',true,'take complete dish');// Tile 22 is needed only for serving. Its spare moves to the now finished cucumber approach.
    const state=await view(h.host),lead=state.cooks.find(c=>c.id==='seat-1');assert.ok(lead);
    const remaining=tutorialLeadRoutes(state.level,lead,[14]);
    const crate=state.level.tiles.findIndex(tile=>tile.kind==='station'&&tile.ingredient==='cucumber');
    assert.ok(crate>=0);
    const goal=crate+state.level.width;
    assert.equal(state.level.tiles[goal]?.kind,'floor');
    assert.ok(remaining.every(route=>!route.includes(goal)), 'Relocated spare avoids every remaining lead route');
    await park(2,goal);await face(14);
    await crossUntil(h,leader,'seat-1',false,'serve satay',async()=>(await view(h.host)).phase==='play');
    await lessonAdvanced(9);await h.shot('tv-first-real-round');
  },120000);
  await h.step('NET-001 phones receive Wok the Fudge controls during the first dish', async () => {
    for (const [index, phone] of phones.entries()) {
      await h.check(`Seat ${String(index + 1)} exchanges inputs and controller messages`, async () => {
        const wire = await phoneWire(phone);
        assertControllerMessages(wire.received);
        assert.ok(wire.inputs > 0, 'A real phone input reached the data channel');
        let kitchenLayouts = 0;
        let nullViews = 0;
        for (const raw of wire.received) {
          const packet = decodeHostMessage(raw);
          assert.ok(packet.ok);
          if (packet.value.t !== 'layout' && packet.value.t !== 'view') continue;
          // Inspect nested payloads too: the protocol intentionally treats them as JSON.
          assert.ok(typeof raw === 'string');
          assert.doesNotMatch(raw, /"(?:cooks|stations|kitchens|orderEvents|inventory|botPlans|rng)"\s*:/);
          if (packet.value.t === 'view') {
            const view = packet.value.view;
            if (view === null) nullViews++;
            // assertControllerMessages has already validated the shell view kind.
            else assert.ok(typeof view === 'object' && !Array.isArray(view) && 'kind' in view,
              'Wok the Fudge never sends a non-null game private view');
            continue;
          }
          const layout = packet.value.layout;
          assert.deepEqual(checkLayout(layout), []);
          if (layout && typeof layout === 'object' && !Array.isArray(layout)
            && Array.isArray(layout.controls) && layout.controls.some(control => control
              && typeof control === 'object' && !Array.isArray(control) && control.id === 'wok-toss')) kitchenLayouts++;
        }
        assert.ok(nullViews > 0, 'Phone received the empty game private view');
        assert.ok(kitchenLayouts > 0, 'Capture includes a Wok the Fudge gameplay layout');
        const seat = `Wok the Fudge seat ${String(index + 1)}`;
        h.note(`${seat} input messages`, wire.inputs);
        h.note(`${seat} control messages`, wire.received.length);
        h.note(`${seat} kitchen layouts`, kitchenLayouts);
        h.note(`${seat} empty private views`, nullViews);
      });
    }
  });
  await h.step('After a completed real round the same room has no tutorial', async () => {
    await waitForRoundEnd(h.host, phones, () => view(h.host), 240000);
    await tvAction(h, leader, 'Play again');
    await chooseLevel(h,leader);
    const pickerGone = h.host.locator('.tr-cook-picker[hidden]');
    await h.host.locator('.tr-cook-picker:not([hidden])').waitFor();
    // The last Ready starts the round at once, so the picker hiding also counts as acknowledged.
    await readyPhones(phones,h.host);
    await pickerGone.waitFor({ state: 'attached' });
    assert.equal((await view(h.host)).phase, 'play'); assert.equal(await leader.getByRole('button', { name: 'Skip tutorial', exact: true }).count(), 0); await h.shot('tv-second-round-no-tutorial');
  }, 270000);
  await h.step('New room with reduced motion and leader skip at step two', async () => {
    await h.newRoom();
    for (const [index, phone] of phones.entries()) {
      await phone.emulateMedia({ reducedMotion: 'reduce' });
      // A new group: forget the old room's seat and device, then join the new code.
      await h.resetPhone(phone);
      await h.openJoin(phone, `Cook ${String(index + 1)}`); await phone.getByRole('button', { name: 'Join', exact: true }).click(); await h.waitSeated(phone, `Cook ${String(index + 1)}`);
    }
    await h.host.emulateMedia({ reducedMotion: 'reduce' }); await start(); await transfer(9,true,'pick satay'); await lessonAdvanced(1);
    await h.host.locator('.tr-tutorial[data-step="2"]').waitFor(); await h.shot('tv-skip-step-2');
    await leader.getByRole('button', { name: 'Skip tutorial', exact: true }).click();
    await lessonAdvanced(9);
    await h.host.locator('.tr-tutorial[hidden]').waitFor({ state: 'attached' }); assert.equal((await view(h.host)).phase, 'play'); await h.shot('tv-skipped-real-round');
  }, 120000);
}
