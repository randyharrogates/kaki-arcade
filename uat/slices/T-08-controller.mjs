import { postconditions } from '../../tools/uat/postconditions';
import { faceStation } from '../../tools/uat/walk';
import { measureHitBox } from '../../tools/uat/hit-box';
import { placeController, motionStatusHeight } from '../../packages/platform/src/game/private-placement';
import { EMPTY_SETUP } from '../../packages/platform/src/index';
import { tabaoRush } from '../../games/tabao-rush/src/rules/game';
import { enterLevelPlay, readyPhones } from '../../tools/uat/cook-picker';
import { resizeViewport } from '../../tools/uat/viewport';
import { tvAction } from '../../tools/uat/tv-select';
import { chooseLevel } from './T-17-one-level.mjs';
import assert from 'node:assert/strict';
/** @typedef {{level: import('../../games/tabao-rush/src/rules/state').Level, cooks: readonly import('../../games/tabao-rush/src/index.ts').Cook[], items: readonly import('../../games/tabao-rush/src/index.ts').Item[], actSeen?: boolean, tick: number, timer: {remaining: number, total: number}}} View */
/** @param {import('playwright').Page} page */
async function view(page) {
  return page.evaluate(() => /** @type {{__trControllerView: View}} */ (/** @type {unknown} */ (window)).__trControllerView);
}
/** @param {import('playwright').Page} phone @param {number} x @param {number} y @param {number} ms */
async function stick(phone,x,y,ms) {
  const box = await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-stick').boundingBox();assert.ok(box);
  const cx=box.x+box.width/2,cy=box.y+box.height/2;
  await phone.mouse.move(cx,cy);await phone.mouse.down();
  try { await phone.mouse.move(cx+x*55,cy+y*55);await phone.waitForTimeout(ms); }
  finally { await phone.mouse.up(); }
}
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function controller(h) {
  /** @type {Error[]} */ const appFaults = [];
  const check = postconditions(h, appFaults);
  assert.equal(h.maxPhones,2,'Use --phones 2');
  await h.createRoom();
  const phones=[];
  for(let i=0;i<2;i++) {
    const phone=await h.newPhone();phones.push(phone);
    await resizeViewport(phone, {width:844,height:390});
    const name=`Cook ${String(i+1)}`;await h.openJoin(phone,name);
    await phone.getByRole('button',{name:'Join',exact:true}).click();await h.waitSeated(phone,name);
  }
  const phone=phones[0],second=phones[1];assert.ok(phone&&second);
  // Observe the public TV view and whether real Circle input reached step. No state edits or synthetic inputs.
  const moduleUrl=`/@fs${new URL('../../games/tabao-rush/src/index.ts',import.meta.url).pathname}`;
  await h.host.evaluate(async url=>{
    /** @type {unknown} */
    const imported=await import(/* @vite-ignore */ url);
    const tabaoRush=/** @type {{tabaoRush: {publicView: (state: unknown) => View}}} */ (imported).tabaoRush;
    const original=tabaoRush.publicView.bind(tabaoRush);
    const game=/** @type {typeof import('../../games/tabao-rush/src/index.ts').tabaoRush} */ (/** @type {{tabaoRush:unknown}} */ (imported).tabaoRush);
    const step=game.step.bind(game);
    let actSeen=false;
    game.step=(state,inputs,dt)=>{
      actSeen ||= Boolean(inputs.frames.get('seat-1')?.held && ((inputs.frames.get('seat-1')?.held ?? 0)&(1<<5)));
      return step(state,inputs,dt);
    };
    tabaoRush.publicView=state=>{
      const result=/** @type {View} */ (original(state));
      /** @type {{__trControllerView:View}} */ (/** @type {unknown} */ (window)).__trControllerView={...result,actSeen};
      return result;
    };
  },moduleUrl);
  try {
  await tvAction(h, phone, 'Pick a game');
  await h.host.locator('[data-game="tabao-rush"][data-focused="true"]').waitFor();
  await tvAction(h, phone, 'Select');
  await tvAction(h, phone, 'Start');
  await chooseLevel(h,phone,'kopitiam-first-shift');
  await readyPhones(phones,h.host);
  await enterLevelPlay(phones,h.host);
  await phone.locator('[data-target="cross"]').waitFor();
  } catch (error) { await h.shot('failure-phone', phone); await h.shot('failure-second', second); await h.shot('failure-tv'); throw error; }
  for(const size of [{width:844,height:390},{width:667,height:375},{width:932,height:430}]) {
    await resizeViewport(phone, size);await phone.locator('.ka-layout-engine[data-fits="true"]').waitFor();
    await phone.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{resolve(null);}))));
    const play=await phone.locator('.ka-controller-play').boundingBox();assert.ok(play);
    const stickBox=await phone.locator('[data-part="move"] .ka-stick-slot').boundingBox();assert.ok(stickBox);
    const captureBox=await phone.locator('[data-part="move"] .ka-stick').boundingBox();assert.ok(captureBox);
    await check('D-454 capture covers fixed stick', () => {
      assert.ok(captureBox.x <= stickBox.x && captureBox.y <= stickBox.y && captureBox.x+captureBox.width >= stickBox.x+stickBox.width && captureBox.y+captureBox.height >= stickBox.y+stickBox.height);
      assert.ok(captureBox.width > stickBox.width, 'Free centre remains touchable');
    });
    // D-306's edge ladder is 13 → 8 → 5, not an unconditional 13 px.
    // D-341 reserves motion status in the stick column if a full row cannot fit.
    // Query the shipped pure placement with the actual play area, keeping its floors.
    const player = {id:'seat-1',seat:1,name:'Cook 1',colour:/** @type {const} */ ('seat-1')};
    const state = {...tabaoRush.init(42,[player],{},EMPTY_SETUP),phase:/** @type {const} */ ('play')};
    const layout = tabaoRush.controllerLayout(state,player.id);
    const statusHeight = motionStatusHeight(layout,true);
    const placed = placeController(layout,tabaoRush.privateView(state,player.id),play,true,{},size,statusHeight);
    await check('T-08-controller rendering 81', () => { assert.ok(placed.fits,'Shipped Wok the Fudge placement must fit without scaling below its floors'); });
    const inset = placed.margin;
    await check('D-306 edge inset ladder', () => {
      h.note(`Controller edge inset at ${String(size.width)}`,inset);
      h.note(`Controller play height at ${String(size.width)}`,play.height);
      h.note(`Controller status row height at ${String(size.width)}`,statusHeight);
      h.note(`Controller ring gap at ${String(size.width)}`,placed.gap);
      h.note(`Controller status row width at ${String(size.width)}`,placed.status?.width ?? 0);
      for (const part of placed.parts.filter(part => part.control.kind === 'button')) {
        h.note(`Controller ${part.control.id} width at ${String(size.width)}`,part.width);
        h.note(`Controller ${part.control.id} height at ${String(size.width)}`,part.height);
      }
      assert.ok([13, 8, 5].includes(inset), `Illegal edge inset ${String(inset)}`);
      {
        // D-306: width-specific floor, 13 px minimum rim gap, then edges 13 → 8 → 5.
        // D-465: diagonal face offsets round outward to 1/64 px.
        // D-340/D-341: keep the 21 px full-width status row whenever floors fit;
        // otherwise reserve it only in the stick column. These are decision sizes,
        // independent of the placement result. C-100/D-441 zones preserve this baseline.
        assert.equal(statusHeight, 21, 'D-340: persistent motion status row');
        const floor = size.width >= 844 ? 110 : 89;
        const preferred = size.width === 667 ? 110 : size.width === 932 ? 121 : 110;
        assert.ok(preferred >= floor, 'D-465 preferred sizes respect D-306 floors');
        const floorExtent = Math.ceil(floor + 2 * Math.ceil((floor + 13) / Math.SQRT2 * 64) / 64);
        const fullRowFits = play.height >= floorExtent + 2 * 5 + 21;
        const ringHeight = play.height - (fullRowFits ? 21 : 0);
        const expectedInset = [13, 8, 5].find(edge => ringHeight >= floorExtent + 2 * edge) ?? 5;
        assert.equal(inset, expectedInset,
          `D-306/D-340/D-341: play ${String(play.height)}, status 21, floor ring ${String(floorExtent)}, full row ${String(fullRowFits)}`);
        /** @param {number} diameter @param {number} gap */
        const extent = (diameter, gap) => Math.ceil(diameter + 2 * Math.ceil((diameter + gap) / Math.SQRT2 * 64) / 64);
        const available = Math.floor(Math.min(ringHeight - 2 * expectedInset, play.width - 3 * expectedInset - floor));
        const expectedGap = [34, 21, 13].find(gap => extent(preferred, gap) <= available) ?? 13;
        let expectedFace = preferred;
        while (expectedFace > floor && extent(expectedFace, expectedGap) > available) expectedFace--;
        assert.equal(placed.gap, expectedGap, 'D-306/D-465 gap ladder from independent ring geometry');
        for (const part of placed.parts.filter(part => part.control.kind === 'button')) {
          assert.equal(part.width, expectedFace, 'D-465 face diameter from independent ring geometry');
          assert.equal(part.height, expectedFace, 'D-465 face diameter from independent ring geometry');
        }
        if (inset < 13) {
          assert.equal(placed.gap, 13, 'D-306: ring gaps exhaust before edges yield');
          for (const part of placed.parts.filter(part => part.control.kind === 'button')) {
            assert.equal(part.width, floor, 'D-306: faces reach their floor before edges yield');
            assert.equal(part.height, floor, 'D-306: faces keep their floor');
          }
        }
      }
    });
    await check('T-08-controller rendering 84', () => { assert.ok(stickBox.y>=play.y+inset&&stickBox.x>=play.x+inset
      &&stickBox.y+stickBox.height<=play.y+play.height-inset,
      `Stick violates D-306/D-341 ${String(inset)} px inset at ${String(size.width)}`); });
    for(const id of ['cross','circle','square','triangle']) {
      const box=await measureHitBox(phone.locator(`[data-target="${id}"]`));assert.ok(box);
      await check('T-08-controller rendering 89', () => { assert.ok(box.x>=play.x+inset&&box.y>=play.y+inset
        &&box.x+box.width<=play.x+play.width-inset&&box.y+box.height<=play.y+play.height-inset,
        `${id} ring overflows play area at ${String(size.width)}`); });
      const minimum=size.width>=844?110:89;
      await check('T-08-controller post-condition 93', () => { assert.ok(box.width>=minimum&&box.height>=minimum); });
      const labels=await phone.locator(`[data-target="${id}"] > span`).evaluateAll(nodes=>nodes.map(label=>{
        const rect=label.getBoundingClientRect(),button=label.parentElement?.getBoundingClientRect();
        return {fits:label.scrollWidth<=label.clientWidth,inside:button!==undefined&&rect.left>=button.left&&rect.right<=button.right&&rect.top>=button.top&&rect.bottom<=button.bottom};
      }));
      await check('T-08-controller rendering 98', () => { assert.ok(labels.length>0&&labels.every(label=>label.fits&&label.inside),`${id} label overflows at ${String(size.width)}`); });
    }
    await h.shot(`phone-${String(size.width)}`,phone);
  }
  await resizeViewport(phone, {width:844,height:390});
  await stick(second,0,1,700);
  const before=(await view(h.host)).cooks[0];assert.ok(before);
  const box=await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-stick').boundingBox();assert.ok(box);
  const cx=box.x+box.width/2,cy=box.y+box.height/2;
  await phone.mouse.move(cx,cy);await phone.mouse.down();
  try {
    await h.frameStrip('stick-drag',phone,{frames:8,everyMs:34,checkFrame:async i=>{
      await phone.mouse.move(cx+(i+1)*5,cy);
    }});
    // The host steps on its own clock; hold the stick until the TV shows the cook further right.
    await h.host.waitForFunction(startX=>{
      const cook=/** @type {{__trControllerView?:View}} */ (/** @type {unknown} */ (window)).__trControllerView?.cooks[0];
      return cook !== undefined && cook.x>startX;
    },before.x,{timeout:5000}).catch(async (/** @type {unknown} */ error)=>{ await h.shot('failure-tv-stick'); throw error; });
  } finally { await phone.mouse.up(); }
  const moved=(await view(h.host)).cooks[0];assert.ok(moved);await check('T-08-controller post-condition 118', () => { assert.ok(moved.x>before.x); });
  await h.shot('tv-stick-moved');
  // Route to the crate's standing tile before facing it; x=3.5 is one column east.
  const level = (await view(h.host)).level;
  const crate = level.tiles.findIndex(tile => tile.kind === 'station' && tile.ingredient === 'cucumber');
  assert.ok(crate >= 0, 'Shipped level has a cucumber crate');
  await faceStation(h.host,phone,async()=>{const current=(await view(h.host)).cooks[0];assert.ok(current);return current;},
    level,crate,{x:0,y:-1});
  await phone.getByRole('button',{name:'Pick up',exact:true}).click();
  await h.host.waitForFunction(()=>/** @type {{__trControllerView:View}} */ (/** @type {unknown} */ (window)).__trControllerView.items.some(i=>i.place.kind==='held'&&i.place.cook==='seat-1'));
  await stick(phone,0,1,89);
  await h.shot('tv-picked-up');
  // Face east and throw across open floor so the still captures travel.
  await stick(phone,1,0,89);
  await phone.getByRole('button',{name:'Throw',exact:true}).click();
  await h.host.waitForFunction(()=>/** @type {{__trControllerView:View}} */ (/** @type {unknown} */ (window)).__trControllerView.items.some(i=>i.place.kind==='flight'));
  await h.shot('tv-thrown');
  await stick(phone,-1,0,89);
  const preDash=(await view(h.host)).cooks[0];assert.ok(preDash);
  const dash=phone.getByRole('button',{name:'Dash',exact:true});
  const dashBox=await dash.boundingBox();assert.ok(dashBox);
  await phone.mouse.move(dashBox.x+dashBox.width/2,dashBox.y+dashBox.height/2);await phone.mouse.down();
  await h.host.waitForFunction(before=>{
    const cook=/** @type {{__trControllerView:View}} */ (/** @type {unknown} */ (window)).__trControllerView.cooks[0];
    return cook && Math.hypot(cook.x-before.x,cook.y-before.y)>0.5;
  },preDash);
  const afterDash=(await view(h.host)).cooks[0];assert.ok(afterDash);
  await check('T-08-controller post-condition 145', () => { assert.ok(Math.hypot(afterDash.x-preDash.x,afterDash.y-preDash.y)>0.5); });
  await h.host.waitForFunction(()=>{
    const current=/** @type {{__trControllerView:View}} */ (/** @type {unknown} */ (window)).__trControllerView;
    return current.tick>(current.cooks[0]?.dashReadyAt??Infinity)+5;
  });
  const heldDash=(await view(h.host)).cooks[0];assert.ok(heldDash);
  await check('T-08-controller post-condition 148', () => { assert.equal(heldDash.dashReadyAt,afterDash.dashReadyAt,'held Square must not repeat'); });
  await check('T-08-controller post-condition 149', () => { assert.equal(heldDash.x,afterDash.x); });await check('T-08-controller post-condition 149', () => { assert.equal(heldDash.y,afterDash.y); });
  await phone.mouse.up();
  await dash.click();
  // The second edge starts a fresh cooldown; another immediate press must be ignored.
  await h.host.waitForFunction(previous=>{
    const current=/** @type {{__trControllerView:View}} */ (/** @type {unknown} */ (window)).__trControllerView;
    return (current.cooks[0]?.dashReadyAt??0)>previous;
  },heldDash.dashReadyAt??0);
  const freshDash=(await view(h.host)).cooks[0];assert.ok(freshDash);
  await check('T-08-controller post-condition 161', () => { assert.ok((freshDash.dashReadyAt??0)>(heldDash.dashReadyAt??0),'a fresh press after cooldown must dash'); });
  await dash.click();await phone.waitForTimeout(89);
  const ignoredDash=(await view(h.host)).cooks[0];assert.ok(ignoredDash);
  await check('T-08-controller post-condition 161', () => { assert.equal(ignoredDash.dashReadyAt,freshDash.dashReadyAt); });
  await check('T-08-controller post-condition 162', () => { assert.equal(ignoredDash.x,freshDash.x); });await check('T-08-controller post-condition 162', () => { assert.equal(ignoredDash.y,freshDash.y); });
  await h.shot('tv-dashed');
  const act=await phone.getByRole('button',{name:'Act',exact:true}).boundingBox();assert.ok(act);
  await phone.mouse.move(act.x+act.width/2,act.y+act.height/2);await phone.mouse.down();
  try {
    await h.host.waitForFunction(()=>/** @type {{__trControllerView:View & {actSeen?:boolean}}} */ (/** @type {unknown} */ (window)).__trControllerView.actSeen===true);
    await h.shot('phone-act',phone);
  } finally {await phone.mouse.up();}
  // Start is blocked by the kit schema; exercise the existing shell pause route.
  await tvAction(h, phone, 'Menu');
  const paused=h.host.getByRole('dialog',{name:'Paused',exact:true});
  await paused.waitFor();
  await h.until(()=>paused.getByRole('button',{name:'Resume',exact:true}).evaluate(button=>document.activeElement===button),
    {label:'TV Resume focused',timeoutMs:5000});
  const pausedStatus=phone.locator('.ka-controller-heading .phone-menu-status').getByText('Paused',{exact:true});
  await pausedStatus.waitFor();
  await phone.locator('[data-part="console-menu-stick"]').waitFor();
  const choose=phone.getByRole('button',{name:'Choose',exact:true});
  await choose.waitFor();
  await phone.getByRole('button',{name:'Back',exact:true}).waitFor();
  // Outgoing layout snapshots keep data-part and non-zero boxes while fading.
  // Let finite layout transitions finish, then inspect paint AND real pointer reachability.
  await phone.locator('.ka-controller-play').evaluate(async root => {
    await Promise.allSettled(root.getAnimations({subtree:true})
      .filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity)
      .map(animation => animation.finished));
  });
  const pausedParts=await phone.locator('.ka-controller-play [data-part]').evaluateAll(nodes=>nodes.map(node=>{
    const elements=[node,...node.querySelectorAll('*')];
    const painted=elements.some(element=>{
      const rect=element.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.right<=0 || rect.bottom<=0
        || rect.left>=innerWidth || rect.top>=innerHeight) return false;
      /** @type {Element | null} */
      let ancestor=element;
      while (ancestor) {
        const style=getComputedStyle(ancestor);
        if (style.display==='none' || style.visibility!=='visible' || Number(style.opacity)===0) return false;
        ancestor=ancestor.parentElement;
      }
      return true;
    });
    // Do not exclude aria-hidden from this probe: it does not prevent pointer input.
    const hitTestable=elements.some(element=>{
      if (element.closest('[inert], [hidden]')) return false;
      const rect=element.getBoundingClientRect();
      for (const x of [0.1,0.3,0.5,0.7,0.9]) for (const y of [0.1,0.3,0.5,0.7,0.9]) {
        const hit=document.elementFromPoint(rect.left+rect.width*x,rect.top+rect.height*y);
        if (hit && node.contains(hit)) return true;
      }
      return false;
    });
    return {id:node.getAttribute('data-part'),painted,hitTestable,
      excluded:Boolean(node.closest('[inert], [aria-hidden="true"], [hidden]'))};
  }));
  h.note(`Paused controller part paint and pointer audit: ${JSON.stringify(pausedParts)}`,pausedParts.length);
  const remoteParts=['console-menu-back','console-menu-choose','console-menu-stick','unused-face-left','unused-face-top'];
  await check('T-08-controller post-condition 185', () => {
    assert.deepEqual(pausedParts.filter(part=>part.painted || part.hitTestable).map(part=>part.id).sort(),remoteParts,
      'D-348/D-355 paused phone must show only the console remote parts; no game part may be painted or hit-testable');
    assert.deepEqual(pausedParts.filter(part=>part.painted && part.hitTestable && !part.excluded).map(part=>part.id).sort(),remoteParts,
      'Every paused console remote part must be visible, hit-testable and neither inert nor aria-hidden');
  });
  await phone.locator('[data-part="console-menu-stick"] .ka-stick').waitFor();
  await h.shot('tv-paused');
  await h.shot('phone-paused',phone);
  const pausedView=await view(h.host);
  await choose.click();
  await paused.waitFor({state:'hidden'});
  await h.host.waitForFunction(before=>{
    const current=/** @type {{__trControllerView:View}} */ (/** @type {unknown} */ (window)).__trControllerView;
    return current.tick>before.tick && current.timer.remaining<before.timer.remaining;
  },pausedView,{timeout:5000});
  await pausedStatus.waitFor({state:'hidden'});
  await phone.locator('[data-part="move"] .ka-stick').waitFor();
  for(const id of ['cross','circle','square','triangle']) await phone.locator(`[data-target="${id}"]`).waitFor();
  for(const id of ['console-menu-stick','console-menu-choose','console-menu-back','unused-face-left','unused-face-top']) {
    await phone.locator(`[data-part="${id}"]`).waitFor({state:'hidden'});
  }
  await h.shot('tv-resumed');
  await h.shot('phone-resumed',phone);
  if (appFaults.length) throw new AggregateError(appFaults, 'T-08-controller: App faults found; independent post-conditions completed');
}
