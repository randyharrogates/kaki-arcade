import { waitForRoundEnd } from '../../tools/uat/round-end';
import { coopResults, postconditions } from '../../tools/uat/postconditions';
import { enterLevelPlay, readyPhones } from '../../tools/uat/cook-picker';
import { tvAction } from '../../tools/uat/tv-select';
// D-355: public selections use the leader phone remote on the TV.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { faceStation, floorRoute, stationWorkDone, walkPoints } from '../../tools/uat/walk';
/** @typedef {import('playwright').Page} Page */
/** @typedef {import('../../tools/uat/harness.ts').Harness} Harness */
/** @param {Page} host */
export async function view(host) {
  return /** @type {import('../../games/tabao-rush/host/model.ts').View} */ (await host.evaluate(() => /** @type {unknown} */ (Reflect.get(document.querySelector('.full-kitchen') ?? {}, 'currentView') ?? Reflect.get(document.querySelector('[data-tr-texture-bytes]') ?? {}, '__trView'))));
}
/** @param {Harness} h @param {number} count @param {Page[]} existing */
export async function joinPhones(h,count,existing=[]) {
  /** @type {Page[]} */ const phones=[];
  for(let i=0;i<count;i++) {
    const phone=existing[i] ?? await h.newPhone();phones.push(phone);
    if(existing[i])await phone.evaluate(()=>{localStorage.clear();sessionStorage.clear();});await phone.setViewportSize({width:844,height:390});
    const name=`Cook ${String(i+1)}`;await h.openJoin(phone,name);await phone.getByRole('button',{name:'Join',exact:true}).click();await h.waitSeated(phone,name,30000);
  }
  return phones;
}
/** Choose through real leader input, acknowledging each move and the kitchen mount.
 * @param {Harness} h @param {Page} leader @param {number | string} selection */
export async function chooseLevel(h,leader,selection=0) {
  const { LEVELS, ARENAS } = await import('../../games/tabao-rush/src/levels/catalogue');
  const cards=h.host.locator('.tr-level-select:not([hidden]) .tr-level-card');
  await cards.first().waitFor();
  const catalogue = await cards.count() === ARENAS.length ? ARENAS : LEVELS;
  const index = typeof selection === 'number' ? selection : catalogue.findIndex(level => level.id === selection);
  assert.ok(index >= 0, `Missing intended level ${String(selection)}`);
  const count = catalogue.length;
  for(let move=0;move<count;move++) {
    const current=await cards.evaluateAll(nodes=>nodes.findIndex(node=>node.getAttribute('aria-current')==='true'));
    if(current===index)break;
    const direction=(index-current+count)%count>count/2?-1:1;
    const next=(current+direction+count)%count;
    const box=await leader.locator('[data-part="move-level"] .ka-stick').boundingBox();assert.ok(box);
    for(let attempt=0;attempt<5;attempt++) {
      await leader.mouse.move(box.x+box.width/2,box.y+box.height/2);await leader.mouse.down();
      try {
        await leader.mouse.move(box.x+box.width/2+direction*89,box.y+box.height/2);
        await cards.nth(next).locator('xpath=self::*[@aria-current="true"]').waitFor({timeout:2000}).catch(()=>undefined);
      } finally {await leader.mouse.up();}
      if(await cards.nth(next).getAttribute('aria-current')==='true')break;
    }
    await leader.locator('[data-part="choose-title"]').filter({hasText:`${String(next+1)}.`}).waitFor();
  }
  assert.equal(await cards.nth(index).getAttribute('aria-current'),'true');
  const kitchen=h.host.getByRole('region',{name:'Cook picker'});
  const development=await h.host.evaluate(()=>Reflect.has(document.querySelector('[data-tr-texture-bytes]') ?? {},'__trView'));
  const build=development?'development':'production';
  if(development)await leader.evaluate(()=>{
    if(Reflect.has(window,'x14ChooseWire'))return;
    /** @type {string[]} */ const wire=[];
    Reflect.set(window,'x14ChooseWire',wire);
    const channels=new WeakSet();
    // eslint-disable-next-line @typescript-eslint/unbound-method -- forwarded with the original channel as this.
    const send=/** @type {(this: RTCDataChannel, data: string | Blob | ArrayBuffer | ArrayBufferView<ArrayBuffer>) => void} */ (/** @type {unknown} */ (RTCDataChannel.prototype.send));
    /** @param {string | Blob | ArrayBuffer | ArrayBufferView<ArrayBuffer>} data */
    RTCDataChannel.prototype.send=function(data) {
      if(!channels.has(this)) {
        channels.add(this);
        this.addEventListener('message',event=>{wire.push(`received: ${String(event.data)}`);if(wire.length>200)wire.shift();});
      }
      wire.push(`sent: ${typeof data==='string'?data:'[binary payload]'}`);
      if(wire.length>200)wire.shift();
      send.call(this,data);
    };
  });
  for(let attempt=0;attempt<2;attempt++) {
    await leader.getByRole('button',{name:'Choose',exact:true}).click();
    try { await kitchen.waitFor({timeout:60000}); break; }
    catch(error) {
      const sameCard=await cards.nth(index).isVisible() && await cards.nth(index).getAttribute('aria-current')==='true';
      if(attempt===1 || !sameCard) {
        await h.shot('choose-level-picker-entry-failure');
        const diagnostics=development?{view:await view(h.host),wire:await leader.evaluate(()=>/** @type {unknown} */ (Reflect.get(window,'x14ChooseWire')))}:undefined;
        throw new Error(`Picker missing after Choose; build=${build}; diagnostics=${JSON.stringify(diagnostics)}`,{cause:error});
      }
    }
  }
  await kitchen.waitFor();
  // Observe the same public readiness signals in both builds; never rely on a dev hook.
  await leader.locator('.ka-controller-heading').filter({hasText:/○ to take|Ready/}).waitFor();
  const statuses=await kitchen.locator('.tr-cook-card .tr-cook-taken').allTextContents();
  const heading=await leader.locator('.ka-controller-heading').innerText();
  const entry=development?await view(h.host):undefined;
  const wire=development?await leader.evaluate(()=>/** @type {unknown} */ (Reflect.get(window,'x14ChooseWire'))):undefined;
  const message=`app fault: leader Ready on picker entry after single Choose; build=${build}; TV statuses=${JSON.stringify(statuses)}; phone heading=${JSON.stringify(heading)}; view=${JSON.stringify(entry)}; sent receipts/revisions=${JSON.stringify(wire)}`;
  const tvNotReady=statuses.length===8 && !statuses.some(status=>status.trim()==='✓ Taken · Seat 1');
  const phoneNotReady=heading.includes('○ to take') && !heading.includes('Ready');
  if(!tvNotReady || !phoneNotReady || (development && entry?.picks?.[0]?.ready!==false))await h.shot('choose-level-ready-on-entry-app-fault');
  assert.ok(tvNotReady,message);
  assert.ok(phoneNotReady,message);
  if(development)assert.equal(entry?.picks?.[0]?.ready,false,message);
  // Visible kitchen controls imply its assets and mount are ready, in production too.
  await h.host.locator('[data-tr-texture-bytes]').filter({has:h.host.locator('.tr-cook-picker:not([hidden])')}).waitFor();
}
/** @param {Harness} h @param {Page[]} phones @param {number} index */
export async function start(h,phones,index=0) {
  const leader=phones[0];assert.ok(leader);
  await leader.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click();
  await h.host.locator('[data-game="tabao-rush"][data-focused="true"]').waitFor();
  await tvAction(h, leader, 'Select');await tvAction(h, leader, 'Start');
  await chooseLevel(h,leader,index);
  await readyPhones(phones,h.host);
  await enterLevelPlay(phones,h.host);
  await leader.locator('[data-part="cross"] button').waitFor();
}
/** @param {Page} phone @param {number} x @param {number} y @param {number | (() => Promise<unknown>)} msOrAcknowledgement */
export async function stick(phone,x,y,msOrAcknowledgement) {
  const box=await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-stick').boundingBox();assert.ok(box);
  const cx=box.x+box.width/2,cy=box.y+box.height/2;
  await phone.mouse.move(cx,cy);await phone.mouse.down();
  try {await phone.mouse.move(cx+x*89,cy+y*89);if(typeof msOrAcknowledgement==='function')await msOrAcknowledgement();else await phone.waitForTimeout(msOrAcknowledgement);}finally{await phone.mouse.up();}
}
/** Hold real pointer input until the host acknowledges it; always release on failure.
 * @param {Harness} h @param {Page} phone @param {string} control
 * @param {() => Promise<boolean>} done @param {string} label @param {() => Promise<unknown>} seen */
export async function holdUntil(h,phone,control,done,label,seen) {
  const box=await phone.locator(`[data-part="${control}"] button`).boundingBox();assert.ok(box);
  await phone.mouse.move(box.x+box.width/2,box.y+box.height/2);await phone.mouse.down();
  try {
    await h.until(done,{label,timeoutMs:30000});
  } catch(error) {
    throw new Error(`${label}: state seen ${JSON.stringify(await seen())}`,{cause:error});
  } finally {await phone.mouse.up();}
}
/** Pick up or put down once, waiting for the held item ID to change before walking.
 * @param {Harness} h @param {Page} phone */
export async function cross(h,phone) {
  const before=await view(h.host),cook=before.cooks[0];assert.ok(cook);
  const held=(/** @type {import('../../games/tabao-rush/host/model.ts').View} */ state)=>state.items.find(item=>item.place.kind==='held'&&item.place.cook===cook.id);
  const previous=held(before)?.id;
  const tile=before.level.tiles[cook.targetTile ?? -1];
  const label=`Cook ${cook.id} cross at station tile ${String(cook.targetTile)} (${tile?.kind==='station'?tile.stationType ?? 'crate':'counter'}), held item ${String(previous)} must change`;
  await holdUntil(h,phone,'cross',async()=>held(await view(h.host))?.id!==previous,label,async()=>{
    const state=await view(h.host);
    return {cook:state.cooks.find(c=>c.id===cook.id),held:held(state) ?? null,station:state.stations.find(s=>s.tile===cook.targetTile)};
  });
}
/** Wait for the targeted station's same ingredient to finish, holding circle for chopping.
 * @param {Harness} h @param {Page} phone @param {string} kind */
export async function workUntil(h,phone,kind) {
  const before=await view(h.host),cook=before.cooks[0];assert.ok(cook);
  const station=before.stations.find(s=>s.tile===cook.targetTile);assert.ok(station?.contents,`Target ${kind} station tile ${String(cook.targetTile)} must contain an ingredient: ${JSON.stringify(station)}`);
  const itemId=station.contents.id,output=kind==='rice'?'cooked':'chopped';
  const seen=async()=>(await view(h.host)).stations.find(s=>s.tile===station.tile);
  const done=async()=>{
    const current=await seen();
    return stationWorkDone(current,itemId,output);
  };
  const label=`${kind} station tile ${String(station.tile)} item ${String(itemId)} must finish ${output}`;
  if(kind!=='rice')await holdUntil(h,phone,'circle',done,label,seen);
  else try {await h.until(done,{label,timeoutMs:30000});}
  catch(error) {throw new Error(`${label}: state seen ${JSON.stringify(await seen())}`,{cause:error});}
}
/** @param {Harness} h @param {Page} phone @param {number} tile @param {ReadonlySet<number>} [blocked] */
export async function walk(h,phone,tile,blocked) {
  const snapshot=await view(h.host),level=snapshot.level,w=level.width;
  const directions=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  const anchor=level.tiles[tile];
  const vector=directions[anchor?.kind==='station'?anchor.facing ?? 2:2];assert.ok(vector);
  const vx=vector[0] ?? 0,vy=vector[1] ?? 0;
  const goal=tile+vx+vy*w,cook=snapshot.cooks[0];assert.ok(cook);
  const route=floorRoute(level,cook,goal,blocked);
  await walkPoints(phone,async()=>{const current=(await view(h.host)).cooks[0];assert.ok(current);return current;},
    route.map(at=>({x:at%w+0.5,y:Math.floor(at/w)+0.5})));
  await faceStation(h.host,phone,async()=>{const current=(await view(h.host)).cooks[0];assert.ok(current);return current;},
    level,tile,{x:-vx,y:-vy});
}
/** Read the mounted kitchen after the paired cook has stopped walking.
 * @param {Page} host @param {number} tile @param {string} name */
async function checkTimberHint(host,tile,name) {
  const board = await host.evaluate(() => {
    /** @typedef {{tile:number,visible:boolean,width:number,height:number}} Mark */
    /** @typedef {{labels:unknown[],stationHints:(Mark & {text:string})[],stationSymbols:(Mark & {operation:string})[]}} Board */
    const root = /** @type {{__trObserve():Board}} */ (/** @type {unknown} */ (document.querySelector('[data-tr-texture-bytes]')));
    const {labels,stationHints,stationSymbols}=root.__trObserve();
    return {labels,stationHints,stationSymbols};
  });
  assert.equal(board.labels.length,0,'First shift hides permanent station names');
  assert.deepEqual(board.stationHints.filter(hint=>hint.visible && hint.width>0 && hint.height>0)
    .map(hint=>[hint.tile,hint.text]),[[tile,name]],'Only the faced ingredient has a visible name');
  for (const operation of ['chop','rice']) {
    assert.ok(board.stationSymbols.some(mark=>mark.operation===operation && mark.visible && mark.width>0 && mark.height>0),
      'Missing action icon for '+operation);
  }
}
/** @param {Harness} h @param {string} name @param {Page[]} phones */
async function still(h,name,phones) {
  for(const page of [h.host,...phones]) assert.equal(await h.settleAnimations(page), false, 'Still animations settle');
  await h.shot(`tv-${name}`);for(const [i,p] of phones.entries())await h.shot(`phone-${String(i+1)}-${name}`,p);
}
/** @param {Harness} h @param {string} name @param {Page[]} phones */
async function movingStrip(h,name,phones) {
  /** @type {Promise<void[]> | undefined} */ let moving;
  try {
    await h.frameStrip(name,h.host,{frames:8,everyMs:89,checkFrame:i=>{
      if(i===1)moving=Promise.all(phones.map(p=>stick(p,0,1,500)));
      return Promise.resolve();
    }});
  } finally {await moving;}
}
/** @typedef {ReturnType<ReturnType<typeof import('../../packages/platform/src/sound').createMusicPlayer>['state']>} MusicState */
/** @param {Harness} h @param {'first'|'replay'} round @param {string} expected */
export async function recordRoundMusic(h,round,expected) {
  const read = () => h.host.evaluate(() => {
    const hook = /** @type {Window & {__kakiMusic?:() => MusicState}} */ (window).__kakiMusic;
    const root = /** @type {(Element & {__trView?:import('../../games/tabao-rush/host/model').View}) | null} */ (document.querySelector('[data-tr-texture-bytes]'));
    const view = root?.__trView;
    return {phase:view?.phase ?? null, level:view?.level.id ?? null, tick:view?.tick ?? null, music:hook?.() ?? null};
  });
  /** @type {Awaited<ReturnType<typeof read>> | null} */
  let observed = null;
  try {
    await h.until(async () => {
      observed = await read();
      const music = observed.music;
      return observed.phase === 'play' && observed.level === 'kopitiam-first-shift' &&
        music?.unlocked === true && !music.paused && music.requested === expected && music.track === expected;
    }, {label:'Wok the Fudge '+round+' plays '+expected,timeoutMs:10000});
  } finally {
    await writeFile(join(h.evidence,'music-'+round+'.json'),JSON.stringify({round,room:h.code,expected,observed},null,2)+'\n');
  }
}
/** @param {Harness} h */
async function finish(h) {
  // Keep the paired phones and host on real time: fast-forwarding only the host
  // would also advance its disconnect deadlines ahead of the phones' heartbeats.
  await waitForRoundEnd(h.host, h.phones, () => view(h.host), 225000);
}
/** @param {Harness} h */
export default async function oneLevel(h) {
  /** @type {Error[]} */ const appFaults = [];
  const check = postconditions(h, appFaults);
  assert.equal(h.maxPhones,8,'Use --phones 8');await h.host.setViewportSize({width:1920,height:1080});await h.createRoom();
  const solo=await joinPhones(h,1),phone=solo[0];assert.ok(phone);
  await h.step('Solo level 1, tutorial skipped',async()=>{await start(h,solo);await check('T-17-one-level post-condition 195', async () => { assert.equal((await view(h.host)).level.id,'kopitiam-first-shift'); });await still(h,'solo-start',solo);});
  await h.step('Cook and serve chicken rice using the paired phone',async()=>{
    const level=(await view(h.host)).level;
    const station=(/** @type {string} */ kind)=>level.tiles.findIndex(t=>t.kind==='station'&&t.stationType===kind&&!t.ingredient);
    await walk(h,phone,station('dish-rack'));await cross(h,phone);await walk(h,phone,station('plating'));await cross(h,phone);await still(h,'plate-ready',solo);
    for(const ingredient of ['rice','chicken','cucumber']) {
      const tile=level.tiles.findIndex(t=>t.kind==='station'&&t.ingredient===ingredient);
      await walk(h,phone,tile);
      const name=ingredient.charAt(0).toUpperCase()+ingredient.slice(1);
      await check(`Timber hint at the ${name} crate`,()=>checkTimberHint(h.host,tile,name));
      if(ingredient==='rice') {
        await h.shot('tv-timber-rice-hint-1080');
        await h.host.setViewportSize({width:1280,height:720});
        try {
          await check('Timber Rice hint at 720p',()=>checkTimberHint(h.host,tile,name));
          await h.shot('tv-timber-rice-hint-720');
        } finally {await h.host.setViewportSize({width:1920,height:1080});}
      }
      await cross(h,phone);
      const kind=ingredient==='rice'?'rice':'chop';await walk(h,phone,station(kind));await cross(h,phone);
      await workUntil(h,phone,kind);
      await cross(h,phone);await walk(h,phone,station('plating'));await cross(h,phone);await still(h,`${ingredient}-added`,solo);
    }
    await cross(h,phone);await walk(h,phone,station('serving'));
    await h.frameStrip('dish-served',h.host,{frames:8,everyMs:89,checkFrame:async i=>{if(i===1)await cross(h,phone);}});
    await check('T-17-one-level post-condition 213', async () => { assert.ok(((await view(h.host)).kitchens[0]?.score ?? 0)>=100); });await still(h,'served',solo);
  },180000);
  await h.step('Solo results',async()=>{await finish(h);await h.host.getByText('Play again',{exact:true}).waitFor(); // D-355: the choice is on the TV; the phone is the remote
    await check('T-17-one-level post-condition 211', async () => { assert.equal(await phone.getByRole('button',{name:'Play again',exact:true}).count(),0,'No Play again button on the phone (D-355)'); });await coopResults(h.host, 1, check);await check('D-436 solo Results status', async () => { assert.deepEqual(await phone.locator('.phone-menu-status').allTextContents(), ['○ Play again · ✕ Game picker']); });await still(h,'solo-results',solo);},240000);
  await h.step('New room: three cooks, fourth phone joins mid-round, eight phones connected',async()=>{
    const oldCode=h.code;
    await h.host.goto(h.origin);await h.host.evaluate(()=>{sessionStorage.clear();});await h.createRoom();
    await check('T-17-one-level post-condition 215', () => { assert.notEqual(h.code,oldCode,'The TV opened a new room'); });
    // A fresh host page needs its own trusted gesture to unlock Web Audio.
    await h.host.keyboard.press('KeyA');
    const phones=await joinPhones(h,3,solo);await start(h,phones);
    await check('TR-063 Wok the Fudge starts on track B',()=>recordRoundMusic(h,'first','music-b-arcade'));
    await still(h,'three-cooks',phones);
    for(let i=3;i<8;i++) {
      const p=await h.newPhone();await p.setViewportSize({width:844,height:390});const name=`Cook ${String(i+1)}`;await h.openJoin(p,name);await p.getByRole('button',{name:'Join',exact:true}).click();phones.push(p);
      // A mid-round joiner is seated straight onto the watch screen (TR-056); there is no "You're in" heading.
      await p.getByText('Watch until the next round',{exact:true}).waitFor({timeout:30000});await p.getByText(name,{exact:true}).first().waitFor();
      if(i===3)await still(h,'fourth-watching',[p]);
    }
    const threeBefore=(await view(h.host)).cooks;
    await movingStrip(h,'cooks-moving',phones.slice(0,3));
    const threeAfter=(await view(h.host)).cooks;await check('T-17-one-level post-condition 230', () => { assert.ok(threeAfter.length>=3&&threeAfter.every(c=>{const old=threeBefore.find(b=>b.id===c.id);return old&&Math.hypot(c.x-old.x,c.y-old.y)>0.1;}),'a cook did not move in the three-cook strip'); });
    await still(h,'eight-phones-five-watching',phones);
    await finish(h);const leader=phones[0];assert.ok(leader);await tvAction(h, leader, 'Play again');await chooseLevel(h,leader);await readyPhones(phones,h.host);
    await phones[3]?.locator('[data-part="cross"] button').waitFor();await check('T-17-one-level post-condition 228', async () => { assert.equal((await view(h.host)).cooks.length,8); });
    await check('TR-063 Play again rotates Wok the Fudge to track C',()=>recordRoundMusic(h,'replay','music-c-gamelan'));
    const before=(await view(h.host)).cooks;
    await movingStrip(h,'eight-cooks-moving',phones);
    const after=(await view(h.host)).cooks;await check('T-17-one-level post-condition 236', () => { assert.ok(after.every(c=>{const old=before.find(b=>b.id===c.id);return old&&Math.hypot(c.x-old.x,c.y-old.y)>0.1;})); });
    await still(h,'play-again-eight-cooks',phones);
  },360000);
  if (appFaults.length) throw new AggregateError(appFaults, 'T-17-one-level: App faults found; independent post-conditions completed');
}
