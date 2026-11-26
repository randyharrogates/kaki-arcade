import {sampleAcceptancePixels} from '../../tools/uat/acceptance-pixels';
import {fireCadence} from '../../tools/uat/fire-cadence';
import {compareRestoredInk} from '../../tools/uat/restored-ink';
import {THEMES} from '../../packages/ui/src/themes';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {loadavg} from 'node:os';
import {setTimeout as delay} from 'node:timers/promises';
import {joinPhones,start,chooseLevel,view,stick} from './T-17-one-level.mjs';
import {floorRoute,walkPoints,faceStation} from '../../tools/uat/walk';
import {resumeClock,assertClockRunning,withClockPaused} from '../../tools/uat/helpers';
import {postconditions} from '../../tools/uat/postconditions';
import {resizeViewport} from '../../tools/uat/viewport';
import {waitForRoundEnd} from '../../tools/uat/round-end';
import {readyPhones,enterLevelPlay} from '../../tools/uat/cook-picker';
import {tvAction,remoteStep} from '../../tools/uat/tv-select';
import {acceptanceLane,acceptanceBracket} from '../../games/tabao-rush/host/acceptance-geometry';
import {ON_COLOUR,PLAYER_COLOURS,SEAT_NUMERAL} from '../../packages/ui/src/colour';
import {COOK_RADIUS,ALLOWED_OVERLAP} from '../../games/tabao-rush/src/rules/state';
import {targetRect,targetPlaque,targetPixels,TARGET_RESTORE_BAND} from '../../games/tabao-rush/host/target-highlight';
import {stationLabel} from '../../games/tabao-rush/src/rules/route';
import {COUNTER_FRONT_HEIGHT} from '../../games/tabao-rush/host/cook-drawing';
import {projectY,TILE} from '../../games/tabao-rush/host/model';
import {coverageObstacles,roomCreationPacer,corridorWaypoint,fixturePlaqueReference,nativeFramePixels} from '../../tools/uat/wok-coverage';
import {duration} from '../../packages/ui/src/motion-tokens';
import {EDGE_WIDTH,space} from '../../packages/ui/src/scale';
import {LEVELS} from '../../games/tabao-rush/src/levels/catalogue';
import {DISH_POINTS,patience,scaling} from '../../games/tabao-rush/src/rules/orders';

/** TR-004/008/009/010/021/022/023/033/035/036/042/050/054/057, DATA-002.
 * Live rounds only: real paired inputs, no simulation replacement or fast-forward.
 * --phones 8 permits four-phone rounds and the final eight-phone corridor round.
 * Reuse paired rooms through the TV picker; fresh rooms isolate crew changes and saved stars.
 * @typedef {import('../../tools/uat/harness').Harness} Harness
 * @typedef {{now:number,tick:number,item:View['items'][number]|undefined,position:{y:number,visible:boolean}|undefined}} FlightFrame
 * @typedef {import('playwright').Page} Page
 * @typedef {import('../../games/tabao-rush/host/model').View} View
 * @typedef {ReturnType<typeof import('../../games/tabao-rush/host/uat-observer').observeSprite>} SpriteObservation
 * @typedef {{kitchen:SpriteObservation,acks:Record<string,number>,rings:(SpriteObservation & {cook:string|null,tile:number|null,text:SpriteObservation})[],fronts:(SpriteObservation & {tile:number,row:number})[],sprites:(SpriteObservation & {item:number|null,cook:string|null,fireTile:number|null})[],glows:(SpriteObservation & {tile:number,cook:string})[],labels:(SpriteObservation & {tile:number,text:string})[],stationHints:(SpriteObservation & {tile:number,text:string})[],stationSymbols:(SpriteObservation & {tile:number,operation:string})[]}} Observation
 */
/** @param {Page} host */
async function observe(host) {
  return /** @type {Observation} */ (await host.evaluate(()=>{
    const root=document.querySelector('[data-tr-texture-bytes]');
    if(!root)throw Error('Development renderer not mounted');
    const target=/** @type {{__trObserve?:()=>unknown}} */ (/** @type {unknown} */ (root));
    if(!target.__trObserve)throw Error('Development renderer observer unavailable');
    const result=/** @type {Observation} */ (target.__trObserve());
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Browser-owned map is installed by the checked observer below.
    return {...result,acks:/** @type {Record<string,number>} */ (/** @type {unknown} */ (Reflect.get(window,'t37InputAcks')))};
  }));
}
/** @typedef {Omit<View,'cooks'> & {cooks:(View['cooks'][number] & {targetHighlight:import('../../games/tabao-rush/host/target-highlight').TargetObservation})[]}} HighlightView */
/** @param {Page} host */
async function highlightView(host) {
  return /** @type {HighlightView} */ (await host.evaluate(()=>{
    const root=document.querySelector('[data-tr-texture-bytes]');
    const target=/** @type {{__trTargetHighlightView?:unknown}|null} */ (/** @type {unknown} */ (root));
    if(!target?.__trTargetHighlightView)throw Error('Development target highlight view unavailable');
    return target.__trTargetHighlightView;
  }));
}
/** D-474 includes stations and counters as targets; other cooks may highlight other tiles.
 * @param {HighlightView} v @param {number} tile @param {number} seat */
function assertTargetHighlight(v,tile,seat) {
  const acting=cook(v,seat),shown=v.cooks.find(c=>c.id===acting.id);assert.ok(shown);
  const player=v.players.find(p=>p.id===acting.id),token=PLAYER_COLOURS.find(t=>t.seat===player?.seat);assert.ok(token);
  assert.equal(player?.colour,token.token,'Seat colour matches the glow token mapping');
  assert.equal(acting.targetTile,tile);
  assert.ok(['station','counter'].includes(v.level.tiles[tile]?.kind ?? ''),'D-474 station or counter target');
  assert.equal(shown.targetHighlight.visible,true);
  assert.equal(shown.targetHighlight.tile,acting.targetTile);
  assert.equal(shown.targetHighlight.colour,token.colour);
  const others=v.cooks.filter(c=>c.id!==acting.id);
  assert.ok(others.every(c=>c.targetTile!==tile),'Scenario has no other cook sharing the target');
  assert.equal(shown.targetHighlight.lane,0);
  assert.ok(others.every(c=>!c.targetHighlight.visible||c.targetHighlight.tile!==tile||c.targetHighlight.lane!==0),'No other cook uses lane zero on the acting target');
}
/** @param {View} v @param {number} seat */
function cook(v,seat=1) {const p=v.players.find(p=>p.seat===seat);const c=v.cooks.find(c=>c.id===p?.id);assert.ok(c,`Active cook seat ${String(seat)}`);return {...c,tick:v.tick};}
/** @param {View} v @param {number} seat */
const held=(v,seat=1)=>v.items.find(i=>i.place.kind==='held'&&i.place.cook===cook(v,seat).id);
/** @param {View} v @param {string} kind */
function crate(v,kind) {const tile=v.level.tiles.findIndex(t=>t.kind==='station'&&t.ingredient===kind);assert.ok(tile>=0,`Authored station ${kind}`);return tile;}
/** Independent tile adjacency, including a single connecting counter; authored fire links are level data.
 * @param {View} v @param {number} tile */
function fireNeighbours(v,tile){if(v.level.fireNeighbours?.[tile])return v.level.fireNeighbours[tile];const w=v.level.width;return [-w,-1,1,w].flatMap(d=>{for(let n=1;n<=2;n++){const at=tile+d*n;if(Math.abs(d)===1&&Math.floor(at/w)!==Math.floor(tile/w))break;if(v.stations.some(s=>s.tile===at))return [at];if(v.level.tiles[at]?.kind!=='counter')break;}return [];});}
/** @type {WeakMap<Harness,number>} */
const waypointTraceWalks=new WeakMap();
/** TR-001: acknowledge the released stick before accepting a waypoint. A snapshot
 * taken before the release reaches the host can otherwise drift into the next column.
 * @param {Harness} h @param {Page} phone @param {()=>Promise<View['cooks'][number] & {tick?:number}>} read @param {{x:number,y:number}[]} points @param {(cook:View['cooks'][number])=>Promise<boolean>} [neutral] */
export async function settledWalk(h,phone,read,points,neutral) {
  const goal=points.at(-1);assert.ok(goal,'Walking goal');
  const walkIndex=waypointTraceWalks.get(h) ?? 0;waypointTraceWalks.set(h,walkIndex+1);
  for(let attempt=0;attempt<3;attempt++){
    const prefix=`waypoint trace walk ${String(walkIndex)} attempt ${String(attempt)}`;
    /** @type {{x:number,y:number}|undefined} */
    let arrival;
    await walkPoints(phone,read,attempt? [goal]:points,0.1,(position,axes,waypoint)=>{
      if(position.tick===undefined)return;
      const key=`${prefix} waypoint ${String(waypoint)}`;
      h.note(`${key} arrival tick`,position.tick);h.note(`${key} arrival x`,position.x);h.note(`${key} arrival y`,position.y);
      h.note(`${key} last sent axes x`,axes.x);h.note(`${key} last sent axes y`,axes.y);
      arrival=position;
    });
    let quiet=0,firstZero=false,travel=0,previous=arrival;
    await h.until(async()=>{
      const c=await read();
      if(previous)travel+=Math.hypot(c.x-previous.x,c.y-previous.y);previous=c;
      if(arrival&&!firstZero&&c.vx===0&&c.vy===0){if(c.tick!==undefined)h.note(`${prefix} first observed zero velocity tick`,c.tick);firstZero=true;}
      quiet=(neutral?await neutral(c):c.vx===0&&c.vy===0)?quiet+1:0;
      if(arrival&&quiet>=3){
        if(c.tick!==undefined)h.note(`${prefix} quiet tick`,c.tick);h.note(`${prefix} quiet x`,c.x);h.note(`${prefix} quiet y`,c.y);
        h.note(`${prefix} arrival to quiet sampled travel tiles`,travel);
        h.note(`${prefix} arrival to quiet displacement tiles`,Math.hypot(c.x-arrival.x,c.y-arrival.y));
      }
      return quiet>=3;
    },{label:'Released walking stick acknowledged',timeoutMs:1500});
    const c=await read(),drift=Math.hypot(c.x-goal.x,c.y-goal.y);
    h.note('Settled walk drift after release tiles',drift);h.note('Settled walk corrections',attempt);if(drift<=0.2)return;
  }
  const c=await read();assert.ok(Math.hypot(c.x-goal.x,c.y-goal.y)<=0.2,'Cook stays at waypoint after release');
}
/** @param {Harness} h @param {Page} phone @param {()=>Promise<View['cooks'][number] & {tick?:number}>} read @param {{x:number,y:number}[]} points */
async function acknowledgedWalk(h,phone,read,points) {
  await settledWalk(h,phone,read,points,async c=>h.host.evaluate(id=>{
    /** @type {unknown} */
    const observed=Reflect.get(window,'t39MoveInputs');
    const samples=/** @type {Record<string,{x:number,y:number}>|undefined} */ (observed);
    const applied=samples?.[id];return applied?.x===0&&applied.y===0;
  },c.id));
}
/** @param {Harness} h @param {Page[]} phones @param {number} tile @param {number} seat */
async function walk(h,phones,tile,seat=1) {
  const v=await view(h.host),level=v.level,w=level.width,t=level.tiles[tile];
  const vectors=/** @type {const} */ ([[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]);
  const [x,y]=vectors[t?.kind==='station'?t.facing ?? 2:2];
  const options=t?.kind==='station'?[tile+x+y*w]:[tile-w,tile+w,...(tile%w>0?[tile-1]:[]),...(tile%w<w-1?[tile+1]:[])];
  const c=cook(v,seat),p=phones[seat-1];assert.ok(p);
  const goal=options.find(at=>level.tiles[at]?.kind==='floor');assert.ok(goal!==undefined,`Access to tile ${String(tile)}`);
  // First prefer a route around parked cooks. If their parking cuts the floor
  // graph, move every blocker off the intended route, not only off its goal.
  let now=await view(h.host),blocked=coverageObstacles(now,c.id);
  let route;
  try{route=floorRoute(level,cook(now,seat),goal,blocked);}catch{
    const fixed=coverageObstacles({...now,cooks:[]},c.id);
    const intended=floorRoute(level,cook(now,seat),goal,fixed),protectedTiles=new Set(intended);
    for(const parked of now.cooks.filter(other=>other.id!==c.id&&protectedTiles.has(Math.floor(other.y)*w+Math.floor(other.x)))){
      const parkedSeat=now.players.find(player=>player.id===parked.id)?.seat;assert.ok(parkedSeat);
      const phone=phones[parkedSeat-1];assert.ok(phone);
      const obstacles=coverageObstacles(await view(h.host),parked.id);
      /** @type {number[]|undefined} */ let parking=undefined;
      for(const [at,target] of level.tiles.entries())if(target.kind==='floor'&&!protectedTiles.has(at)&&!obstacles.has(at)){
        try{parking=floorRoute(level,parked,at,obstacles);if(parking.length)break;}catch{/* Another reachable off-route tile. */}
      }
      assert.ok(parking?.length,'Reachable parking tile outside station route');
      await acknowledgedWalk(h,phone,async()=>cook(await view(h.host),parkedSeat),parking.map(at=>({x:at%w+0.5,y:Math.floor(at/w)+0.5})));
    }
    now=await view(h.host);blocked=coverageObstacles(now,c.id);
    route=floorRoute(level,cook(now,seat),goal,blocked);
  }
  await acknowledgedWalk(h,p,async()=>cook(await view(h.host),seat),route.map(at=>({x:at%w+0.5,y:Math.floor(at/w)+0.5})));
  const dx=tile%w-goal%w,dy=Math.floor(tile/w)-Math.floor(goal/w);
  await faceStation(h.host,p,async()=>cook(await view(h.host),seat),level,tile,{x:dx,y:dy});
}
/** Acknowledged edges, released before retrying; do not hold a toggling cross.
 * @param {Harness} h @param {Page} phone @param {string} part @param {()=>Promise<boolean>} done */
async function press(h,phone,part,done) {
  for(let n=1;n<=5;n++) {
    await phone.locator(`.ka-layout-engine:not(.ka-layout-ghost) [data-part="${part}"] button`).click();
    try {await h.until(done,{label:`${part} effect acknowledged`,timeoutMs:1500});h.note(`${part} attempts`,n);return;}
    catch(error){if(n===5)throw error;}
  }
}
/** @param {Harness} h @param {Page[]} phones @param {number} seat */
async function cross(h,phones,seat=1) {const id=held(await view(h.host),seat)?.id;const p=phones[seat-1];assert.ok(p);await press(h,p,'cross',async()=>held(await view(h.host),seat)?.id!==id);}
/** @param {Harness} h @param {Page[]} phones @param {()=>Promise<boolean>} done @param {number} seat */
async function work(h,phones,done,seat=1) {
  const p=phones[seat-1];assert.ok(p);const box=await p.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button').boundingBox();assert.ok(box);
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
  try {await h.until(done,{label:'Held circle work acknowledged',timeoutMs:20000});}finally{await p.mouse.up();}
}
/** @param {Harness} h @param {string} name */
async function evidence(h,name) {
  await writeFile(join(h.evidence,`${name}.json`),JSON.stringify({view:await view(h.host),render:await observe(h.host),highlightView:await highlightView(h.host)},null,2));
  await h.shot(name,h.host,undefined,true,true);
}
/** @param {Harness} h */
export default async function coverage(h) {
  assert.equal(h.maxPhones,8,'Use --phones 8: four live cooks normally, eight for TR-022');
  /** @type {Error[]} */ const faults=[];const check=postconditions(h,faults);
  /** @type {Page[]} */ let phones=[];
  /** @type {Page[]} */ const pool=[];
  let roomCrew=0,roomRefused=false;
  const paceCreation=roomCreationPacer();
  /** D-355: real phone remote, acknowledged TV focus, with a running clock.
   * The shared helper steps a paused clock repeatedly for its 300 ms stability
   * check; batch6 exhausted its 1000 ms work budget doing those round trips. */
  async function quitToPicker() {
    const leader=phones[0];assert.ok(leader);
    const picker=()=>h.host.getByRole('main',{name:'Game picker',exact:true}).isVisible();
    if(await picker())return;
    if(await h.host.getByRole('main',{name:'Results',exact:true}).isVisible()){await tvAction(h,leader,'Back to game picker');return;}
    if(!await h.host.getByRole('dialog',{name:'Paused',exact:true}).isVisible())await tvAction(h,leader,'Menu');
    await resumeClock(h.host);
    const focus=()=>h.host.evaluate(()=>{
      const rows=[...document.querySelectorAll('[role="dialog"][aria-label="Paused"] .pause-controls > button, [role="dialog"][aria-label="Paused"] [role="slider"]')].filter(n=>n instanceof HTMLElement&&n.offsetParent!==null);
      return {index:document.activeElement?rows.indexOf(document.activeElement):-1,labels:rows.map(n=>n.textContent.trim()),text:document.activeElement?.textContent.trim()??''};
    });
    for(let n=0;n<8;n++){
      const before=await focus();if(before.text==='Quit to picker')break;
      await h.step('Focus TV Quit to picker',async()=>{
        await remoteStep(leader,'Down');
        await h.until(async()=>(await focus()).index!==before.index,{label:'Pause focus moves',timeoutMs:1800});
        const stableAt=performance.now();await h.until(async()=>{const state=await focus();assert.equal(state.index,(before.index+1)%before.labels.length,'Focus stays on the next row');return performance.now()-stableAt>=300;},{label:'Toggle stability',timeoutMs:1000});const after=await focus();
        assert.deepEqual(after.labels,before.labels);assert.equal(after.index,(before.index+1)%before.labels.length,'One remote step, stable after 300 ms');
      });
    }
    assert.equal((await focus()).text,'Quit to picker');
    await remoteStep(leader,'Circle');await h.until(picker,{label:'Quit acknowledged by TV picker',timeoutMs:1800});
    const stableAt=performance.now();await h.until(async()=>{assert.ok(await picker(),'Picker remains after quit');return performance.now()-stableAt>=300;},{label:'Toggle stability',timeoutMs:1000});
  }
  /** @param {number} level @param {number} count @param {boolean} zeroStars */
  async function boot(level=0,count=4,zeroStars=false) {
    for(const p of [h.host,...phones])await resumeClock(p);
    // Single-cook rounds add three next-round spectators; a new room keeps crew scaling at one.
    let reuse=roomCrew===count&&count!==1&&!zeroStars;
    if(reuse)try{await quitToPicker();}
    catch(error){faults.push(new Error(`TV cleanup failed: ${String(error)}`,{cause:error}));h.note('Picker reuse failed; creating fresh room',1);reuse=false;}
    if(!reuse){
      if(roomRefused)throw Error('Room creation previously refused after paced retry');
      let wait;while((wait=paceCreation(performance.now()))>0){h.note('DATA-005 fresh-room pacing ms',wait);await delay(wait);}
      const failures=h.roomFailures.length;
      try{await h.newRoom();}catch(error){if(h.roomFailures.slice(failures).some(f=>f.requests.filter(r=>r.status===429).length>=2))roomRefused=true;throw error;}
      // createRound copies step: install the DEV observer before any game selection.
      await h.host.evaluate(async paths=>{
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite dynamic module has the checked game-module contract.
        const {tabaoRush}=/** @type {typeof import('../../games/tabao-rush/src/index')} */ (/** @type {unknown} */ (await import(paths.game)));
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite dynamic module has the checked observer contract.
        const {observeCrossInputs,observeStickInputs}=/** @type {typeof import('../../games/tabao-rush/host/uat-observer')} */ (/** @type {unknown} */ (await import(paths.observer)));
        Reflect.set(window,'t37InputAcks',observeCrossInputs(tabaoRush));
        Reflect.set(window,'t39MoveInputs',observeStickInputs(tabaoRush));
      },{game:`/@fs${new URL('../../games/tabao-rush/src/index.ts',import.meta.url).pathname}`,observer:`/@fs${new URL('../../games/tabao-rush/host/uat-observer.ts',import.meta.url).pathname}`});
      roomCrew=count;
    }
    if(!reuse){for(const p of pool){if(await p.evaluate(()=>!!document.fullscreenElement))await p.evaluate(()=>document.exitFullscreen());await h.resetPhone(p);}
    phones=await joinPhones(h,count,pool.slice(0,count));
    for(const [i,p] of phones.entries())pool[i]=p;}
    await resizeViewport(h.host,{width:1920,height:1080});
    if(zeroStars){const leader=phones[0];assert.ok(leader);await leader.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click();await h.host.locator('[data-game="tabao-rush"][data-focused="true"]').waitFor();await tvAction(h,leader,'Select');await tvAction(h,leader,'Start');const card=h.host.locator('.tr-level-card').nth(level).locator('.tr-level-stars');await card.waitFor();assert.equal(await card.getAttribute('aria-label'),'0 of 3 stars','Read zero stars before earning any');await h.shot('zero-stars-before-round');await chooseLevel(h,leader,level);await readyPhones(phones,h.host);await enterLevelPlay(phones,h.host);}else if(reuse){const leader=phones[0];assert.ok(leader);await h.host.locator('[data-game="tabao-rush"][data-focused="true"]').waitFor();await tvAction(h,leader,'Select');await tvAction(h,leader,'Start');await chooseLevel(h,leader,level);await readyPhones(phones,h.host);await enterLevelPlay(phones,h.host);}else await start(h,phones,level);
    const joined=await view(h.host);
    for(const [i] of phones.entries())assert.equal(joined.players.find(p=>p.name===`Cook ${String(i+1)}`)?.seat,i+1,'Phone join order matches cook seat');
    if(count===1&&!reuse)for(let i=1;i<4;i++){const p=pool[i] ?? await h.newPhone();pool[i]=p;await p.setViewportSize({width:844,height:390});const name=`Cook ${String(i+1)}`;await h.openJoin(p,name);await p.getByRole('button',{name:'Join',exact:true}).click();await p.getByText('Watch until the next round',{exact:true}).waitFor({timeout:30000});}
    await assertClockRunning(h.host,'Live coverage round');
    await h.until(async()=>(await view(h.host)).phase==='play',{label:'Live play',timeoutMs:15000});
    if(count===4){
      const v=await view(h.host),w=v.level.width;
      const candidates=v.level.tiles.flatMap((t,at)=>t.kind==='floor'?[at]:[]).filter(at=>!coverageObstacles(v,'').has(at)).filter(at=>[at-1,at+1,at-w,at+w].every(t=>v.level.tiles[t]?.kind==='floor'));
      const occupied=coverageObstacles(v,'');
      for(let seat=4;seat>=2;seat--){const c=cook(await view(h.host),seat),old=Math.floor(c.y)*w+Math.floor(c.x);occupied.delete(old);const at=candidates.find(t=>{if(occupied.has(t))return false;try{floorRoute(v.level,c,t,occupied);return true;}catch{return false;}});if(at===undefined)continue;const p=phones[seat-1];assert.ok(p);const route=floorRoute(v.level,c,at,occupied);await acknowledgedWalk(h,p,async()=>cook(await view(h.host),seat),route.map(t=>({x:t%w+0.5,y:Math.floor(t/w)+0.5})));occupied.add(at);}
    }
  }
  /** @param {string} name @param {()=>Promise<void>} action @param {number} timeout */
  async function scenario(name,action,timeout=180000) {
    await h.step(name,async()=>{try {await action();}catch(error){
      await writeFile(join(h.evidence,`scenario-${String(h.independentFailures.length+1)}-failure.json`),JSON.stringify({scenario:name,error:String(error),view:await view(h.host).catch(()=>null),render:await observe(h.host).catch(()=>null)},null,2));
      throw error;
    }finally{for(const p of [h.host,...phones])await resumeClock(p);}},timeout,{independent:true});
  }
  /** A real five-second rate sample, not a check of whether the clock was installed. */
  async function clock() {
    await assertClockRunning(h.host,'Coverage clock');h.note('Clock sample host load average before',loadavg()[0] ?? 0);const a0=performance.now(),before=await view(h.host),a1=performance.now();await delay(5000);
    const b0=performance.now(),after=await view(h.host),b1=performance.now(),seconds=(b1-a0)/1000,rate=(after.tick-before.tick)/60/seconds;
    assert.equal(before.phase,'play');assert.equal(after.phase,'play');h.note('Clock midpoint real seconds',((b0+b1)-(a0+a1))/2000);h.note('Clock endpoint uncertainty ms',(a1-a0+b1-b0)/2);assert.ok(seconds>=5,'Rate window is at least five real seconds');
    h.note('Clock sample host load average after',loadavg()[0] ?? 0);h.note('Clock sample ticks',after.tick-before.tick);h.note('Clock sample real seconds',seconds);h.note('game seconds per real second',rate);await check('Live clock >= 0.95 game s / real s',()=> { assert.ok(rate>=0.95,`Clock rate ${String(rate)}`); });
  }
  /** D-474: inspect actual drawn sprites after the entrance has settled.
   * @param {HighlightView} v @param {number} tile @param {number} seat @param {string} name @param {boolean} [pixels] @param {number} [predictedInkSize] */
  async function ringEvidence(v,tile,seat,name,pixels=true,predictedInkSize) {
    const r=await observe(h.host),actor=cook(v,seat),ring=r.rings.find(s=>s.cook===actor.id);
    assert.ok(ring);assert.equal(ring.tile,tile);
    const plaque=targetPlaque(v.level,tile,!!v.versus);
    const shown=v.cooks.find(c=>c.id===actor.id);assert.ok(shown);
    const rect=targetRect(tile,v.level.width,v.level.height,shown.targetHighlight.lane,!!v.versus,undefined,plaque??null);
    const scale=ring.width/rect.width;
    const targeting=v.cooks.filter(c=>c.targetTile===tile).sort((a,b)=>(v.players.find(p=>p.id===a.id)?.seat ?? 0)-(v.players.find(p=>p.id===b.id)?.seat ?? 0));
    await check(`${name}: frame inside plaque, seat order and depth`,()=>{
      const token=PLAYER_COLOURS.find(t=>t.seat===seat);assert.ok(token);
      assert.equal(ring.visible,true);assert.equal(ring.alpha,1,'Frame entrance settled');
      assert.equal(ring.tint,parseInt(token.colour.slice(1),16));
      const fronts=r.fronts.filter(f=>f.tile===tile&&f.visible);assert.ok(fronts.length,'Target front exists');
      const plaques=r.labels.filter(p=>p.tile===tile&&p.visible);
      const timber=v.level.id==='kopitiam-first-shift';
      if(timber && plaque){
        assert.equal(plaques.length,0);
        assert.ok(r.stationHints.some(hint=>hint.tile===tile&&hint.visible&&hint.text===stationLabel(v.level,tile)),'Faced station shows its contextual name');
        assert.equal(ring.text.visible,false,'No permanent lettering on the interaction frame');
      }else if(plaque){assert.ok(plaques.length,'Target plaque exists');
      assert.ok(plaques.every(p=>{
        const strip=p.height/scale<plaque.top+plaque.height,top=p.y+(strip?0:plaque.top)*scale;
        return ring.x>=p.x-.01&&ring.x+ring.width<=p.x+p.width+.01&&ring.y>=top-.01&&ring.y+ring.height<=top+plaque.height*scale+.01;
      }),'Observed frame bounds inside own plaque fill');
      }else {assert.equal(shown.targetHighlight.plaque,false);assert.equal(ring.text.visible,false);}
      for(const [lane,c] of targeting.entries()){
        const player=v.players.find(p=>p.id===c.id),colour=PLAYER_COLOURS.find(p=>p.seat===player?.seat);assert.ok(colour);
        const frame=r.rings.find(p=>p.cook===c.id);assert.ok(frame);
        assert.equal(frame.visible,true);assert.equal(frame.tint,parseInt(colour.colour.slice(1),16));
        assert.equal(c.targetHighlight.lane,lane,'Frame segments follow targeting seats');
        assert.equal(c.targetHighlight.count,targeting.length,'Equal perimeter split count');
      }
      if(plaque&&!timber){assert.ok(plaques.every(p=>ring.zIndex>p.zIndex),'Frame above plaque fill');
      assert.ok(r.rings.some(p=>p.tile===tile&&p.text.visible&&p.text.zIndex>ring.zIndex),'Prepared word ink above frame');}
      const parts=r.sprites.filter(s=>s.cook===actor.id&&s.visible);assert.ok(parts.length);
      assert.ok(parts.every(s=>ring.zIndex<s.zIndex),'Frame below acting cook');
    });
    const canvas=await h.host.locator('canvas[aria-label="Wok Kaki kitchen"]').boundingBox();assert.ok(canvas);
    const viewport=h.host.viewportSize();assert.ok(viewport);
    const x=Math.max(0,Math.floor(canvas.x+ring.x*canvas.width/1920)),y=Math.max(0,Math.floor(canvas.y+ring.y*canvas.height/1080));
    const clip={x,y,width:Math.min(viewport.width-x,Math.ceil(ring.width*canvas.width/1920)),height:Math.min(viewport.height-y,Math.ceil(ring.height*canvas.height/1080))};
    const png=await h.host.screenshot({type:'png',clip});
    const samples=targeting.map(c=>{
      const player=v.players.find(p=>p.id===c.id),token=PLAYER_COLOURS.find(p=>p.seat===player?.seat);assert.ok(token);
      return {colour:token.colour,points:nativeFramePixels(targetPixels(c.targetHighlight.lane,targeting.length,plaque),ring.x,ring.y,scale,plaque?.top??Math.floor(-COUNTER_FRONT_HEIGHT)).map(p=>({x:canvas.x+p.x*canvas.width/1920-clip.x,y:canvas.y+p.y*canvas.height/1080-clip.y}))};
    });
    const edgeCounts=await h.host.evaluate(async({data,samples,clipWidth})=>{
      const img=new Image();img.src=`data:image/png;base64,${data}`;await img.decode();
      const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');if(!ctx)throw Error('No pixel reader');ctx.drawImage(img,0,0);
      const pixels=ctx.getImageData(0,0,c.width,c.height).data;
      return samples.map(s=>{
        const rgb=[1,3,5].map(i=>parseInt(s.colour.slice(i,i+2),16)),matches=new Set();
        for(const p of s.points){const x=Math.floor(p.x*img.width/clipWidth),y=Math.floor(p.y*img.width/clipWidth),at=(y*c.width+x)*4;
          if(x>=0&&y>=0&&x<c.width&&y<c.height&&rgb.every((v,i)=>Math.abs((pixels[at+i]??-255)-v)<=25))matches.add(y*c.width+x);
        }return matches.size;
      });
    },{data:png.toString('base64'),samples,clipWidth:clip.width});
    edgeCounts.forEach((count,index)=>{h.note(`${name}: seat ${String(index+1)} native canvas edge pixels`,count);});
    await check(`${name}: plaque crop contains every seat colour at its exported frame edge`,()=>{assert.ok(edgeCounts.length&&edgeCounts.every(n=>n>=13),JSON.stringify(edgeCounts));});
    if(pixels&&plaque){
      // One screenshot pixel per native backing-store pixel; never upscale evidence.
      assert.equal(viewport.width,1920);assert.equal(viewport.height,1080);
      assert.equal(canvas.width,1920);assert.equal(canvas.height,1080);
      const bracketGlow=r.glows.find(g=>g.tile===tile&&g.visible&&g.alpha>0);
      const capture=await h.host.screenshot({type:'png'});
      const samples=await h.host.evaluate(async({data,path,setPath,level,tile,geometry,band,word,scale,nativeX,nativeY,bracket,bracketX,bracketY,bracketHalfWidth,bracketVisible})=>{
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite module has the checked text API.
        const {stationPlaqueText}=/** @type {typeof import('../../games/tabao-rush/host/text')} */ (/** @type {unknown} */ (await import(path)));
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite module has the checked pure set API.
        const {restoredInkSet}=/** @type {typeof import('../../tools/uat/restored-ink')} */ (/** @type {unknown} */ (await import(setPath)));
        const image=new Image();image.src=`data:image/png;base64,${data}`;await image.decode();
        if(image.width!==1920||image.height!==1080)throw Error('Native capture must be 1920×1080');
        const output=document.createElement('canvas');output.width=1920;output.height=1080;
        const oc=output.getContext('2d');if(!oc)throw Error('No capture reader');oc.drawImage(image,0,0);
        const actual=oc.getImageData(0,0,1920,1080).data;
        const mask=(()=>{
          const glyph=document.createElement('canvas');glyph.width=geometry.width;glyph.height=geometry.height;
          const gc=glyph.getContext('2d');if(!gc)throw Error('No glyph preparation');
          gc.fillStyle='white';
          stationPlaqueText(gc,level,tile,word,geometry.textTop,geometry.fit);
          const native=document.createElement('canvas');native.width=1920;native.height=1080;
          const nc=native.getContext('2d');if(!nc)throw Error('No native reference reader');
          nc.setTransform(scale,0,0,scale,nativeX,nativeY);nc.drawImage(glyph,0,0);
          return nc.getImageData(0,0,1920,1080).data;
        })();
        const ink=[],outline=[],shiftedInk=[],shiftedOutline=[];
        let bracketOverlap=0;
        for(let y=0;y<1080;y++)for(let x=0;x<1920;x++){
          const tx=(x+.5-nativeX)/scale,ty=(y+.5-nativeY)/scale;
          if(tx<0||tx>=geometry.width||ty<0||ty>=geometry.height)continue;
          if(tx>=band&&tx<geometry.width-band&&ty>=band&&ty<geometry.height-band)continue;
          const at=(y*1920+x)*4,pixel=Array.from(actual.slice(at,at+3));
          const set=restoredInkSet(mask,1920,1080,x,y);
          if(set&&bracketVisible){
            const bx=(x+.5-bracketX)/scale,by=(y+.5-bracketY)/scale;
            const near=/** @param {number} v @param {number} a @param {number} b */ (v,a,b)=>v>=a-bracketHalfWidth&&v<=b+bracketHalfWidth;
            // Four L arms; expanded by half the stroke width for raster coverage.
            for(const [cx,cy,sx,sy] of [[bracket.x,bracket.y,1,1],[bracket.x+bracket.width,bracket.y,-1,1],[bracket.x,bracket.y+bracket.height,1,-1],[bracket.x+bracket.width,bracket.y+bracket.height,-1,-1]]){
              if(cx===undefined||cy===undefined||sx===undefined||sy===undefined)throw Error('Invalid bracket geometry');
              if((Math.abs(by-cy)<=bracketHalfWidth&&near(bx,Math.min(cx,cx+sx*bracket.arm),Math.max(cx,cx+sx*bracket.arm)))||(Math.abs(bx-cx)<=bracketHalfWidth&&near(by,Math.min(cy,cy+sy*bracket.arm),Math.max(cy,cy+sy*bracket.arm)))){bracketOverlap++;break;}
            }
          }
          const shifted=x+3<1920?Array.from(actual.slice(at+12,at+15)):[-255,-255,-255];
          if(set==='ink'){ink.push(pixel);shiftedInk.push(shifted);}
          else if(set==='outline'){outline.push(pixel);shiftedOutline.push(shifted);}
        }
        return {ink,outline,shiftedInk,shiftedOutline,bracketOverlap};
      },{data:capture.toString('base64'),path:`/@fs${new URL('../../games/tabao-rush/host/text.ts',import.meta.url).pathname}`,setPath:`/@fs${new URL('../../tools/uat/restored-ink.ts',import.meta.url).pathname}`,level:v.level,tile,geometry:fixturePlaqueReference(v.level,tile,stationLabel(v.level,tile),!!v.versus),band:TARGET_RESTORE_BAND,word:stationLabel(v.level,tile),scale,nativeX:canvas.x+ring.x,nativeY:canvas.y+ring.y,bracket:acceptanceBracket,bracketVisible:!!bracketGlow,bracketX:canvas.x+(bracketGlow?.x??0),bracketY:canvas.y+(bracketGlow?.y??0),bracketHalfWidth:EDGE_WIDTH/2+.5});
      h.note(`${name}: restored band pixels intersecting bracket geometry (retained)`,samples.bracketOverlap);
      const rgb=/** @param {string} colour */ colour=>[1,3,5].map(i=>parseInt(colour.slice(i,i+2),16));
      const ink=compareRestoredInk(samples,rgb(ON_COLOUR),rgb(THEMES.console.chip.fill),targeting.map(c=>{const player=v.players.find(p=>p.id===c.id),token=PLAYER_COLOURS.find(p=>p.seat===player?.seat);assert.ok(token);return rgb(token.colour);}));
      if(predictedInkSize!==undefined)await check(`${name}: chooser and observed band ink agree within one pixel`,()=>{assert.ok(Math.abs(predictedInkSize-ink.inkSize)<=1,JSON.stringify({predictedInkSize,measured:ink.inkSize}));});
      for(const [key,value] of Object.entries(ink))if(typeof value==='number')h.note(`${name}: restored native ${key}`,value);
      await check(`${name}: restored native ink and outline match reference`,()=>{assert.ok(ink.pass,JSON.stringify(ink));});
      const shifted=compareRestoredInk({ink:samples.shiftedInk,outline:samples.shiftedOutline},rgb(ON_COLOUR),rgb(THEMES.console.chip.fill),[]);
      h.note(`${name}: reference shifted 3 native px horizontal pass`,Number(shifted.pass));
      await check(`${name}: ink against plaque fill negative control <= 50%`,()=>{assert.ok(ink.inkAgainstFillFraction<=.5,JSON.stringify(ink));});
      await check(`${name}: outline against ink negative control <= 50%`,()=>{assert.ok(ink.outlineAgainstInkFraction<=.5,JSON.stringify(ink));});
      await check(`${name}: reference shifted 3 native px horizontal fails`,()=>{assert.equal(shifted.pass,false,JSON.stringify(shifted));});
    }
    const enlarged=await h.host.evaluate(async data=>{const image=new Image();image.src=`data:image/png;base64,${data}`;await image.decode();const c=document.createElement('canvas');c.width=image.width*3;c.height=image.height*3;const ctx=c.getContext('2d');if(!ctx)throw Error('No crop context');ctx.imageSmoothingEnabled=false;ctx.drawImage(image,0,0,c.width,c.height);return c.toDataURL('image/png').split(',')[1];},png.toString('base64'));
    assert.ok(enlarged);await writeFile(join(h.evidence,`${name}-3x.png`),Buffer.from(enlarged,'base64'));
  }
  /** @param {string} name */
  async function strip(name) {try{await h.frameStrip(name,h.host,{frames:8,everyMs:100});}finally{await resumeClock(h.host);}}
  /** @param {number} tile */
  async function visit(tile) {await walk(h,phones,tile);await cross(h,phones);}
  async function refusedPress(part='cross') {const p=phones[0];assert.ok(p);const cookId=cook(await view(h.host)).id,id=part==='cross'?cookId:`${cookId}:triangle`,before=(await observe(h.host)).acks[id] ?? 0;
    await press(h,p,part,async()=>((await observe(h.host)).acks[id] ?? 0)>before);
    h.note('Refused Cross host acknowledgement',((await observe(h.host)).acks[id] ?? 0)-before);
  }
  /** @type {Map<string,string>} */ const itemLooks=new Map();
  /** @param {string} kind @param {string} place @param {string} name @param {number} [tile] @param {string} [ingredient] */
  async function stateEvidence(kind,place,name,tile,ingredient) {
    const v=await view(h.host),r=await observe(h.host);
    await check(`TR-042 ${name}: published state and actual drawn item`,()=>{
      const item=v.items.find(i=>i.kind===kind&&i.place.kind===place&&(!ingredient||i.ingredient===ingredient)&&(tile===undefined||(i.place.kind==='counter'&&i.place.tile===tile)));assert.ok(item,`${kind} ${place}`);
      const drawn=r.sprites.filter(s=>s.item===item.id&&s.visible&&s.width>0&&s.height>0);assert.ok(drawn.length,'Item has visible renderer sprites');
      const signature=drawn.map(s=>s.texture).sort().join(','),key=`${item.ingredient ?? 'dish'}:${kind}`;for(const [state,look] of itemLooks)if(state.startsWith(`${item.ingredient ?? 'dish'}:`)&&state!==key)assert.notEqual(signature,look,`${key} must look different from ${state}`);itemLooks.set(key,signature);
    });await evidence(h,name);
    const item=v.items.find(i=>i.kind===kind&&i.place.kind===place&&(!ingredient||i.ingredient===ingredient)&&(tile===undefined||(i.place.kind==='counter'&&i.place.tile===tile)));const sprite=r.sprites.find(s=>s.item===item?.id&&s.visible);if(sprite){const clip={x:Math.max(0,Math.floor(sprite.x)),y:Math.max(0,Math.floor(sprite.y)),width:Math.ceil(sprite.width),height:Math.ceil(sprite.height)};const crop=await h.host.screenshot({type:'png',clip});const enlarged=await h.host.evaluate(async data=>{const image=new Image();image.src=`data:image/png;base64,${data}`;await image.decode();const c=document.createElement('canvas');c.width=image.width*3;c.height=image.height*3;const ctx=c.getContext('2d');if(!ctx)throw Error('No crop context');ctx.imageSmoothingEnabled=false;ctx.drawImage(image,0,0,c.width,c.height);return c.toDataURL('image/png').split(',')[1];},crop.toString('base64'));assert.ok(enlarged);await writeFile(join(h.evidence,`${name}-3x.png`),Buffer.from(enlarged,'base64'));}
  }
  /** Real chicken-rice driver; no item or score fixtures. @param {boolean} capture */
  async function dish(capture=false) {
    const v=await view(h.host),plate=appliance(v,'plating');
    await visit(appliance(v,'dish-rack'));if(capture){const id=held(await view(h.host))?.id;await refusedPress('triangle');await check('TR-009 plate cannot be thrown',async()=> { assert.equal(held(await view(h.host))?.id,id); });}await visit(plate);
    for(const ingredient of ['rice','chicken','cucumber']) {
      await visit(crate(v,ingredient));
      if(capture&&ingredient!=='cucumber')await stateEvidence('raw','held',`${ingredient}-raw-in-hand`,undefined,ingredient);
      const tile=appliance(v,ingredient==='rice'?'rice':'chop');await visit(tile);
      if(capture&&ingredient!=='cucumber')await stateEvidence('raw','counter',`${ingredient}-raw-on-station`,tile,ingredient);
      const done=async()=>{const s=(await view(h.host)).stations.find(s=>s.tile===tile);return s?.contents?.kind===(ingredient==='rice'?'cooked':'chopped');};
      if(ingredient==='rice')await h.until(done,{label:'Rice cooks on live clock',timeoutMs:20000});else await work(h,phones,done);
      if(capture)await stateEvidence(ingredient==='rice'?'cooked':'chopped','counter',`${ingredient}-processed-on-station`,tile,ingredient);
      await cross(h,phones);
      if(capture)await stateEvidence(ingredient==='rice'?'cooked':'chopped','held',`${ingredient}-processed-in-hand`,undefined,ingredient);
      await visit(plate);
    }
    if(capture)await stateEvidence('dish','counter','plated-on-station',plate);await cross(h,phones);
    if(capture){await stateEvidence('dish','held','plated-in-hand');const id=held(await view(h.host))?.id;await refusedPress('triangle');await check('TR-009 finished dish cannot be thrown',async()=> { assert.equal(held(await view(h.host))?.id,id); });}
    await walk(h,phones,appliance(v,'serving'));
    const before=await view(h.host);await cross(h,phones);const after=await view(h.host);
    return {before,after};
  }

  const seenLayouts=new Set();
  const seenNames=new Set();
  for(let index=1;index<=5;index++)await scenario(`1.${String(index)} TR-050/TR-057 level ${String(index+1)}: four live cooks, two viewports`,async()=>{
    await boot(index);const v=await view(h.host),expected=LEVELS[index];assert.ok(expected);
    await check('Authored layout ID and venue',()=>{assert.equal(v.level.id,expected.id);assert.equal(v.level.venue,expected.venue);assert.equal(v.level.name,expected.name);assert.ok(!seenNames.has(v.level.name));assert.equal(v.cooks.length,4);assert.ok(!seenLayouts.has(JSON.stringify(v.level.tiles)));});seenLayouts.add(JSON.stringify(v.level.tiles));seenNames.add(v.level.name);
    // Venues intentionally repeat across levels; layouts, rather than venue categories, must differ.
    for(const [width,height] of /** @type {const} */ ([[1920,1080],[1280,720]])) {
      await resizeViewport(h.host,{width,height});await delay(300);
      const kitchenBefore=(await observe(h.host)).kitchen;
      await Promise.all(phones.map((p,i)=>stick(p,i%2?1:-1,0,350)));await clock();
      const box=(await observe(h.host)).kitchen;
      await check('Camera stays fixed during stick stretch',()=> { assert.deepEqual(box,kitchenBefore); });
      const canvas=await h.host.locator('canvas').boundingBox();
      await check(`Stage fits viewport ${String(width)}`,()=>{assert.ok(canvas&&canvas.width>0&&canvas.height>0);assert.ok(canvas.x>=0&&canvas.y>=0&&canvas.x+canvas.width<=width+1&&canvas.y+canvas.height<=height+1,JSON.stringify(canvas));});
      await check(`Kitchen inside stage ${String(width)}`,()=>{assert.ok(box.visible);assert.ok(canvas);const sx=canvas.width/1920,sy=canvas.height/1080;const drawn={x:canvas.x+box.x*sx,y:canvas.y+box.y*sy,width:box.width*sx,height:box.height*sy};assert.ok(drawn.x>=canvas.x&&drawn.y>=canvas.y&&drawn.x+drawn.width<=canvas.x+canvas.width+1&&drawn.y+drawn.height<=canvas.y+canvas.height+1,JSON.stringify({drawn,canvas}));});
      await check(`No scroll ${String(width)}`,async()=> { assert.deepEqual(await h.host.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,vw:innerWidth,vh:innerHeight})),{w:width,h:height,vw:width,vh:height}); });
      await evidence(h,`level-${String(index+1)}-${String(width)}`);
    }
  });

  await scenario('2 TR-010 scripted burn, fire spread, refusal and extinguisher',async()=>{
    await boot(4);const v=await view(h.host),tile=appliance(v,'rice');
    await visit(crate(v,'rice'));await visit(tile);
    await h.until(async()=>(await view(h.host)).stations.find(s=>s.tile===tile)?.contents?.kind==='burnt',{label:'Scripted rice burn',timeoutMs:45000});
    const burned=(await view(h.host)).tick;await evidence(h,'burnt-before-fire');
    // Narrow snapshots only during ignition and persistence windows.
    const firePoll=()=>h.host.evaluate(()=>{
      const element=/** @type {Element & {__trView:{tick:number,stations:{tile:number,fire:boolean}[]}}|null} */ (document.querySelector('[data-tr-texture-bytes]'));
      if(!element)throw new Error('Wok Kaki public view is unavailable');
      const v=element.__trView;
      return {tick:v.tick,stations:v.stations.map(({tile,fire})=>({tile,fire}))};
    });
    let lastNoFire=await firePoll(),ignited=lastNoFire;
    const ignitionDeadline=Date.now()+7000;
    while(!ignited.stations.find(s=>s.tile===tile)?.fire){
      assert.ok(ignited.stations.every(s=>!s.fire),'Another fire preceded the origin; ignition phase is ambiguous');
      lastNoFire=ignited;
      assert.ok(Date.now()<ignitionDeadline,'Timed out waiting for ignition');
      await delay(25);ignited=await firePoll();
    }
    await check('Fire starts after five more seconds',()=> { assert.ok(ignited.tick-burned>=280&&ignited.tick-burned<=380); });
    await check('Fire has a visible flame sprite',async()=>{assert.ok((await observe(h.host)).sprites.some(s=>s.visible&&s.fireTile===tile));});await strip('fire-start');await evidence(h,'fire-drawn');
    const fireTiles=ignited.stations.filter(s=>s.fire).map(s=>s.tile);
    await check('Fire spreads after six seconds',async()=>{await h.until(async()=>(await view(h.host)).stations.filter(s=>s.fire).length>fireTiles.length,{label:'Fire spreads after six seconds',timeoutMs:8000});});
    const spread=await view(h.host),added=spread.stations.filter(s=>s.fire&&!fireTiles.includes(s.tile));
    await check('Spread follows authored neighbouring station rule',()=>{assert.ok(spread.tick-ignited.tick>=330&&spread.tick-ignited.tick<=480);assert.ok(added.length);assert.ok(added.every(s=>fireTiles.some(t=>fireNeighbours(v,t).includes(s.tile))));});await strip('fire-spread');
    await visit(crate(v,'rice'));await walk(h,phones,tile);const before=held(await view(h.host));assert.equal(before?.kind,'raw');
    await refusedPress();
    await check('Burning station refuses raw rice',async()=>{const now=await view(h.host);assert.equal(held(now)?.id,before.id);assert.equal(now.stations.find(s=>s.tile===tile)?.contents,null);});
    await walk(h,phones,appliance(v,'bin'));await cross(h,phones);
    const extinguisher=v.level.extinguisherTile;assert.ok(extinguisher!==undefined);await visit(extinguisher);await walk(h,phones,tile);
    /** @type {Awaited<ReturnType<typeof firePoll>>|undefined} */ let putOutObservation;
    /** @type {ReturnType<typeof fireCadence>|undefined} */ let cadence;
    /** @type {Promise<unknown>|undefined} */ let persistenceResult;
    /** @type {Awaited<ReturnType<typeof firePoll>>[]} */ const firePolls=[];
    let lastOriginBurningTick=ignited.tick;
    /** @type {number|undefined} */ let extinguishedStillTick;
    /** @type {number[]} */ const putOutStripTicks=[];
    await work(h,phones,async()=>withClockPaused(h.host,async()=>{
      const now=await firePoll(),station=now.stations.find(s=>s.tile===tile);assert.ok(station);
      if(station.fire){lastOriginBurningTick=now.tick;return false;}
      putOutObservation=now;
      try{cadence=fireCadence(lastNoFire.tick,ignited.tick,now.tick,now.stations.some(s=>s.fire),lastOriginBurningTick);}
      catch(error){
        await writeFile(join(h.evidence,'fire-spread-cadence.json'),JSON.stringify({ignitionBracket:{lastNoFireTick:lastNoFire.tick,firstOriginFireTick:ignited.tick},putOutTick:now.tick,lastOriginBurningTick,k:null,nextEventTick:null,ambiguous:true},null,2));
        throw error;
      }
      // Start at detection, before mouse-up, soft checks, writes or captures.
      const nextEventTick=cadence.nextEventTick;firePolls.push(now);
      const persistence=(async()=>{
        let latest=now;
        // A wall-clock bound, not a poll count: polls while the clock is paused for the
        // still and strip repeat a tick and must not use up the budget. Three times the
        // real time the remaining ticks need at 60 Hz, plus 60 s, still catches a stalled clock.
        const deadline=Date.now()+((nextEventTick-now.tick)/60)*3000+60000;
        while(latest.tick<nextEventTick){
          await delay(25);latest=await firePoll();firePolls.push(latest);
          assert.ok(Date.now()<deadline,`Persistence observer timed out at tick ${String(latest.tick)} before ${String(nextEventTick)}`);
        }
      })();
      persistenceResult=persistence.then(()=>null,(/** @type {unknown} */ error)=>error);
      // The detection poll and still share a paused clock: writes and settling cannot
      // advance the image beyond the out-state or into the next spread event.
      extinguishedStillTick=now.tick;
      assert.ok(extinguishedStillTick<nextEventTick,'Out-state still must precede the next event');
      await writeFile(join(h.evidence,'extinguished-station.json'),JSON.stringify({tick:extinguishedStillTick,view:await view(h.host),render:await observe(h.host),highlightView:await highlightView(h.host)},null,2));
      await h.shot('extinguished-station',h.host,undefined,false);
      await h.frameStrip('extinguisher-puts-fire-out',h.host,{frames:8,everyMs:0,checkFrame:async index=>{
        if(index>0){
          const latest=await firePoll();
          // Leave a full tick before the event, including clock/frame rounding.
          const advanceMs=Math.min(100,Math.max(0,nextEventTick-latest.tick-2)*1000/60);
          if(advanceMs>0)await h.host.clock.runFor(advanceMs);
        }
        const frame=await firePoll();putOutStripTicks.push(frame.tick);
        assert.ok(frame.tick<nextEventTick,'Put-out strip must precede the next event');
        assert.equal(frame.stations.find(s=>s.tile===tile)?.fire,false);
      }});
      return true;
    }));
    assert.ok(putOutObservation);assert.ok(cadence);assert.ok(persistenceResult);
    const putOut=putOutObservation,outStation=putOut.stations.find(s=>s.tile===tile);await check('Extinguisher puts the station fire out',()=>{assert.ok(outStation);assert.equal(outStation.fire,false);});
    await writeFile(join(h.evidence,'fire-put-out-observation.json'),JSON.stringify(putOut,null,2));
    const cadenceInput={ignitionBracket:{lastNoFireTick:lastNoFire.tick,firstOriginFireTick:ignited.tick},putOutTick:putOut.tick,lastOriginBurningTick,extinguishedStillTick,putOutStripTicks};
    const nextEventTick=cadence.nextEventTick,observerResult=persistenceResult;
    await writeFile(join(h.evidence,'fire-spread-cadence.json'),JSON.stringify({...cadenceInput,...cadence},null,2));
    await check('Extinguished station stays out until the next legal spread tick',async()=>{
      const error=await observerResult;if(error)throw new Error('Fire persistence observer failed',{cause:error});
      let outPolls=0;
      for(const poll of firePolls){
        if(poll.tick<=putOut.tick||poll.tick>=nextEventTick)continue;
        const station=poll.stations.find(s=>s.tile===tile);assert.ok(station);
        assert.equal(station.fire,false,'Fire returned before the next legal spread tick');
        outPolls++;
      }
      assert.ok(outPolls>0,'Must observe the origin out at a tick after put-out and before the next legal spread tick');
      assert.ok(extinguishedStillTick!==undefined&&extinguishedStillTick<nextEventTick);
    });
    // A neighbouring fire may legitimately have re-lit the origin at the event.
    // The evidence is named for this observation, never presented as an out-state still.
    await strip('extinguisher-through-next-spread');await evidence(h,'extinguished-through-next-spread');
  },240000);

  await scenario('2b TR-010 level 4 burnt food never ignites',async()=>{await boot(3);const v=await view(h.host),tile=appliance(v,'rice');await visit(crate(v,'rice'));await visit(tile);await h.until(async()=>(await view(h.host)).stations.find(s=>s.tile===tile)?.contents?.kind==='burnt',{label:'Level 4 rice burns',timeoutMs:45000});const began=(await view(h.host)).tick;await h.until(async()=>(await view(h.host)).tick-began>=420,{label:'More than five seconds burnt in level 4',timeoutMs:10000});await check('Level 4 has no fire',async()=> { assert.ok((await view(h.host)).stations.every(s=>!s.fire)); });await evidence(h,'level-4-burnt-no-fire');});
  await scenario('3 TR-033 accepting stations glow in the holder seat colour',async()=>{
    await boot(2);await visit(crate(await view(h.host),'chicken'));const v=await view(h.host),c=cook(v),item=held(v);assert.ok(item);
    // docs/games/tabao-rush.md:112–113 (next step), :124 (Bin takes food). Raw chicken goes to Chop or Bin.
    const expected=v.stations.filter(s=>['chop','bin'].includes(s.type)).map(s=>s.tile).sort((a,b)=>a-b);
    const holder=v.cooks.find(holder=>holder.id===c.id),player=v.players.find(p=>p.id===holder?.id),token=PLAYER_COLOURS.find(t=>t.token===player?.colour);assert.ok(token);
    const glowRender=await observe(h.host);
    const glows=glowRender.glows.filter(g=>g.cook===c.id&&g.visible&&g.alpha>0);
    await check('Exactly accepting stations glow',()=>{assert.ok(expected.length);assert.deepEqual(glows.map(g=>g.tile).sort((a,b)=>a-b),expected);});
    await check('Numbered acceptance discs preserve their prepainted colours',()=> { assert.ok(glows.length&&glows.every(g=>g.tint===0xffffff)); });await evidence(h,'held-item-acceptance-glows');
    const png=await h.host.screenshot({type:'png'});await writeFile(join(h.evidence,'glow-pixels.png'),png);
    // Read back only each accepting glow's box (about 85k values, not the 8.3M of the full frame).
    const boxes=glows.map(g=>({x:Math.max(0,Math.floor(g.x)),y:Math.max(0,Math.floor(g.y)),width:Math.ceil(g.x+g.width)-Math.max(0,Math.floor(g.x)),height:Math.ceil(g.y+g.height)-Math.max(0,Math.floor(g.y))}));
    const crops=await h.host.evaluate(async ({data,boxes})=>{
      const img=new Image();img.src=`data:image/png;base64,${data}`;await img.decode();
      const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;
      const ctx=canvas.getContext('2d');if(!ctx)throw Error('No pixel reader');ctx.drawImage(img,0,0);
      return boxes.map(b=>{const w=Math.max(1,Math.min(b.width,img.width-b.x)),hh=Math.max(1,Math.min(b.height,img.height-b.y));return {width:w,height:hh,pixels:Array.from(ctx.getImageData(b.x,b.y,w,hh).data)};});
    },{data:png.toString('base64'),boxes});
    const cookSprites=glowRender.sprites.filter(s=>s.cook&&s.visible&&s.alpha>0);
    const counts=glows.flatMap((g,i)=>{const b=boxes[i],crop=crops[i];if(!b||!crop)throw Error('Missing glow crop');
      return sampleAcceptancePixels({...crop,glows:[{...g,x:g.x-b.x,y:g.y-b.y}],colour:token.colour,ink:SEAT_NUMERAL,lane:acceptanceLane((player?.seat??1)-1),cooks:cookSprites.map(c=>({...c,x:c.x-b.x,y:c.y-b.y})),bracket:acceptanceBracket,edgeWidth:EDGE_WIDTH,rasterWidth:TILE+2*space[21]});});
    await writeFile(join(h.evidence,'acceptance-bracket-pixels.json'),JSON.stringify(counts,null,2));
    const exemptions=counts.flatMap(n=>n.covered.flatMap((cooks,corner)=>cooks.map(cook=>({station:n.tile,corner,cook}))));
    const message=`Every accepting station has seat-coloured disc, contrasting numeral and uncovered bracket arms; exempted arms: ${JSON.stringify(exemptions)}`;
    h.note(message,1);
    await check(message,()=> {
      const clear=counts.filter(n=>n.covered.every(cooks=>cooks.length===0));
      assert.ok(counts.length===expected.length&&counts.every(n=>n.disc>=3&&n.numeral>=3&&n.arms.every((pixels,corner)=>pixels>=3||n.covered[corner]?.length))&&clear.length>=expected.length-1&&clear.some(n=>v.stations.some(s=>s.tile===n.tile&&s.type==='chop')),JSON.stringify(counts));
    });
  });
  await scenario('4 TR-021 pre-press target highlight and action',async()=>{
    await boot();const seat=2,tile=crate(await view(h.host),'chicken');await walk(h,phones,tile,seat);await delay(duration.fast);const before=await highlightView(h.host);
    await evidence(h,'before-target-press');
    await check('Empty-hand pre-press target highlight',()=> {assertTargetHighlight(before,tile,seat);});
    await ringEvidence(before,tile,seat,'empty-hand-ring',false);
    await cross(h,phones,seat);await check('Press takes from pre-press target',async()=> { assert.equal(held(await view(h.host),seat)?.ingredient,'chicken'); });
    const chop=appliance(before,'chop');await walk(h,phones,chop,seat);await delay(duration.fast);const carrying=await highlightView(h.host);
    await evidence(h,'carrying-before-target-press');
    await check('Held-item pre-press target highlight',()=>{assertTargetHighlight(carrying,chop,seat);});
    await ringEvidence(carrying,chop,seat,'carrying-ring',false);
    const id=held(carrying,seat)?.id;await cross(h,phones,seat);await check('Held press places at highlighted target',async()=> { assert.equal((await view(h.host)).stations.find(s=>s.tile===chop)?.contents?.id,id); });await evidence(h,'after-target-press');
  });
  await scenario('5 TR-035 live north-counter cook depth',async()=>{
    await boot();const v=await view(h.host),tile=v.level.tiles.findIndex((t,i)=>i<v.level.width&&t.kind==='station');assert.ok(tile>=0);await walk(h,phones,tile);
    const current=await view(h.host),c=cook(current),render=await observe(h.host);
    await check('Cook floor contact stays on floor',()=> { assert.equal(current.level.tiles[Math.floor(c.y)*current.level.width+Math.floor(c.x)]?.kind,'floor'); });
    await check('Faced north station stays behind cook',()=>{const parts=render.sprites.filter(s=>s.cook===c.id&&s.visible);assert.ok(parts.length>=2);const feet=projectY(c.y,current.level.height)*10;
      const north=render.fronts.filter(f=>f.tile===tile&&f.visible);assert.ok(north.length);assert.ok(north.every(f=>f.depth<feet&&parts.every(s=>f.depth<s.depth)));});await evidence(h,'north-counter-depth');
    const southTile=current.level.tiles.findIndex((t,at)=>t.kind==='station'&&Math.floor(at/current.level.width)===current.level.height-1&&t.facing===6);assert.ok(southTile>=0);
    await walk(h,phones,southTile);const southView=await view(h.host),southCook=cook(southView),southRender=await observe(h.host);
    await check('Overlapping south fronts cover cook',()=>{const parts=southRender.sprites.filter(s=>s.cook===southCook.id&&s.visible);assert.ok(parts.length>=2);
      const southern=southRender.fronts.filter(f=>f.visible&&f.row===Math.floor(southCook.y)+1&&parts.some(s=>f.x<s.x+s.width&&f.x+f.width>s.x&&f.y<s.y+s.height&&f.y+f.height>s.y));assert.ok(southern.length,'At least one directly south overlapping front');assert.ok(southern.every(f=>parts.every(s=>s.depth<f.depth)));});await evidence(h,'south-counter-depth');
  });
  for(let index=0;index<6;index++)await scenario(`6.${String(index+1)} TR-036 rendered labels level ${String(index+1)}`,async()=>{
      await boot(index);const v=await view(h.host),render=await observe(h.host),labels=render.labels;
      if(v.level.id==='kopitiam-first-shift'){
        await check('Timber stations use artwork and action icons',()=>{
          assert.equal(labels.length,0,'Permanent station names are hidden');
          for(const station of v.stations){
            if(station.type==='dish-rack'||station.type==='return-counter')continue;
            assert.ok(render.stationSymbols.some(mark=>mark.tile===station.tile&&mark.operation===station.type&&mark.visible&&mark.width>0&&mark.height>0),station.type);
          }
        });
        await evidence(h,'timber-stations-level-1');return;
      }
      for(const [tile,t] of v.level.tiles.entries())if(t.kind==='station'||(t.kind==='counter'&&t.label)||tile===v.level.extinguisherTile)await check(`Level ${String(index+1)} label ${String(tile)}`,()=>{
        /** @type {Record<string,string>} */ const words={chop:'Chop',grill:'Grill',wok:'Wok',pot:'Soup',rice:'Cook',drinks:'Drinks',plating:'Plate',serving:'Serve',sink:'Wash',bin:'Bin','return-counter':'Dishes'};
        const expected=tile===v.level.extinguisherTile?'Extinguisher':t.kind==='station'?(t.ingredient?({'laksa-broth':'Broth','kway-teow':'Kway teow'}[t.ingredient] ?? t.ingredient.charAt(0).toUpperCase()+t.ingredient.slice(1)):t.stationType==='dish-rack'?(t.container==='bowl'?'Bowls':t.container==='cup'?'Cups':'Plates'):words[t.stationType ?? '']):t.kind==='counter'?t.label:'';const plaques=labels.filter(l=>l.tile===tile);assert.ok(plaques.length);for(const label of plaques){
        assert.ok(expected);assert.ok(expected.trim());assert.ok(label.visible,`Missing rendered ${expected}`);assert.equal(label.text,expected);if(t.kind==='station')assert.notEqual(label.text,t.stationId);assert.ok(!label.text.includes('-'));}
      });await evidence(h,`labels-level-${String(index+1)}`);
  });
  await scenario('7 TR-054/DATA-002 earn a star then reload host',async()=>{
    // One active cook avoids crew scaling; the harness remains capable of four/eight phones.
    await boot(0,1,true);
    const kitchen=(await view(h.host)).kitchens[0];assert.ok(kitchen);
    const publicKitchen=/** @type {typeof kitchen & { thresholds: readonly number[] }} */ (kitchen);
    const threshold=publicKitchen.thresholds[0];assert.ok(threshold);
    const basePoints=DISH_POINTS['chicken-rice'];assert.ok(basePoints);
    const penalty=Math.floor(basePoints/4), patienceSteps=patience('chicken-rice');
    const interval=scaling(1).interval;
    for(;;){
      const current=await view(h.host),live=current.kitchens[0];assert.ok(live);
      const remaining=current.timer.remaining;
      const expiring=live.orders.filter(order=>order.remaining<=remaining).length;
      // Even an immediate new order needs its full patience to expire. Lunch rush
      // starts with only that much time left, so later rush arrivals cannot expire.
      const futureExpiries=Math.max(0,1+Math.floor((remaining-patienceSteps)/interval));
      if(live.score>=threshold+penalty*(expiring+futureExpiries))break;
      assert.ok(remaining>0,'Round ended before the solo cook earned a star');
      await dish();
    }
    await waitForRoundEnd(h.host,phones,()=>view(h.host),240000,sample=>{
      h.note('Round completion game seconds per real second',sample.gameSecondsPerRealSecond);
      h.note('Round completion longest host frame gap ms',sample.document?.longestFrameGapMs ?? -1);
      h.note('Round completion long-task count',sample.document?.longTaskCount ?? -1);
      h.note('Round completion frame gaps over 50 ms',sample.document?.framesOver50ms ?? -1);
      h.note(`Round completion count source: ${sample.document?.countSource ?? 'absent'}`,1);
      h.note('Round completion realSeconds',sample.realSeconds);
      h.note('Round completion tick',sample.tick);
      h.note('Round completion remaining',sample.remaining);
      h.note(`Round completion visibility: ${sample.document?.visibility ?? 'absent'}`,1);
      h.note('Round completion browserNow',sample.document?.browserNow ?? -1);
    });
    const earnedText=await h.host.getByRole('main',{name:'Results',exact:true}).locator('.winner-score .coop-score-phrase').last().textContent();assert.match(earnedText ?? '',/^[1-3] of 3 stars$/);const earned=Number(earnedText?.charAt(0));assert.ok(earned>=1);await h.shot('earned-stars-results');const leader=phones[0];assert.ok(leader);await tvAction(h,leader,'Play again');
    const stars=h.host.locator('.tr-level-card').first().locator('.tr-level-stars');await h.until(async()=>await stars.getAttribute('aria-label')===`${String(earned)} of 3 stars`,{label:'Earned Results stars appear on level card',timeoutMs:10000});const saved=await stars.getAttribute('aria-label');
    await check('Earned at least one star in level select',()=> { assert.match(saved ?? '',/^[1-3] of 3 stars$/); });await h.shot('stars-level-select');
    await h.host.reload();await resumeClock(h.host);
    // Re-enter via paired leader after host recovery, without clearing host stores.
    await h.until(()=>leader.locator('[data-part="console-menu-choose"] button').isVisible(),{label:'Leader recovered after host reload',timeoutMs:45000});
    const recoveredLobby=h.host.getByRole('main',{name:'Host lobby',exact:true});
    const recoveredGame=h.host.locator('[data-game="tabao-rush"][data-focused="true"]');
    await h.until(async()=>await h.host.getByRole('region',{name:'Pick a level'}).isVisible()||await recoveredLobby.isVisible()||await recoveredGame.isVisible(),{label:'Host recovered UI',timeoutMs:45000});
    if(!await h.host.getByRole('region',{name:'Pick a level'}).isVisible()){
      if(await recoveredLobby.isVisible())await press(h,leader,'console-menu-choose',()=>recoveredGame.isVisible());
      await tvAction(h,leader,'Select');await tvAction(h,leader,'Start');
    }
    await h.host.getByRole('region',{name:'Pick a level'}).waitFor();
    await check('Stars persist after actual host reload',async()=> { assert.equal(await stars.getAttribute('aria-label'),saved); });await h.shot('stars-after-host-reload');
  },480000);
  await scenario('8 TR-008 served plate returns dirty, refuses food, washes clean',async()=>{
    await boot(0,1);const served=await dish(),servedId=held(served.before)?.id;const v=await view(h.host),ret=appliance(v,'return-counter');
    await h.until(async()=>!!(await view(h.host)).stations.find(s=>s.tile===ret)?.supply.length,{label:'Served plate returns after five seconds',timeoutMs:10000});
    await visit(ret);const dirty=held(await view(h.host));await check('Returned same container is dirty',()=> { assert.equal(dirty?.kind,'dirty-plate');assert.equal(dirty.id,servedId); });await evidence(h,'dirty-return-in-hand');
    const plate=appliance(v,'plating');await walk(h,phones,plate);
    const p=phones[0];assert.ok(p);
    // A dirty plate cannot be placed for assembly at all. A refused transfer
    // must not use cross(), whose acknowledgement requires a held-ID change.
    await refusedPress();
    await check('Dirty plate cannot be used for plating',async()=>{const now=await view(h.host);assert.equal(held(now)?.id,dirty?.id);assert.equal(held(now)?.kind,'dirty-plate');assert.equal(now.stations.find(s=>s.tile===plate)?.contents,null);});await evidence(h,'dirty-plate-refused-at-plating');
    const sink=appliance(v,'sink');await visit(sink);await work(h,phones,async()=>(await view(h.host)).stations.find(s=>s.tile===sink)?.contents?.kind==='plate');await cross(h,phones);
    await check('Washed container is the same plate, clean and reusable',async()=> {const clean=held(await view(h.host));assert.equal(clean?.kind,'plate');assert.equal(clean.id,dirty?.id);});await visit(plate);await visit(crate(v,'chicken'));const chop=appliance(v,'chop');await visit(chop);await work(h,phones,async()=>(await view(h.host)).stations.find(s=>s.tile===chop)?.contents?.kind==='chopped');await cross(h,phones);await visit(plate);await check('Washed plate now accepts prepared food',async()=>{assert.equal((await view(h.host)).stations.find(s=>s.tile===plate)?.contents?.kind,'dish');});await evidence(h,'washed-plate-reused');
  },240000);
  for(const chopped of [false,true])await scenario(`9 TR-009 ${chopped?'chopped':'raw'} throw travels on an arc and is caught`,async()=>{
      await boot();const v=await view(h.host);await visit(crate(v,'chicken'));
      if(chopped){const at=appliance(v,'chop');await visit(at);await work(h,phones,async()=>(await view(h.host)).stations.find(s=>s.tile===at)?.contents?.kind==='chopped');await cross(h,phones);}
      const current=await view(h.host),w=current.level.width;
      // Longest uninterrupted floor row: stand 3 tiles apart, facing east.
      let left=-1;for(let t=0;t<current.level.tiles.length;t++)if([0,1,2,3].every(dx=>Math.floor((t+dx)/w)===Math.floor(t/w)&&current.level.tiles[t+dx]?.kind==='floor')){left=t;break;}assert.ok(left>=0);
      for(const [seat,t] of /** @type {const} */ ([[1,left],[2,left+3]])){const p=phones[seat-1];assert.ok(p);const route=floorRoute(current.level,cook(await view(h.host),seat),t);await acknowledgedWalk(h,p,async()=>cook(await view(h.host),seat),route.map(at=>({x:at%w+0.5,y:Math.floor(at/w)+0.5})));}
      const p=phones[0];assert.ok(p);await stick(p,0.2,0,async()=>{await h.until(async()=>cook(await view(h.host)).facing===0,{label:'Thrower faces teammate east',timeoutMs:3000});});const id=held(await view(h.host))?.id;
      /** @type {FlightFrame[]} */const frames=[];
      const beforeAck=(await observe(h.host)).acks[`${cook(await view(h.host)).id}:triangle`]??0;
      /** @type {number[]} */const stripTicks=[];
      let pressTick=-1;
      await h.host.evaluate(id=>{
        const root=document.querySelector('[data-tr-texture-bytes]');
        const target=/** @type {{__trView:View,__trObserve:()=>Observation}} */ (/** @type {unknown} */ (root));
        const samples=/** @type {FlightFrame[]} */ ([]);
        let request=0;
        function sample(){const snapshot=target.__trView;const item=snapshot.items.find(i=>i.id===id);
          const sprite=item?.place.kind==='flight'?target.__trObserve().sprites.find(s=>s.item===id):undefined;
          samples.push({now:performance.now(),tick:snapshot.tick,item,position:sprite?{y:sprite.y,visible:sprite.visible}:undefined});
          request=requestAnimationFrame(sample);
        }
        request=requestAnimationFrame(sample);
        Reflect.set(window,'t39FlightSamples',()=>{cancelAnimationFrame(request);return samples;});
      },id);
      try{
        await press(h,p,'triangle',async()=>((await observe(h.host)).acks[`${cook(await view(h.host)).id}:triangle`]??0)>beforeAck);
        pressTick=(await view(h.host)).tick;
        await h.until(async()=>!held(await view(h.host))&&!(await view(h.host)).items.some(i=>i.id===id&&i.place.kind==='flight'),{label:'Throw flight completed',timeoutMs:1500});
      }finally{frames.push(...await h.host.evaluate(()=>{const reader=/** @type {{t39FlightSamples:()=>FlightFrame[]}} */ (/** @type {unknown} */ (window));const result=reader.t39FlightSamples();Reflect.deleteProperty(window,'t39FlightSamples');return result;}));h.note('Throw acknowledged press tick',pressTick);await writeFile(join(h.evidence,`throw-${chopped?'chopped':'raw'}-samples.json`),JSON.stringify(frames,null,2));}
      // The sampled live renderer positions prove the arc; capture the resulting catch separately.
      await check('Throw aims approximately four tiles away',()=>{const flight=frames.map(f=>f.item).find(i=>i!==undefined&&i.id===id&&i.place.kind==='flight');assert.ok(flight?.place.kind==='flight');const distance=Math.hypot(flight.place.end.x-flight.place.start.x,flight.place.end.y-flight.place.start.y);assert.ok(distance>=3.5&&distance<=4.1,`Throw range ${String(distance)}`);});
      await check('Actual drawn flight rises above its straight-line chord',()=>{
        const flying=frames.filter(f=>f.item?.place.kind==='flight').flatMap(f=>f.position?.visible?[{tick:f.tick,y:f.position.y}]:[]);
        assert.ok(new Set(flying.map(f=>f.tick)).size>=3,'At least three live rendered flight samples');const first=flying[0],last=flying.at(-1);assert.ok(first&&last&&last.tick>first.tick);
        assert.ok(flying.some(f=>f.y<first.y+(last.y-first.y)*(f.tick-first.tick)/(last.tick-first.tick)-5),'Rendered flight must curve above a linear path');
      });
      await check('Teammate catches the same raw/chopped item',async()=>{await h.until(async()=>held(await view(h.host),2)?.id===id,{label:'Teammate catches thrown ingredient',timeoutMs:3000});assert.equal(held(await view(h.host),2)?.kind,chopped?'chopped':'raw');});await evidence(h,`caught-${chopped?'chopped':'raw'}`);
      // A separate return throw supplies visual evidence without stalling arc samples.
      const receiver=phones[1];assert.ok(receiver);
      await stick(receiver,-0.2,0,async()=>h.until(async()=>cook(await view(h.host),2).facing===4,{label:'Receiver faces thrower west',timeoutMs:3000}));
      const returnAck=(await observe(h.host)).acks[`${cook(await view(h.host),2).id}:triangle`]??0;
      await h.step('TR-009 visual strip (separate throw; arc assertions use an unscreenshotted throw)',async()=>{
      await h.frameStrip(`TR-009-${chopped?'chopped':'raw'}-visual-strip-separate-throw-arc-assertions-use-an-unscreenshotted-throw`,h.host,{frames:12,everyMs:50,checkFrame:async index=>{
        if(index===1){await press(h,receiver,'triangle',async()=>((await observe(h.host)).acks[`${cook(await view(h.host),2).id}:triangle`]??0)>returnAck);pressTick=(await view(h.host)).tick;}
        stripTicks.push((await view(h.host)).tick);
      }});
      });
      await check('Throw strip includes frames after acknowledged Triangle',()=>{assert.ok(pressTick>=0);assert.ok(stripTicks.some(tick=>tick>pressTick),'Registered strip frames advance beyond the acknowledged press tick');});
      for(const [index,tick] of stripTicks.entries())h.note(`Throw strip frame ${String(index+1)} tick`,tick);
  },300000);
  await scenario('9b TR-009 uncaught ingredient lands and can be picked up',async()=>{
    await boot(0,1);let v=await view(h.host);await visit(crate(v,'chicken'));v=await view(h.host);const w=v.level.width;
    const left=v.level.tiles.findIndex((t,at)=>t.kind==='floor'&&[1,2,3,4].every(dx=>Math.floor((at+dx)/w)===Math.floor(at/w)&&v.level.tiles[at+dx]?.kind==='floor'));assert.ok(left>=0,'Five-tile clear throw lane');const p=phones[0];assert.ok(p);
    await acknowledgedWalk(h,p,async()=>cook(await view(h.host)),floorRoute(v.level,cook(v),left).map(at=>({x:at%w+0.5,y:Math.floor(at/w)+0.5})));await stick(p,0.2,0,async()=>h.until(async()=>cook(await view(h.host)).facing===0,{label:'Face landing lane',timeoutMs:3000}));
    const id=held(await view(h.host))?.id;await press(h,p,'triangle',async()=>!held(await view(h.host)));await h.until(async()=>{const i=(await view(h.host)).items.find(i=>i.id===id);return i?.place.kind==='floor'||i?.place.kind==='counter';},{label:'Uncaught item lands',timeoutMs:3000});await evidence(h,'uncaught-item-landed');
    const landed=(await view(h.host)).items.find(i=>i.id===id);assert.ok(landed);assert.ok(landed.place.kind==='floor'||landed.place.kind==='counter');const tile=landed.place.tile;if(landed.place.kind==='floor'){const now=await view(h.host);await acknowledgedWalk(h,p,async()=>cook(await view(h.host)),floorRoute(now.level,cook(now),tile).map(at=>({x:at%w+0.5,y:Math.floor(at/w)+0.5})));}else await walk(h,phones,tile);await cross(h,phones);await check('Landed ingredient picked up intact',async()=> { assert.equal(held(await view(h.host))?.id,id); });await evidence(h,'landed-item-picked-up');
  });
  await scenario('10 TR-023 counter handoff preserves identity',async()=>{
    await boot();const v=await view(h.host);await visit(crate(v,'chicken'));const item=held(await view(h.host));assert.ok(item);
    const tile=v.level.tiles.findIndex((t,at)=>t.kind==='counter'&&[at-v.level.width,at+v.level.width,...(at%v.level.width?[at-1]:[]),...(at%v.level.width<v.level.width-1?[at+1]:[])].some(n=>v.level.tiles[n]?.kind==='floor'));assert.ok(tile>=0);await visit(tile);await evidence(h,'handoff-on-counter');
    await walk(h,phones,crate(v,'cucumber'));await walk(h,phones,tile,2);await cross(h,phones,2);
    await check('Second cook picks up the exact counter item',async()=> { assert.equal(held(await view(h.host),2)?.id,item.id); });await evidence(h,'handoff-in-second-hand');
  });
  await scenario('11 TR-004 service points, speed tip and expired order loss',async()=>{
    await boot(0,1);const {before,after}=await dish();const old=before.kitchens[0],now=after.kitchens[0];assert.ok(old&&now);
    await check('Correct service gives base points plus positive speed tip',()=>{assert.equal(now.completed,old.completed+1);assert.ok(now.tips>old.tips);assert.equal(now.score-old.score,100+now.tips-old.tips);});await evidence(h,'service-base-plus-tip');
    const score=now.score,expired=now.expired;
    await h.until(async()=>((await view(h.host)).kitchens[0]?.expired ?? 0)>expired,{label:'Untouched order expires',timeoutMs:80000});
    await check('Expired chicken-rice order loses a quarter of base points',async()=> { assert.equal((await view(h.host)).kitchens[0]?.score,Math.max(0,score-25*(((await view(h.host)).kitchens[0]?.expired ?? expired)-expired))); });await evidence(h,'expired-order-loss');
  },300000);
  await scenario('11b TR-004 wrong dish is refused without consuming it',async()=>{await boot(0,1);const v=await view(h.host),plate=appliance(v,'plating'),chop=appliance(v,'chop');await visit(appliance(v,'dish-rack'));await visit(plate);await visit(crate(v,'chicken'));await visit(chop);await work(h,phones,async()=>(await view(h.host)).stations.find(s=>s.tile===chop)?.contents?.kind==='chopped');await cross(h,phones);await visit(plate);await cross(h,phones);const id=held(await view(h.host))?.id,serving=appliance(v,'serving');await walk(h,phones,serving);await refusedPress();await check('Incomplete dish stays held with rejection reason',async()=>{const now=await view(h.host);assert.equal(held(now)?.id,id);assert.ok(now.stations.find(s=>s.tile===serving)?.rejection);});await evidence(h,'wrong-dish-refused');});
  await scenario('12 TR-042 raw/chopped/cooked/plated/burnt on station and in hand',async()=>{
    await boot(0,1);await dish(true);
    const v=await view(h.host),rice=appliance(v,'rice');await visit(crate(v,'rice'));await visit(rice);
    await h.until(async()=>(await view(h.host)).stations.find(s=>s.tile===rice)?.contents?.kind==='burnt',{label:'Food becomes burnt',timeoutMs:45000});await stateEvidence('burnt','counter','burnt-on-station',rice,'rice');await cross(h,phones);
    await check('Burnt state remains burnt when held',async()=> { assert.equal(held(await view(h.host))?.kind,'burnt'); });await stateEvidence('burnt','held','burnt-in-hand',undefined,'rice');
  },300000);
  await scenario('13 TR-022 eight cooks push through narrowest corridor for 20 seconds',async()=>{
    await boot(2,8);const v=await view(h.host),w=v.level.width;
    const floor=(/** @type {number} */ at)=>v.level.tiles[at]?.kind==='floor';
    // A one-tile throat is the minimum possible nonzero corridor width.
    const throat=v.level.tiles.findIndex((t,at)=>t.kind==='floor'&&floor(at-w)&&floor(at+w)&&!floor(at-1)&&!floor(at+1));
    assert.ok(throat>=0,'Authored level has a one-tile vertical corridor');
    const row=Math.floor(throat/w);
    const candidates=v.level.tiles.flatMap((t,at)=>t.kind==='floor'?[at]:[]).filter(at=>at!==throat).sort((a,b)=>Math.abs(a%w-throat%w)+Math.abs(Math.floor(a/w)-row)-Math.abs(b%w-throat%w)-Math.abs(Math.floor(b/w)-row));
    const north=candidates.filter(at=>Math.floor(at/w)<row).slice(0,4),south=candidates.filter(at=>Math.floor(at/w)>row).slice(0,4);
    assert.equal(north.length,4);assert.equal(south.length,4);
    for(const [i,at] of [...north,...south].entries()){const seat=i+1,p=phones[i];assert.ok(p);await acknowledgedWalk(h,p,async()=>cook(await view(h.host),seat),floorRoute(v.level,cook(await view(h.host),seat),at).map(t=>({x:t%w+0.5,y:Math.floor(t/w)+0.5})));}
    await evidence(h,'corridor-eight-cooks-ready');
    const exits=[...candidates.filter(at=>Math.floor(at/w)>row).slice(-4),...candidates.filter(at=>Math.floor(at/w)<row).slice(-4)];assert.equal(exits.length,8,'Eight distinct far-side destinations');
    /** @type {View[]} */const samples=[];
    /** @type {{p:Page,x:number,y:number}[]} */const sticks=[];
    for(const p of phones){const box=await p.locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-stick').boundingBox();assert.ok(box);sticks.push({p,x:box.x+box.width/2,y:box.y+box.height/2});}
    const driving=(async()=>{
      for(const s of sticks){await s.p.mouse.move(s.x,s.y);await s.p.mouse.down();}
      while(!samples.length||(samples.at(-1)?.tick ?? 0)-(samples[0]?.tick ?? 0)<1200){const current=await view(h.host);samples.push(current);await Promise.all(sticks.map(async(s,i)=>{
        const c=cook(current,i+1),exit=exits[i];assert.ok(exit!==undefined);
        const point=corridorWaypoint(current.level,c,throat,i<4,exit);
        const dx=point.x-c.x,dy=point.y-c.y,len=Math.max(0.1,Math.hypot(dx,dy));await s.p.mouse.move(s.x+89*dx/len,s.y+89*dy/len);
      }));await delay(100);}
    })().then(()=>undefined,(/** @type {unknown} */ error)=>error);
    try{await h.frameStrip('eight-cooks-narrowest-corridor-20s',h.host,{frames:12,everyMs:1800});const error=await driving;if(error)throw new Error('Corridor input driver failed',{cause:error});}finally{await driving;await Promise.all(sticks.map(s=>s.p.mouse.up()));await resumeClock(h.host);}
    await check('Every cook moves, and both groups push through the one-tile throat',()=>{assert.ok((samples.at(-1)?.tick ?? 0)-(samples[0]?.tick ?? 0)>=1200,'At least 1200 simulation ticks');assert.equal(samples[0]?.cooks.length,8);for(const c of samples[0].cooks)assert.ok(samples.some(v=>{const n=v.cooks.find(n=>n.id===c.id);return n&&Math.hypot(n.x-c.x,n.y-c.y)>0.2;}),`Cook ${c.id} stuck throughout trial`);const crossed=new Set();for(let n=1;n<samples.length;n++){const previous=samples[n-1],sample=samples[n];assert.ok(previous&&sample);for(let seat=1;seat<=8;seat++){const a=cook(previous,seat),b=cook(sample,seat),line=row+0.5;const crosses=seat<=4?a.y<=line&&b.y>line:a.y>=line&&b.y<line;if(crosses){const x=a.x+(b.x-a.x)*(line-a.y)/(b.y-a.y);if(x>=throat%w&&x<=throat%w+1)crossed.add(a.id);}}}assert.ok([...crossed].filter(id=>samples.some(sample=>{const c=sample.cooks.find(c=>c.id===id);const seat=sample.players.find(p=>p.id===id)?.seat;return c&&seat&&(seat<=4?c.y>row+1:c.y<row);})).length>=6,'At least six cooks cross at throat column and reach far side');
      const tolerance=ALLOWED_OVERLAP+0.005;for(const sample of samples)for(let i=0;i<sample.cooks.length;i++)for(let j=i+1;j<sample.cooks.length;j++){const a=sample.cooks[i],b=sample.cooks[j];assert.ok(a&&b);assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=2*COOK_RADIUS-tolerance,'Cooks cannot walk through each other');}});await writeFile(join(h.evidence,'corridor-samples.json'),JSON.stringify(samples));await evidence(h,'corridor-final');
  },300000);
  for(const count of [1,2,8])await scenario(`4 D-480 labelled station with ${String(count)} cooks`,async()=>{
    await resizeViewport(h.host,{width:1920,height:1080});
    const demo=`/@fs${new URL('../../games/tabao-rush/dev/index.html',import.meta.url).pathname}`;
    await h.host.goto(`${h.origin}${demo}?players=${String(count)}`);
    await h.host.waitForFunction(()=>document.documentElement.dataset.trReady==='1');
    const chosen=await h.host.evaluate(async path=>{
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite exports the checked reference API.
      const {chooseLabelledStation}=/** @type {typeof import('../../tools/uat/labelled-station')} */ (/** @type {unknown} */ (await import(path)));
      const root=document.querySelector('[data-tr-texture-bytes]');
      const v=/** @type {{__trTargetHighlightView:HighlightView}} */ (/** @type {unknown} */ (root));
      return chooseLabelledStation(v.__trTargetHighlightView.level);
    },`/@fs${new URL('../../tools/uat/labelled-station.ts',import.meta.url).pathname}`);
    h.note(`labelled-station-${String(count)}-cooks: chosen name ${chosen.name}`,1);
    for(const [key,value] of Object.entries(chosen))if(typeof value==='number')h.note(`labelled-station-${String(count)}-cooks: chosen ${key}`,value);
    await writeFile(join(h.evidence,`labelled-station-${String(count)}-cooks-choice.json`),JSON.stringify(chosen,null,2));
    await h.host.evaluate(tile=>{(/** @type {{__trState(name:string,at:number):void}} */ (/** @type {unknown} */ (window))).__trState('target-labelled',tile+1);},chosen.tile);
    await h.until(async()=>{const rings=(await observe(h.host)).rings.filter(r=>r.visible);return rings.length>0&&rings.every(r=>r.alpha===1);},{label:'Target frame entrance settled',timeoutMs:2000});
    const v=await highlightView(h.host),tile=cook(v).targetTile;assert.ok(tile!==null);
    assert.equal(tile,chosen.tile);
    assert.equal(v.cooks.filter(c=>c.targetTile===tile).length,count);
    await ringEvidence(v,tile,1,`labelled-station-${String(count)}-cooks`,true,chosen.inkSize);
    await evidence(h,`labelled-station-${String(count)}-cooks`);
    await h.host.evaluate(()=>{(/** @type {{__trState(name:string):void}} */ (/** @type {unknown} */ (window))).__trState('target-labelled');});
    const riceTile=cook(await highlightView(h.host)).targetTile;assert.ok(riceTile!==null);assert.notEqual(riceTile,chosen.tile,'Rice target view is fresh, not the chosen station');
    await h.until(async()=>{const rings=(await observe(h.host)).rings.filter(r=>r.visible&&r.tile===riceTile);return rings.length>0&&rings.every(r=>r.alpha===1);},{label:'Rice frame settled',timeoutMs:2000});
    const riceCapture=await h.host.screenshot({type:'png'});
    await writeFile(join(h.evidence,`rice-${String(count)}-cooks.png`),riceCapture);
    const rice=await h.host.evaluate(async({path,data,colours,onColour})=>{
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Checked Vite reference API.
      const {labelledStationReference}=/** @type {typeof import('../../tools/uat/labelled-station')} */ (/** @type {unknown} */ (await import(path)));
      const root=/** @type {{__trTargetHighlightView:HighlightView}} */ (/** @type {unknown} */ (document.querySelector('[data-tr-texture-bytes]')));
      const v=root.__trTargetHighlightView,tile=v.cooks[0]?.targetTile;if(tile===null||tile===undefined)throw Error('No Rice target');
      const ref=labelledStationReference(v.level,tile);if(ref.name!=='Rice')throw Error('Rice control fixture changed');
      const image=new Image();image.src=`data:image/png;base64,${data}`;await image.decode();
      const c=document.createElement('canvas');c.width=1920;c.height=1080;const ctx=c.getContext('2d');if(!ctx)throw Error('No Rice reader');ctx.drawImage(image,0,0);
      const pixels=ctx.getImageData(0,0,1920,1080).data;
      return {name:ref.name,bandInk:ref.ink.length,wordInk:ref.wordInk.length,registeredPixels:ref.wordInk.filter(at=>[1,3,5].every((offset,i)=>Math.abs((pixels[at*4+i]??-255)-parseInt(onColour.slice(offset,offset+2),16))<=25)).length,seatPixels:ref.wordInk.filter(at=>colours.some(colour=>[1,3,5].every((offset,i)=>Math.abs((pixels[at*4+i]??-255)-parseInt(colour.slice(offset,offset+2),16))<=25))).length};
    },{path:`/@fs${new URL('../../tools/uat/labelled-station.ts',import.meta.url).pathname}`,data:riceCapture.toString('base64'),colours:PLAYER_COLOURS.map(c=>c.colour),onColour:ON_COLOUR});
    await check('Rice word has no seat colour, including its frame band',()=>{assert.ok(rice.wordInk>0);assert.ok(rice.registeredPixels/rice.wordInk>=.95,JSON.stringify(rice));assert.equal(rice.seatPixels,0);});
    await writeFile(join(h.evidence,`rice-${String(count)}-cooks.json`),JSON.stringify(rice,null,2));

  });
  await scenario('4 D-480 unlabelled counter with 1 cook',async()=>{
    await resizeViewport(h.host,{width:1920,height:1080});
    const demo=`/@fs${new URL('../../games/tabao-rush/dev/index.html',import.meta.url).pathname}`;
    await h.host.goto(`${h.origin}${demo}?players=1&targets=1`);await h.host.waitForFunction(()=>document.documentElement.dataset.trReady==='1');
    await h.host.evaluate(()=>{(/** @type {{__trState(name:string):void}} */ (/** @type {unknown} */ (window))).__trState('target-unlabelled');});
    await h.until(async()=>{const rings=(await observe(h.host)).rings.filter(r=>r.visible);return rings.length>0&&rings.every(r=>r.alpha===1);},{label:'Target frame entrance settled',timeoutMs:2000});const v=await highlightView(h.host),tile=cook(v).targetTile;assert.ok(tile!==null);
    assert.equal(targetPlaque(v.level,tile,!!v.versus),undefined);assert.equal(v.cooks.find(c=>c.id===cook(v).id)?.targetHighlight.plaque,false);
    const r=await observe(h.host);assert.ok(r.rings.some(p=>p.tile===tile&&p.visible&&!p.text.visible));
    await ringEvidence(v,tile,1,'unlabelled-counter-1-cook');
    await resizeViewport(h.host,{width:1920,height:1080});
    await evidence(h,'unlabelled-counter-1-cook');
  });
  await writeFile(join(h.evidence,'coverage-faults.json'),JSON.stringify({faults:faults.map(e=>e.message),independent:h.independentFailures},null,2));
  if(faults.length)throw new AggregateError(faults,'T-19 Wok Kaki independent app faults');
}
/** @param {View} v @param {string} kind */
function appliance(v,kind) {const tile=v.level.tiles.findIndex(t=>t.kind==='station'&&!t.ingredient&&t.stationType===kind);assert.ok(tile>=0,`Appliance ${kind}`);return tile;}
