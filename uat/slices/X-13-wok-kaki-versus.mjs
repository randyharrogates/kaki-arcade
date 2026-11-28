import { kitchenFit } from '../../games/tabao-rush/host/content-bounds';
import { TILE, DEPTH, projectX, projectY } from '../../games/tabao-rush/host/model';
import { duration } from '../../packages/ui/src/motion-tokens';
import { isDeepStrictEqual } from 'node:util';
import { waitForRoundEnd } from '../../tools/uat/round-end';
import { coopResults, postconditions } from '../../tools/uat/postconditions';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { prepareController } from '../../tools/uat/controller';
import { assertClockRunning, resumeClock, clockInstalled } from '../../tools/uat/helpers';
import { resizeViewport } from '../../tools/uat/viewport';
import assert from 'node:assert/strict';
import { focusSetting, waitSettingsSettled, remotePress } from '../../tools/uat/tv-select';
import { floorRoute, walkPoints, stationWorkDone } from '../../tools/uat/walk';
import { chooseLevel, joinPhones, view, stick } from './T-17-one-level.mjs';

/** TR-052, TR-053, TR-056, TR-057, TR-058; D-358/368/374/376.
 * Integrator: --phones 8 --timeout-min 50 --max-mb 128 --frames.
 * Nine real-time, seed-808 rounds; no simulation/state replacement or host-only fast-forward.
 * T-16 must be integrated before running the level-7 regression.
 * @typedef {import('../../tools/uat/harness.ts').Harness} Harness
 * @typedef {import('playwright').Page} Page
 * @typedef {import('../../games/tabao-rush/host/model.ts').View} View
 * @typedef {{frames:number,elapsedMs:number,advanceMs:number,maxFrameMs:number,maxAdvanceMs:number,droppedMs:number,resyncs:number,debtAtCap:number,steps:number[]}} ClockCounters
 */
/** @type {Page[]} */
let activePhones=[];
const engine='.ka-layout-engine:not(.ka-layout-ghost)';
/** @param {Page} p @param {string} part */
const button=(p,part)=>p.locator(`${engine} [data-part="${part}"] button`);
/** @param {View} v @param {number} seat */
function player(v,seat) {const p=v.players.find(p=>p.seat===seat&&!p.bot);assert.ok(p,`Human seat ${String(seat)}`);return p;}
/** @param {View} v @param {number} seat */
function cook(v,seat) {const c=v.cooks.find(c=>c.id===player(v,seat).id);assert.ok(c);return c;}
/** @param {View} v @param {number} seat */
const held=(v,seat)=>v.items.find(i=>i.place.kind==='held'&&i.place.cook===cook(v,seat).id);

/** Read stock and sprites in the same browser turn so a refill cannot split the sample.
 * @param {Page} host */
async function kitchenSigns(host) {
  return host.evaluate(()=>{
    /** @typedef {ReturnType<typeof import('../../games/tabao-rush/host/uat-observer').observeSprite>} Sprite */
    /** @typedef {{tile:number,kind:string,stock:number|null,ingredient:string|null}&Sprite} PantrySign */
    const root=/** @type {{__trView:View,__trObserve:()=>{twistSymbols:PantrySign[],pantryStock:({tile:number,ingredient:string}&Sprite)[],trolleySymbol:({tile:number}&Sprite)|null}}} */ (/** @type {unknown} */ (document.querySelector('[data-tr-texture-bytes]')));
    const state=root.__trView, observed=root.__trObserve();
    return {
      expected:(state.level.twists ?? []).filter(t=>t.kind==='shared-pantry').flatMap(t=>
        (t.tiles ?? []).map((tile,index)=>({tile,ingredient:index===0?t.ingredient:'plates',stock:index===0?state.pantry?.ingredient:state.pantry?.plates}))),
      supplies:observed.pantryStock,
      pantry:observed.twistSymbols.filter(s=>s.kind==='shared-pantry'),
      columns:state.level.width,rows:state.level.height,trolleyTile:state.trolley?.tile ?? null,trolley:observed.trolleySymbol,
    };
  });
}

/** Retry only after observing the intended effect on the TV.
 * @param {Harness} h @param {Page} p @param {string} part @param {()=>Promise<boolean>} done */
async function press(h,p,part,done) {
  if (part === 'console-menu-choose' || part === 'console-menu-back') {
    await remotePress(h, p, part === 'console-menu-choose' ? 'Circle' : 'Cross', done, `${part} acknowledged`, { expect: 'group' });
    return;
  }
  for(let n=1;n<=5;n++) {
    if (await done()) return;
    await h.until(() => button(p,part).isVisible(), {label:`${part} mounted`,timeoutMs:15000});
    await button(p,part).click();
    // Observe the authoritative acknowledgement on the running clock.
    try {await h.until(done,{label:`${part} acknowledged`,timeoutMs:1800});h.note(`${part} presses`,n);return;}
    catch(error) {if(n===5)throw error;}
  }
}

/** New real room, reused phone contexts, supported development level selector and detail codec.
 * @param {Harness} h @param {Page[]} phones @param {number} count @param {string} level @param {'full'|'half'} detail */
async function room(h,phones,count,level,detail) {
  await h.newRoom();
  await h.host.evaluate(({level,detail})=>{
    Reflect.set(window, '__kakiClock', { frames: 0, elapsedMs: 0, advanceMs: 0, maxFrameMs: 0, maxAdvanceMs: 0, droppedMs: 0, resyncs: 0, debtAtCap: 0, steps: [0,0,0,0,0,0,0] });
    localStorage.setItem('kaki.host-device.platform.settings',JSON.stringify({schemaVersion:2,data:{detailMode:detail==='half'?'lower':'full',measurement:null,music:55,effects:70}}));
    const url=new URL(location.href);url.searchParams.delete('level');url.searchParams.set('uatLevel',level);history.replaceState(null,'',url);
    const original=crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues=array=>{if(array instanceof Uint32Array&&array.length===1){array[0]=808;return array;}return original(array);};
  },{level,detail});
  // Use the normal level selector: ?level bypasses it in the development registry.
  // Seed override affects only one-word draws.
  for(const p of phones) {if(await p.evaluate(()=>!!document.fullscreenElement))await p.evaluate(()=>document.exitFullscreen());await h.resetPhone(p);}
  activePhones=await joinPhones(h,count,phones);
  return activePhones;
}

/** @param {Harness} h @param {Page[]} phones @param {boolean} versus @param {boolean} uneven */
async function setup(h,phones,versus,uneven=false) {
  const leader=phones[0];assert.ok(leader);
  await leader.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click();
  await h.host.locator('[data-game="tabao-rush"][data-focused="true"]').waitFor();
  await press(h,leader,'console-menu-choose',()=>h.host.locator('.game-setup-mirror').isVisible());
  // D-402/D-404: optional Teams remains in game setup; cook Team size is co-op only.
  await waitSettingsSettled(h);
  await focusSetting(h,leader,'Teams');
  const teams=h.host.locator('.setup-mirror-row').filter({has:h.host.getByText('Teams',{exact:true})});
  const teamState=async()=> (await teams.locator('dd').innerText()).trim();
  assert.match(await teamState(),/^Off(?: · Teams need 2 players)?$/,'New room starts with Teams Off');
  if(versus) {
    await remotePress(h,leader,'Right',async()=>await teamState()==='On','TV Teams On (TR-052)', { expect: 'value', delta: 'toggle' });
    // Toggling rebuilds settings asynchronously. Observe completion before moving focus.
    await waitSettingsSettled(h);
    assert.equal(await teamState(),'On','Teams remains On after settings rebuild');
  }
  await focusSetting(h,leader,'○ Start');
  if(versus)assert.equal(await teamState(),'On');
  else assert.match(await teamState(),/^Off(?: · Teams need 2 players)?$/);
  const destination=()=>versus?h.host.getByRole('main',{name:'Team setup',exact:true}).isVisible():h.host.getByRole('region',{name:'Pick a level'}).isVisible();
  await press(h,leader,'console-menu-choose',async()=>{
    if(await destination())return true;
    assert.equal(await h.host.getByRole('heading',{name:'Pick your cook',exact:true}).isVisible(),false,
      `App fault (TR-052/PLAT-025, D-404): Start skipped ${versus?'Team setup':'Pick a level'} for the cook picker`);
    return false;
  });
  if(versus) {
    // Exercise every own marker while the initial split is balanced: a side's
    // last human cannot leave it. Only then form the requested 3-vs-1 split.
    for(const [i,p] of phones.entries()) {
      const marker=h.host.locator(`.team-player[data-seat="${String(i+1)}"]`);
      await marker.waitFor();
      const initial=Number(await marker.getAttribute('data-team'));
      assert.ok(initial===0||initial===1,'TV marker has a side');
      for(const target of [1-initial,initial]) {
        for(let n=0;n<5&&await marker.getAttribute('data-team')!==String(target);n++)await stick(p,target===0?-1:1,0,89);
        assert.equal(await marker.getAttribute('data-team'),String(target),`Seat ${String(i+1)} moves its own TV marker`);
      }
    }
    for(const [i,p] of phones.entries()) {
      const team=uneven?(i===3?1:0):i%2;
      const marker=h.host.locator(`.team-player[data-seat="${String(i+1)}"]`);
      for(let n=0;n<5&&await marker.getAttribute('data-team')!==String(team);n++)await stick(p,team===0?-1:1,0,89);
      assert.equal(await marker.getAttribute('data-team'),String(team));
    }
    await h.shot(`tv-${uneven?'3-humans-against-1':'2v2'}-team-selection`);
    // Team screen initially focuses Start; own-stick moves leave that focus intact.
    await press(h,leader,'console-menu-choose',()=>h.host.getByRole('region',{name:'Pick a level'}).isVisible());
  }
  const selectedLevel = await h.host.evaluate(() => new URL(location.href).searchParams.get('uatLevel'));
  assert.ok(selectedLevel, 'Scenario names the intended level');
  await chooseLevel(h, leader, selectedLevel);
  await h.until(async()=>(await view(h.host)).phase==='pick',{label:'Cook picker mounted',timeoutMs:30000});
  const picked=await view(h.host);
  assert.equal(picked.level.id,selectedLevel,'TV selected the scenario level');
  assert.equal(picked.versus===true,versus,'TV Teams choice determines round mode');
  if(versus)for(const [i] of phones.entries())assert.equal(player(picked,i+1).team,uneven?(i===3?1:0):i%2,'TV team assignment reaches the cook picker');
}

/** One physical flick, released before host polling; never hold through picker repeats.
 * @param {Harness} h @param {Page} phone @param {number} seat
 * @param {number} x @param {number} y @param {()=>Promise<boolean>} done @param {string} label @param {number} [timeoutMs] */
async function cookMove(h,phone,seat,x,y,done,label,timeoutMs=5000) {
  let presses=0;
  try {
    // Real flicks must run on a live TV clock. Do not lengthen/retry a lost
    // analogue pulse: the app must preserve deliberate input until stepped.
    await assertClockRunning(h.host,`${label}: before cook flick`);
    const part=phone.locator(`${engine} [data-part="move"] .ka-stick`);
    await part.waitFor({state:'visible'});
    const box=await part.boundingBox();assert.ok(box,'Live cook stick has bounds');
    const cx=box.x+box.width/2,cy=box.y+box.height/2;
    await phone.mouse.move(cx,cy);await phone.mouse.down();presses++;
    try {
      await phone.mouse.move(cx+x*89,cy+y*89);
      await delay(80);
    } finally {await phone.mouse.up();}
    await h.until(done,{label,stepMs:16,timeoutMs});
    await h.until(async()=>{
      const v=await view(h.host),pick=v.picks?.find(p=>p.player===player(v,seat).id);
      assert.ok(pick,'Human has a cook pick after flick');
      assert.notEqual(pick.direction,undefined,'Cook stick publishes direction after flick');
      return pick.direction===0;
    },{label:`${label}: stick neutral`,stepMs:16,timeoutMs:5000});
    assert.ok(await done(),`${label}: exact destination retained after neutral`);
  } finally {h.note(`${label} presses`,presses);}
}

/** Reach an exact cook tile one step at a time, acknowledging release between steps.
 * @param {Harness} h @param {Page} phone @param {number} seat @param {number} target */
async function cookTarget(h,phone,seat,target) {
  assert.ok(Number.isInteger(target)&&target>=0&&target<8,'Cook grid target');
  const own=async()=>{
    const v=await view(h.host);
    assert.ok(v.picks,`Missing picks for seat ${String(seat)}`);
    const pick=v.picks.find(p=>p.player===player(v,seat).id);
    assert.ok(pick,`Missing picks.player for seat ${String(seat)}`);
    assert.notEqual(pick.cursor,undefined,`Missing picks.cursor for seat ${String(seat)}`);
    return pick;
  };
  // Like X-11, exercise movement before neutral acknowledgement. Untouched picks
  // legitimately omit direction; even a seat already on target must move and return.
  const initial=(await own()).cursor;
  assert.ok(initial!==undefined&&initial<8,'Human starts on cook grid');
  const targets=initial===target?[target%4===3?target-1:target+1,target]:[target];
  for(const destination of targets)while((await own()).cursor!==destination) {
    const cursor=(await own()).cursor;
    assert.ok(cursor!==undefined&&cursor<8,'Human starts on cook grid');
    const axis=Math.floor(cursor/4)!==Math.floor(destination/4)?'row':'column';
    const delta=axis==='row'?Math.sign(destination-cursor)*4:Math.sign(destination-cursor);
    const next=cursor+delta;
    await cookMove(h,phone,seat,axis==='column'?Math.sign(next-cursor):0,axis==='row'?Math.sign(next-cursor):0,
      async()=>(await own()).cursor===next,`Seat ${String(seat)} reaches cook ${String(next)}`);
    assert.equal((await own()).cursor,next,'Exact cook retained after neutral');
  }
  const arrived=await own();
  assert.equal(arrived.cursor,target,'Human on intended cook');
  assert.notEqual(arrived.direction,undefined,`Missing picks.direction before Circle for seat ${String(seat)}`);
  assert.equal(arrived.direction,0,'Stick neutral before Circle');
}

/** TV cook selection through each phone; wait for each individual acknowledgement.
 * @param {Harness} h @param {Page[]} phones */
async function ready(h,phones) {
  for(const [i,p] of phones.entries()) {
    const current=await view(h.host),id=player(current,i+1).id;
    const own=current.picks?.find(p=>p.player===id);assert.ok(own,'Human has a cook pick');
    assert.notEqual(own.head,undefined,'Missing picks.head before cook selection');
    const taken=new Set(current.picks?.filter(p=>p.player!==id&&p.ready).map(p=>p.head));
    const target=!taken.has(own.head)?own.head:Array.from({length:8},(_,head)=>head).find(head=>!taken.has(head));
    assert.ok(target!==undefined,'A free cook exists for the human');
    await cookTarget(h,p,i+1,target);
    const arrived=await view(h.host);
    assert.ok(arrived.picks,'Missing picks before Circle availability check');
    assert.ok(!arrived.picks.some(p=>p.player!==id&&p.ready&&p.head===target),'Intended cook still free before Circle');
    await press(h,p,'circle',async()=>{const v=await view(h.host);return v.phase!=='pick'||!!v.picks?.find(p=>p.player===player(v,i+1).id)?.ready;});
  }
  await h.until(async()=>['play','tutorial'].includes((await view(h.host)).phase ?? ''),{label:'Round starts after Ready',timeoutMs:30000});
  const skip=phones[0]?.getByRole('button',{name:'Skip tutorial',exact:true});
  if((await view(h.host)).phase==='tutorial') {assert.ok(skip);await skip.click();}
  await h.until(async()=>(await view(h.host)).phase==='play',{label:'Playable kitchen',timeoutMs:10000});
}

/** Floor-only routes calculated from the current board; other human cooks are obstacles.
 * All callers await this before moving the next cook (T-10).
 * @param {Harness} h @param {Page} phone @param {number} seat @param {number} goal */
async function walkFloor(h,phone,seat,goal) {
  const v=await view(h.host),c=cook(v,seat),w=v.level.width;
  const occupied=new Set(v.cooks.filter(other=>other.id!==c.id&&!v.players.find(p=>p.id===other.id)?.bot).map(c=>Math.floor(c.y)*w+Math.floor(c.x)));
  const level={...v.level,tiles:v.level.tiles.map((t,i)=>occupied.has(i)?{kind:'wall'}:t)};
  const route=floorRoute(level,c,goal);
  await walkPoints(phone,async()=>cook(await view(h.host),seat),route.map(t=>({x:t%w+0.5,y:Math.floor(t/w)+0.5})));
}
/** @param {Harness} h @param {Page} p @param {number} seat @param {number} tile */
async function face(h,p,seat,tile) {
  const started=performance.now(),initial=await view(h.host);
  let v=initial,w=v.level.width,c=cook(v,seat),anchor=v.level.tiles[tile];
  /** @type {number | undefined} */
  let approach;
  const neighbours=()=>[tile-1,tile+1,tile-w,tile+w]
    .filter(t=>t>=0&&t<v.level.tiles.length&&Math.abs(t%w-tile%w)+Math.abs(Math.floor(t/w)-Math.floor(tile/w))===1&&v.level.tiles[t]?.kind==='floor')
    .map(t=>({tile:t,occupiedBy:v.cooks.filter(o=>o.id!==c.id&&Math.floor(o.y)*w+Math.floor(o.x)===t).map(o=>o.id)}));
  const initialNeighbours=neighbours();
  let presses=0,nudges=0;
  try {
    // Prefer authored station access; twists use reachable cardinal neighbours.
    const directions=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
    const authored=anchor?.kind==='station'?directions[anchor.facing ?? 2]:undefined;
    const candidates=authored?[authored]:[[1,0],[-1,0],[0,1],[0,-1]];
    for (const [dx=0,dy=0] of candidates) {
      const approach=tile+dx+dy*w;
      if(v.level.tiles[approach]?.kind!=='floor')continue;
      for(const blocker of v.cooks.filter(o=>o.id!==c.id&&Math.floor(o.y)*w+Math.floor(o.x)===approach)) {
        const owner=v.players.find(player=>player.id===blocker.id&&!player.bot);
        assert.ok(owner,`Access ${String(approach)} blocked by cook without a human phone`);
        const phone=activePhones[owner.seat-1];assert.ok(phone);
        let moved=false;
        for(let goal=0;goal<v.level.tiles.length;goal++) {
          if(goal===approach||v.level.tiles[goal]?.kind!=='floor'||v.cooks.some(o=>Math.floor(o.y)*w+Math.floor(o.x)===goal))continue;
          try { floorRoute(v.level,blocker,goal); } catch { continue; }
          await walkFloor(h,phone,owner.seat,goal);moved=true;break;
        }
        assert.ok(moved,`Move blocking seat ${String(owner.seat)} off access ${String(approach)}`);
        v=await view(h.host);
      }
    }
    const access=candidates.filter(([x=0,y=0])=>v.level.tiles[tile+x+y*w]?.kind==='floor')
      .filter(([x=0,y=0])=>v.cooks.every(o=>o.id===c.id||Math.hypot(o.x-(tile%w+x+0.5),o.y-(Math.floor(tile/w)+y+0.5))>0.45))
      .find(([x=0,y=0])=>{try{floorRoute(v.level,c,tile+x+y*w);return true;}catch{return false;}});
    assert.ok(access,`Reachable approach to ${String(tile)}`);
    const [dx=0,dy=0]=access;approach=tile+dx+dy*w;
    for(let attempt=0;attempt<2;attempt++) {
      try {
        presses++;
        await walkFloor(h,p,seat,approach);
        await h.until(async()=>{const at=cook(await view(h.host),seat);return Math.floor(at.y)*w+Math.floor(at.x)===approach;},
          {label:`Cook reached approach ${String(approach)}`,timeoutMs:10000});
        for(let n=0;n<30;n++) {
          const at=cook(await view(h.host),seat);
          if(at.targetTile===tile)return;
          // Use the observed position: a delayed walk acknowledgement can leave us
          // off-centre even after entering the correct approach tile.
          const x=tile%w+0.5-at.x,y=Math.floor(tile/w)+0.5-at.y;
          nudges++;
          await stick(p,Math.abs(x)>=Math.abs(y)?Math.sign(x)*0.25:0,Math.abs(y)>Math.abs(x)?Math.sign(y)*0.25:0,34);
        }
        assert.equal(cook(await view(h.host),seat).targetTile,tile,'Facing target after nudges');
        return;
      } catch(error) {if(attempt===1)throw error;}
    }
  } catch(error) {
    v=await view(h.host);c=cook(v,seat);
    const target=v.level.tiles[tile];
    const twists=v.level.twists?.filter(t=>'tiles' in t&&t.tiles.includes(tile)).map(t=>t.kind);
    assert.fail(`face failed: ${JSON.stringify({level:v.level.id,targetTile:tile,targetKind:target?.kind,stationKind:target?.kind==='station'?target.stationType:undefined,twists,approachTile:approach ?? null,cook:{x:c.x,y:c.y,tile:Math.floor(c.y)*w+Math.floor(c.x),facing:c.facing,targetTile:c.targetTile},floorNeighbours:neighbours(),initialFloorNeighbours:initialNeighbours,gameSeconds:initial.timer.remaining-v.timer.remaining,realSeconds:(performance.now()-started)/1000,cause:String(error)})}`);
  } finally {
    h.note(`Face tile ${String(tile)} seat ${String(seat)} presses`,presses);
    h.note(`Face tile ${String(tile)} seat ${String(seat)} nudge presses`,nudges);
  }
}
/** @param {Harness} h @param {Page} p @param {number} seat */
async function cross(h,p,seat) {
  const id=held(await view(h.host),seat)?.id;
  await press(h,p,'cross',async()=>held(await view(h.host),seat)?.id!==id);
}
/** @param {View} v @param {number} seat @param {string} kind @param {string} [ingredient] */
function station(v,seat,kind,ingredient) {
  const kitchen=cook(v,seat).kitchen;
  const tile=v.level.tiles.findIndex(t=>t.kind==='station'&&t.kitchen===kitchen&&(ingredient?t.ingredient===ingredient:t.stationType===kind&&!t.ingredient));
  assert.ok(tile>=0,`${kind} ${ingredient ?? ''} in ${kitchen ?? 'missing kitchen'}`);return tile;
}
/** @param {Harness} h @param {Page} p @param {number} seat @param {string} kind */
async function work(h,p,seat,kind) {
  const v=await view(h.host),tile=cook(v,seat).targetTile,s=v.stations.find(s=>s.tile===tile);assert.ok(s?.contents);
  const id=s.contents.id;
  const done=async()=>stationWorkDone((await view(h.host)).stations.find(s=>s.tile===tile),id,kind==='rice'?'cooked':'chopped');
  if(kind==='rice')await h.until(done,{label:'Rice cooked',timeoutMs:30000});
  else {
    const box=await button(p,'circle').boundingBox();assert.ok(box);
    await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
    try {await h.until(done,{label:'Same ingredient chopped',timeoutMs:15000});}finally{await p.mouse.up();}
  }
}

/** One actual chicken-rice service, using the current level stations (never T-17's old tile route).
 * @param {Harness} h @param {Page} p @param {number} seat @param {boolean} gold */
async function serve(h,p,seat,gold=false) {
  let v=await view(h.host);
  const plate=station(v,seat,'plating');
  await face(h,p,seat,station(v,seat,'dish-rack'));await cross(h,p,seat);
  await face(h,p,seat,plate);await cross(h,p,seat);
  for(const ingredient of ['rice','chicken','cucumber']) {
    v=await view(h.host);
    const source=ingredient==='chicken'?v.level.twists?.find(t=>t.kind==='shared-pantry')?.tiles?.[0]:undefined;
    await face(h,p,seat,source ?? station(v,seat,'crate',ingredient));await cross(h,p,seat);
    assert.equal(held(await view(h.host),seat)?.ingredient,ingredient);
    const kind=ingredient==='rice'?'rice':'chop';
    await face(h,p,seat,station(await view(h.host),seat,kind));await cross(h,p,seat);
    await work(h,p,seat,kind);await cross(h,p,seat);
    await face(h,p,seat,plate);await cross(h,p,seat);
  }
  await cross(h,p,seat);
  assert.equal(held(await view(h.host),seat)?.contents?.length,3);
  if(gold) {
    await h.until(async()=>!!(await view(h.host)).gold?.dish,{label:'Gold first offer at 30 seconds',timeoutMs:35000});
    await h.shot('tv-gold-order-offered-plaque-and-shared-pantry');
    await h.frameStrip('tv-gold-order-offer-shared-pantry-and-clock',h.host,{frames:6,everyMs:89});
  }
  v=await view(h.host);
  const servingTile=gold?v.level.twists?.find(t=>t.kind==='gold-order')?.tiles?.[0]:station(v,seat,'serving');
  assert.ok(servingTile!==undefined&&v.level.tiles[servingTile],`Gold serving tile exists in ${v.level.id}`);
  await face(h,p,seat,servingTile);
  const serving=await view(h.host),before=serving.kitchens.find(k=>k.id===cook(serving,seat).kitchen)?.score ?? 0;
  await cross(h,p,seat);
  const after=await view(h.host);
  assert.ok((after.kitchens.find(k=>k.id===cook(after,seat).kitchen)?.score ?? 0)>=before+(gold?200:100));
}

/** @param {Harness} h @param {Page[]} phones */
async function park(h,phones) {
  // Reserve the bottom outer corners for idle humans; move one at a time.
  const used=[0,0];
  for(let i=1;i<phones.length;i++) {
    const p=phones[i];assert.ok(p);const v=await view(h.host),team=player(v,i+1).team;
    assert.ok(team===0||team===1);const offset=used[team] ?? 0;used[team]=offset+1;
    await walkFloor(h,p,i+1,team===0?61+offset:73-offset);
  }
}
/** Capture a real press/flight without waiting away the 377 ms arc.
 * @param {Harness} h @param {Page} p @param {number} seat @param {string} part @param {string} name @param {'trade'|'sabo'} kind */
async function flight(h,p,seat,part,name,kind) {
  const before=await view(h.host),item=held(before,seat);assert.ok(item);
  const box=await button(p,part).boundingBox();assert.ok(box);
  await resumeClock(h.host);
  const capture={seen:false,down:false};
  await h.host.evaluate(({id,kind})=>{
    const samples = /** @type {{at:number,tick:number,place:unknown}[]} */ ([]);
    Reflect.set(window,'x13FlightSamples',samples);
    const timer=setInterval(()=>{
      /** @type {unknown} */ const raw=Reflect.get(document.querySelector('[data-tr-texture-bytes]') ?? {},'__trView');
      const v=/** @type {View|undefined} */ (raw);
      if(!v)return;
      const item=v.items.find(it=>it.id===id);
      const flying=kind==='sabo'?v.sabo?.some(f=>f.item.id===id):item?.place.kind==='flight';
      if(flying && samples.length<64)samples.push({at:performance.now(),tick:v.tick,place:item?.place});
    },5);
    Reflect.set(window,'x13FlightTimer',timer);
  },{id:item.id,kind});
  try {
    await h.frameStrip(name,h.host,{frames:8,everyMs:55,checkFrame:async i=>{
      if(i===1){await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();capture.down=true;}
      const v=await view(h.host);
      capture.seen ||= kind==='sabo'?!!v.sabo?.some(f=>f.item.id===item.id):v.items.some(it=>it.id===item.id&&it.place.kind==='flight');
      if(i===3&&capture.down){await p.mouse.up();capture.down=false;}
    }});
  }finally{try{if(capture.down)await p.mouse.up();}finally{await h.host.evaluate(()=>{clearInterval(Number(Reflect.get(window,'x13FlightTimer')));});await resumeClock(h.host);}}
  const samples=await h.host.evaluate(()=>{
    clearInterval(Number(Reflect.get(window,'x13FlightTimer')));
    /** @type {unknown} */ const raw=Reflect.get(window,'x13FlightSamples');
    return /** @type {unknown[]} */ (raw);
  });
  await writeFile(join(h.evidence,`${name}-published-flight.txt`),JSON.stringify(samples,null,2));
  capture.seen ||= samples.length>0;
  assert.ok(capture.seen,`${name}: an actual published flight must be captured`);
  await h.until(async()=>{const v=await view(h.host);return !v.sabo?.some(f=>f.item.id===item.id)&&!v.items.some(it=>it.id===item.id&&it.place.kind==='flight');},{label:`${name} landed`,timeoutMs:3000});
  const after=await view(h.host),landed=after.items.find(i=>i.id===item.id);assert.ok(landed);
  assert.ok(landed.place.kind==='held'||landed.place.kind==='floor'||landed.place.kind==='counter');
  if(landed.place.kind==='floor'||landed.place.kind==='counter')assert.ok(seat===1?landed.place.tile%after.level.width>7:landed.place.tile%after.level.width<7,'Flight landed in opposing kitchen');
  await h.shot(`tv-${name}-landed`);
}

/** Real-time completion, with continuing bot progress diagnostics. Empty-handed parking is legal;
 * a bot holding the same item must move or make station progress within 300 simulation steps.
 * @param {Harness} h @param {boolean} bots @param {boolean} noSabo */
async function finish(h,bots=false,noSabo=false) {
  const clockStart = await h.host.evaluate(() => {
    const value = /** @type {unknown} */ (Reflect.get(window, '__kakiClock'));
    if (!value) return undefined;
    const clock = /** @type {ClockCounters} */ (value);
    clock.maxFrameMs = 0; clock.maxAdvanceMs = 0;
    return { ...clock, steps: [...clock.steps] };
  });
  h.note('host Playwright clock installed', Number(clockInstalled(h.host)));
  const browserStart = await h.host.evaluate(() => performance.now());
  const nodeStart = performance.now();
  await assertClockRunning(h.host,'Complete natural 210-second round');
  /** @type {Map<string,{signature:string,tick:number}>} */ const tracked=new Map();
  /** @type {Set<string>} */ const active=new Set();
  let completed=0,trolleyMoved=false;
  // Retain the renderer root through the Results transition, which detaches it.
  // Note-only (T-47): held before Results detaches the renderer; never blocks the round checks.
  const roundRoot=await Promise.resolve().then(()=>h.host.locator('[data-tr-texture-bytes]').elementHandle()).catch(()=>null);
  const initial=await view(h.host),firstTrolley=initial.trolley?.tile;
  const started=performance.now();let lastRemaining=initial.timer.remaining;
  try {await waitForRoundEnd(h.host,activePhones,async()=>{
    const v=/** @type {View|undefined} */ (await view(h.host));
    // A results crossfade may unmount the kitchen between the two DOM reads.
    if(!v)return undefined;
    lastRemaining=v.timer.remaining;
    if(noSabo)assert.equal(v.sabo?.length ?? 0,0,'Bots never launch sabo');
    trolleyMoved ||= v.trolley?.tile!==firstTrolley;
    completed=Math.max(completed,...v.kitchens.map(k=>k.completed));
    if(bots)for(const p of v.players.filter(p=>p.bot)) {
      const c=v.cooks.find(c=>c.id===p.id);if(!c)continue;
      const item=v.items.find(i=>i.place.kind==='held'&&i.place.cook===c.id);
      const stations=v.stations.filter(s=>s.worker===p.seat).map(s=>[s.tile,s.progress,s.status]);
      const signature=JSON.stringify([Math.round(c.x*10),Math.round(c.y*10),item?.id,stations]);
      const old=tracked.get(p.id);
      if(old?.signature!==signature) {if(old)active.add(p.id);tracked.set(p.id,{signature,tick:v.tick});}
      else if(item)assert.ok(v.tick-old.tick<=300,`Holding bot ${p.id} stuck for more than 300 steps`);
    }
    return v;
  },240000,sample=>{
    h.note('D-466 game seconds per real second',sample.gameSecondsPerRealSecond);
    h.note('D-466 sample real seconds',sample.realSeconds);
    h.note('D-466 sample tick',sample.tick);
    // Frame gaps, task counts, remaining and browser time are recorded by the harness
    // round-diagnostic hook as well as these historical D-466 comparison values.
    if (sample.document) h.note('D-466 browser minus Node elapsed ms', (sample.document.browserNow-browserStart)-(performance.now()-nodeStart));
    h.note(`D-466 visibility ${sample.document?.visibility ?? 'unknown'}`,1);
  },100);
  lastRemaining=0;
  }finally{
    try {
      const counters = /** @type {Partial<ClockCounters>} */ (await h.host.evaluate(() => /** @type {unknown} */ (Reflect.get(window,'__kakiClock') ?? {})));
      if (clockStart && counters.frames !== undefined) {
        const clock = /** @type {ClockCounters} */ (counters);
        const frames = clock.frames-clockStart.frames;
        for (const key of /** @type {const} */ (['frames','elapsedMs','advanceMs','droppedMs','resyncs','debtAtCap'])) h.note(`host clock ${key}`,clock[key]-clockStart[key]);
        h.note('host clock mean frame ms', frames ? (clock.elapsedMs-clockStart.elapsedMs)/frames : 0);
        h.note('host clock mean advance ms', frames ? (clock.advanceMs-clockStart.advanceMs)/frames : 0);
        for (const key of /** @type {const} */ (['maxFrameMs','maxAdvanceMs'])) h.note(`host clock ${key}`,clock[key]);
        for (let steps=0;steps<=6;steps++) h.note(`host clock steps per frame ${String(steps)}`,(clock.steps[steps] ?? 0)-(clockStart.steps[steps] ?? 0));
      }
    } catch { h.note('host clock counters unavailable',1); }
    const realSeconds=(performance.now()-started)/1000;
    // Public timer uses 60 simulation steps per second, as does the game's own timer.
    const gameSeconds=(initial.timer.remaining-lastRemaining)/60;
    h.note('natural round real seconds',realSeconds);h.note('natural round game seconds',gameSeconds);
    h.note('natural round game seconds per real second',gameSeconds/realSeconds);
    h.note('natural round remaining seconds',lastRemaining/60);
  }
  if(bots)for(const id of tracked.keys())assert.ok(active.has(id),`Bot ${id} makes observable progress during the round`);
  h.note('served dishes',completed);h.note('trolley moved',Number(trolleyMoved));
  if(roundRoot){
    const finalKitchens=await roundRoot.evaluate(root=>{
      const renderer=/** @type {{__trView:{kitchens:{id:string;expired:number}[]}}} */ (/** @type {unknown} */ (root));
      const finalView=renderer.__trView;
      return finalView.kitchens.map(k=>({id:k.id,expired:k.expired}));
    }).catch(()=>null);
    await roundRoot.dispose();
    if(finalKitchens)for(const kitchen of finalKitchens)h.note(`Final round view kitchen ${kitchen.id}: expired`,kitchen.expired);
    else h.note('Final round view unavailable',1);
  } else h.note('Final round view unavailable',1);
  return {completed,trolleyMoved};
}

/** Read the mounted Pixi sprite and the enclosing canvas in the same browser frame.
 * @param {Page} host */
async function levelFitSample(host) {
  return host.locator('canvas[aria-label="Wok the Fudge kitchen"]:visible').evaluate(canvas => {
    const root = canvas.closest('[data-tr-texture-bytes]');
    if (!root) throw Error('Visible kitchen has no renderer');
    const { __trView: state, __trObserve } = /** @type {{__trView:View,__trObserve:()=>{kitchen:ReturnType<typeof import('../../games/tabao-rush/host/uat-observer').observeSprite>}}} */ (/** @type {unknown} */ (root));
    const { x, y, width, height } = canvas.getBoundingClientRect();
    const kitchen = __trObserve().kitchen;
    return {
      level: state.level.id, phase: state.phase, tick: state.tick, hostTime: performance.now(),
      cooks: state.cooks.map(({ id, x, y }) => ({ id, x, y })),
      viewport: [innerWidth, innerHeight], document: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
      scroll: [scrollX, scrollY], canvas: { x, y, width, height },
      kitchen: { x: kitchen.x, y: kitchen.y, width: kitchen.width, height: kitchen.height, visible: kitchen.visible, alpha: kitchen.alpha },
    };
  });
}

/** TR-057. Collect fit evidence separately from the original arena parking drive.
 * @param {Harness} h @param {ReturnType<typeof postconditions>} check
 * @param {string} level @param {string} name @param {()=>Promise<void>} [parkPlayers] */
export async function captureLevelFit(h, check, level, name, parkPlayers) {
  /** @type {Map<number, Awaited<ReturnType<typeof levelFitSample>>>} */ const samples = new Map();
  try {
    for (const [width, height] of /** @type {const} */ ([[1920,1080],[1280,720]])) {
      const label = `TR-057 ${name} at ${String(width)}`;
      await check(`${label}: viewport`, async () => {
        await resizeViewport(h.host, { width, height });
        assert.deepEqual(h.host.viewportSize(), { width, height });
      });
      if (!isDeepStrictEqual(h.host.viewportSize(), { width, height })) continue;
      await check(`${label}: rendered kitchen settles`, async () => {
        /** @type {Awaited<ReturnType<typeof levelFitSample>> | undefined} */ let first;
        // The DOM rail can finish its exit before the Pixi kitchen completes its pan.
        await h.until(async () => {
          const sample = await levelFitSample(h.host);
          assert.equal(sample.level, level); assert.equal(sample.phase, 'play');
          if (!first || !isDeepStrictEqual(sample.kitchen, first.kitchen)) first = sample;
          if (sample.hostTime - first.hostTime < duration.slow || sample.tick <= first.tick) return false;
          samples.set(width, sample);
          return true;
        }, { label: `${label}: stable Pixi bounds`, timeoutMs: 5000 });
      });
      /** @type {string | undefined} */ let screenshot;
      await check(`${label}: screenshot`, async () => {
        screenshot = (await h.shot(width === 1920 ? name : `${name}-1280`)).file;
      });
      const sample = samples.get(width);
      if (!sample) continue; // The settle check recorded why this geometry is unavailable.
      await check(`${label}: fit record`, () => writeFile(join(h.evidence, `${name}-${String(width)}-fit.json`), JSON.stringify({ screenshot, ...sample }, null, 2)));
      await check(`${label}: whole active kitchen fits, no scroll`, () => {
        assert.deepEqual(sample.viewport, [width, height]); assert.deepEqual(sample.document, sample.viewport);
        assert.deepEqual(sample.scroll, [0, 0]);
        const canvas = sample.canvas, kitchen = sample.kitchen;
        assert.deepEqual(canvas, { x: 0, y: 0, width, height }, 'Board canvas fills the 16:9 viewport');
        assert.ok(kitchen.visible && kitchen.alpha > 0 && kitchen.width > 0 && kitchen.height > 0, 'Kitchen sprite is visible with nonzero area');
        assert.ok(kitchen.x >= 0 && kitchen.y >= 0 && kitchen.x + kitchen.width <= 1920 && kitchen.y + kitchen.height <= 1080, JSON.stringify(kitchen));
      });
    }
    // Original gameplay remains a hard dependency and runs even if either evidence capture failed.
    if (parkPlayers) await parkPlayers();
    const full = samples.get(1920), small = samples.get(1280);
    if (small) {
      await check(`TR-057 ${name}: camera stays fixed as cooks move`, async () => {
        const after = await h.until(async () => {
          const now = await levelFitSample(h.host);
          assert.equal(now.level, level); assert.equal(now.phase, 'play');
          return now.tick > small.tick && now.cooks.some(cook => {
            const old = small.cooks.find(other => other.id === cook.id);
            return old && Math.hypot(cook.x - old.x, cook.y - old.y) > 0.05;
          }) && now;
        }, { label: `${name} cook movement`, timeoutMs: 5000 });
        assert.ok(after);
        await check(`TR-057 ${name}: movement record`, () => writeFile(join(h.evidence, `${name}-after-movement.json`), JSON.stringify(after, null, 2)));
        if (full) assert.deepEqual(small.kitchen, full.kitchen);
        assert.deepEqual(after.kitchen, small.kitchen);
        assert.deepEqual(after.canvas, small.canvas); assert.deepEqual(after.scroll, [0, 0]);
      });
    }
  } finally {
    const original = { width: 1920, height: 1080 };
    for (let attempt = 0; attempt < 2 && !isDeepStrictEqual(h.host.viewportSize(), original); attempt++) {
      await check(`TR-057 ${name}: restore 1920 viewport`, async () => {
        await resizeViewport(h.host, original);
        assert.deepEqual(h.host.viewportSize(), original);
      });
    }
  }
}

/** @param {Harness} h */
export default async function versusUat(h) {
  /** @type {Error[]} */ const appFaults = [];
  const check = postconditions(h, appFaults);
  assert.equal(h.maxPhones,8,'Use --phones 8 (four humans plus a late watcher; co-op has seven bots)');
  await resizeViewport(h.host, {width:1920,height:1080});
  h.coverage='TR-052/053/056/057/058, seed 808. Real paired controllers, full and half detail. T-16 integration required for level 7. Automated bot scores do not establish human playtest/star fairness (D-376). Every still and strip awaits integrator visual review.';
  /** @type {Page[]} */ let phones=[];
  for(const detail of /** @type {const} */ (['full','half']))for(const arena of [1,2,3]) {
    const name=`arena-${String(arena)}-${detail}-2v2`;
    await h.step(`${name}: TV cooks, centre interaction and team results (TR-052/058)`,async()=>{
      phones=await room(h,phones,4,`arena-${String(arena)}`,detail);await setup(h,phones,true);
      await check('X-13-wok-kaki-versus post-condition 326', async () => { assert.equal(await h.host.locator('html').getAttribute('data-chosen-detail'),detail==='half'?'lower':'full','Requested renderer detail is active'); });
      await check('X-13-wok-kaki-versus post-condition 327', async () => { assert.equal((await view(h.host)).players.filter(p=>p.bot).length,0); });
      await h.shot(`tv-${name}-cook-picker`);await ready(h,phones);
      const v=await view(h.host);assert.equal(v.versus,true,'TR-052: versus HUD public view is active');assert.equal(v.kitchens.length,2,'TR-052: two kitchen score HUDs');await check('X-13-wok-kaki-versus post-condition 329', () => { assert.equal(v.level.id,`arena-${String(arena)}`); });await check('X-13-wok-kaki-versus post-condition 329', () => { assert.equal(v.cooks.length,4); });
      await check('X-13-wok-kaki-versus post-condition 330', () => { assert.deepEqual([0,1].map(t=>v.players.filter(p=>p.team===t).length),[2,2]); });
      await captureLevelFit(h, check, `arena-${String(arena)}`, `tv-${name}-score-chips-and-centre`, () => park(h,phones));
      const p=phones[0];assert.ok(p);
      const signs=await kitchenSigns(h.host);
      const expectedSupplies=signs.expected.filter(s=>(s.stock??0)>0).map(({tile,ingredient})=>({tile,ingredient}));
      assert.deepEqual(signs.supplies.map(({tile,ingredient})=>({tile,ingredient})),expectedSupplies,'Each stocked worktop displays its ingredient or plates');
      const pantryFit=kitchenFit(signs.columns,signs.rows,true);
      for(const supply of signs.supplies){
        const centre=projectX(supply.tile%signs.columns+.5,signs.columns)*pantryFit.scale+pantryFit.x;
        assert.ok(supply.visible&&supply.alpha>0&&supply.width>=45&&supply.height>=45&&Math.abs(supply.x+supply.width/2-centre)<1,'Full-size supply is centred on the shared worktop');
      }
      if(arena===2) {
        await face(h,p,1,station(await view(h.host),1,'crate','cucumber'));await cross(h,p,1);
        await face(h,p,1,37);await flight(h,p,1,'triangle',`tv-${name}-trade-throw-arc`,'trade');
      }else {
        assert.ok(signs.expected.length>=2,'Both pantry supplies are present');
        assert.deepEqual(signs.pantry.map(({tile,ingredient,stock})=>({tile,ingredient,stock})),signs.expected);
        assert.ok(signs.pantry.every(s=>s.visible&&s.alpha>0&&s.width>0&&s.height>0),'Pantry quantities have visible signs');
        await h.shot(`tv-${name}-shared-pantry-stock`);
        await serve(h,p,1,arena===1);
        if(arena===1)await h.shot(`tv-${name}-gold-served-score-chips`);
        else {
          const tile=station(await view(h.host),1,'return-counter');
          await h.until(async()=>(await view(h.host)).items.some(i=>i.kind==='dirty-plate'&&i.place.kind==='counter'&&i.place.tile===tile),{label:'Served plate returns dirty',timeoutMs:10000});
          await face(h,p,1,tile);await cross(h,p,1);await check('X-13-wok-kaki-versus post-condition 343', async () => { assert.equal(held(await view(h.host),1)?.kind,'dirty-plate'); });
          await face(h,p,1,66);await flight(h,p,1,'cross',`tv-${name}-sabo-dirty-plate-arc`,'sabo');
        }
      }
      const result=await finish(h);h.note('completed',result.completed);
      await check('X-13-wok-kaki-versus post-condition 348', async () => { assert.equal(await h.host.locator('#results-ranking > [data-team]').count(),2); });
      await h.shot(`tv-${name}-results-team-marks`);
    },420000,{independent:true});
  }
  await h.step('3 humans against 1: Ready top-up, late watcher, bot work and cleanup (TR-052/053/056/058)',async()=>{
    phones=await room(h,phones,4,'arena-3','full');await setup(h,phones,true,true);
    await check('X-13-wok-kaki-versus post-condition 354', async () => { assert.equal((await view(h.host)).players.filter(p=>p.bot).length,0,'No versus bots before Ready'); });
    await h.shot('tv-3v1-before-ready-no-bots');await ready(h,phones);
    const v=await view(h.host);await check('X-13-wok-kaki-versus post-condition 356', () => { assert.equal(v.players.filter(p=>p.bot).length,2); });
    await check('X-13-wok-kaki-versus post-condition 357', () => { assert.deepEqual([0,1].map(t=>v.cooks.filter(c=>v.players.find(p=>p.id===c.id)?.team===t).length),[3,3]); });
    assert.ok(v.players.filter(p=>p.bot).every(p=>p.team===1));
    await h.shot('tv-3v1-ready-balances-to-3v3');
    const late=await h.newPhone();phones.push(late);await resizeViewport(late, {width:844,height:390});
    // newPhone registers this page immediately: outer-step failureShots includes it.
    const before=await view(h.host),started=performance.now();
    /** @type {object[]} */ const states=[];
    /** @type {string[]} */ const appFaults=[];
    let signature='',motionDismissed=false,newIdentityChosen=false;
    try {
      await assertClockRunning(h.host,'3v3 late watcher');
      await h.openJoin(late,'Late watcher');await late.getByRole('button',{name:'Join',exact:true}).click();
      await h.until(async()=>{
        const current=await view(h.host);
        const state=await late.evaluate(()=>({url:location.href,text:document.body.innerText,
          gameplay:!!document.querySelector('.phone-game-page'),
          controls:[...document.querySelectorAll('.ka-layout-engine:not(.ka-layout-ghost) [data-part]')].map(n=>n.getAttribute('data-part'))}));
        const next=JSON.stringify(state);
        if(next!==signature){states.push({ms:performance.now()-started,...state,tick:current.tick,timer:current.timer,
          watcher:current.players.find(p=>p.name==='Late watcher') ?? null});signature=next;}
        // The app can offer an explicit identity choice after Join. Never claim an existing seat.
        const fresh=late.getByRole('button',{name:"I'm new",exact:true});
        if(!newIdentityChosen&&await fresh.isVisible()) {newIdentityChosen=true;await fresh.click();return false;}
        const prompt=late.locator(`${engine} .ka-motion-parts`);
        if(!motionDismissed&&await prompt.isVisible()) {
          const watcher=current.players.find(p=>p.name==='Late watcher');
          if(watcher?.spectating)appFaults.push(`Spectating Late watcher shown motion permission prompt at tick ${String(current.tick)}; WATCH_LAYOUT has no motion controls`);
          await h.shot('phone-late-watcher-before-motion-dismissal',late,undefined,false);
          await prepareController(late);motionDismissed=true;return false;
        }
        return late.getByText('Watch until the next round',{exact:true}).isVisible();
      },{label:'Late phone watches (see late-watcher-diagnostics.json)',page:late,timeoutMs:30000});
      // Sample real elapsed time independently of screenshots or a paused Playwright clock.
      await delay(1200);
    } finally {
      const after=await view(h.host),ms=performance.now()-started;
      const tickDelta=after.tick-before.tick,timerDelta=before.timer.remaining-after.timer.remaining;
      if(ms>=1000&&after.phase==='play'&&(tickDelta<=0||timerDelta<=0||timerDelta!==tickDelta))
        appFaults.push(`Versus clock failed: ${JSON.stringify({ms,before:{tick:before.tick,timer:before.timer},after:{tick:after.tick,timer:after.timer},tickDelta,timerDelta})}`);
      const finalPhone=await late.locator('body').innerText().catch((/** @type {unknown} */ error)=>String(error));
      await writeFile(join(h.evidence,'late-watcher-diagnostics.json'),JSON.stringify({states,finalPhone,motionDismissed,newIdentityChosen,
        clock:{ms,before:{tick:before.tick,timer:before.timer,scores:before.kitchens.map(k=>k.score)},after:{tick:after.tick,timer:after.timer,scores:after.kitchens.map(k=>k.score)},tickDelta,timerDelta},appFaults},null,2));
    }
    for (const fault of appFaults) await check('Late watcher / versus clock app fault', () => { assert.fail(fault); });
    const joined=await view(h.host);await check('X-13-wok-kaki-versus post-condition 401', () => { assert.equal(joined.cooks.length,6); });await check('X-13-wok-kaki-versus post-condition 401', () => { assert.equal(joined.players.filter(p=>p.bot).length,2); });
    await check('TR-053 late watcher preserves current-round bot badge numbers', () => {
      const badges = (/** @type {typeof before} */ round) => round.players.filter(p=>p.bot)
        .map(p=>[p.id,p.botSeat ?? p.seat]).sort();
      assert.deepEqual(badges(joined),badges(before));
    });
    const watcher=joined.players.find(p=>p.name==='Late watcher');
    assert.ok(watcher?.spectating);
    assert.equal(watcher.team,1,'D-439: late watcher joins the side with fewer humans');
    await h.shot('phone-mid-round-watcher-bots-retained',late);await h.shot('tv-mid-round-watcher-bots-retained');
    await h.frameStrip('tv-3v3-bots-work-without-sabo',h.host,{frames:8,everyMs:500});
    const result=await finish(h,true,true);assert.ok(result.completed>0,'Bots serve with idle human teammates');
    await check('X-13-wok-kaki-versus post-condition 406', async () => { assert.equal(await h.host.locator('#results-ranking > li').filter({hasText:'Late watcher'}).locator('strong').textContent(),'0','Versus watcher gets zero, D-358'); });
    await h.shot('tv-3v3-results-human-team-marks');
    // Play again reconstructs only humans; balancing must wait for the next Ready.
    const leader=phones[0];assert.ok(leader);
    await press(h,leader,'console-menu-choose',()=>h.host.getByRole('region',{name:'Pick a level'}).isVisible());
    await chooseLevel(h,leader,'arena-3');
    const next=await view(h.host);await check('X-13-wok-kaki-versus post-condition 411', () => { assert.equal(next.players.filter(p=>p.bot).length,0); });await check('X-13-wok-kaki-versus post-condition 411', () => { assert.equal(next.players.filter(p=>!p.bot).length,5); });
    await h.shot('tv-next-round-picker-bots-removed');
  },420000,{independent:true});
  for(const [level,size] of /** @type {const} */ ([['zi-char-full-house',8],['zi-char-toast-shift',3]]))await h.step(`${level}: ${String(size-1)} bots and one idle human (TR-053; T-12b/T-16)`,async()=>{
    phones=await room(h,phones,1,level,'full');await setup(h,phones,false);
    const p=phones[0];assert.ok(p);
    // Cap -> Bun -> Team size; acknowledge each flick and neutral before another input.
    const own=async()=>{
      const v=await view(h.host),pick=v.picks?.find(p=>p.player===player(v,1).id);
      assert.ok(pick,'Leader has a cook pick');return pick;
    };
    for(const next of [4,8])await cookMove(h,p,1,0,1,async()=>(await own()).cursor===next,`Team size path reaches ${String(next)}`);
    await check('X-13-wok-kaki-versus post-condition 422', async () => { assert.equal((await own()).cursor,8); });
    for(let choice=1;choice<size;choice++) {
      await cookMove(h,p,1,1,0,async()=>(await own()).teamChoice===choice+1,`Team size reaches ${String(choice+1)}`);
      await check('X-13-wok-kaki-versus post-condition 425', async () => { assert.equal((await own()).teamChoice,choice+1); });
    }
    await press(h,p,'circle',async()=>(await view(h.host)).players.length===size);
    const gridCursor=(await own()).gridCursor;
    assert.ok(gridCursor!==undefined&&gridCursor<8,'Team size retains a cook-grid destination');
    await cookMove(h,p,1,0,-1,async()=>(await own()).cursor===gridCursor,'Return to cook grid',3000);
    assert.equal((await own()).cursor,gridCursor,'Return to exact saved cook after neutral');
    await h.shot(`tv-${level}-${String(size)}-cook-bot-picker`);await ready(h,phones);
    await check('X-13-wok-kaki-versus post-condition 431', async () => { assert.equal((await view(h.host)).cooks.length,size); });await check('X-13-wok-kaki-versus post-condition 431', async () => { assert.equal((await view(h.host)).players.filter(p=>p.bot).length,size-1); });
    await captureLevelFit(h, check, level, `tv-${level}-bots-round-start`);
    const trolley=new Set();
    await h.frameStrip(`tv-${level}-bots-${size===8?'moving-trolley':'two-workers-serving'}`,h.host,{frames:8,everyMs:1000,checkFrame:async()=>{if(size!==8)return;
      const signs=await kitchenSigns(h.host);
      assert.ok(signs.trolley?.visible&&signs.trolley.width>0&&signs.trolley.height>0,'Moving trolley has a visible sign');
      const tile=signs.trolleyTile;assert.ok(tile!==null);
      const fit=kitchenFit(signs.columns,signs.rows);
      const centreX=projectX(tile%signs.columns+0.5,signs.columns)*fit.scale+fit.x;
      const centreY=projectY(Math.floor(tile/signs.columns)+0.5,signs.rows)*fit.scale+fit.y;
      assert.ok(Math.abs(signs.trolley.x+signs.trolley.width/2-centreX)<TILE*fit.scale/8,'Trolley sign remains centred on its column');
      assert.ok(Math.abs(signs.trolley.y+signs.trolley.height/2-centreY)<TILE*DEPTH*fit.scale/3,'Trolley sign remains on its shelf in the current row');
      trolley.add(signs.trolleyTile);}});
    const result=await finish(h,true);assert.ok(result.completed>0,'Bots must serve dishes while human stays idle');
    if(size===8)assert.ok(trolley.size>1||result.trolleyMoved,'Level 8 trolley moves');
    // Results contain human rows only; bots still contribute to the shared score.
    await coopResults(h.host, 1, check);
    await check('Co-op results identify the sole human cook', async()=>{
      assert.deepEqual(await h.host.locator('#results-ranking > li .ranking-name').allTextContents(),['Cook 1']);
    });
    const scores=await h.host.locator('.winner-score > strong').allTextContents();
    h.coverage+=` ${level}: ${String(size-1)} bots + idle human; results score text ${scores.join(', ')}; served ${String(result.completed)}.`;
    await h.shot(`tv-${level}-results-recorded-score`);
  },420000,{independent:true});
  if (appFaults.length) throw new AggregateError(appFaults, 'X-13-wok-kaki-versus: App faults found; independent post-conditions completed');
}
