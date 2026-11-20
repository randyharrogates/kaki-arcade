import assert from 'node:assert/strict';
/** @typedef {import('playwright').Page} Page */
/** @typedef {import('../../tools/uat/harness.ts').Harness} Harness */
/** @param {Page} host */
export async function view(host) {
  return /** @type {import('../../games/tabao-rush/host/model.ts').View} */ (await host.evaluate(() => /** @type {unknown} */ (Reflect.get(document.querySelector('[data-tr-texture-bytes]') ?? {}, '__trView'))));
}
/** @param {Harness} h @param {number} count @param {Page[]} existing */
export async function joinPhones(h,count,existing=[]) {
  /** @type {Page[]} */ const phones=[];
  for(let i=0;i<count;i++) {
    const phone=existing[i] ?? await h.newPhone();phones.push(phone);
    if(existing[i])await phone.evaluate(()=>{localStorage.clear();sessionStorage.clear();});await phone.setViewportSize({width:844,height:390});
    const name=`Cook ${String(i+1)}`;await h.openJoin(phone,name);await phone.getByRole('button',{name:'Join',exact:true}).click();await h.waitSeated(phone,name);
  }
  return phones;
}
/** @param {Page[]} phones */
export async function readyPhones(phones) {
  for(const phone of phones) {
    const ready=phone.locator('.ka-layout-engine:not(.ka-layout-ghost)').getByRole('button',{name:/^Ready(?: ✓)?$/});
    await ready.waitFor({timeout:30000});
    for(let attempt=0;attempt<5;attempt++) {
      if(await ready.getAttribute('aria-pressed').catch(()=>null)==='true')break;
      await ready.click();
      await ready.locator('xpath=self::*[@aria-pressed="true"]').waitFor({timeout:2000}).catch(()=>undefined);
      if(await ready.count()===0)break; // The final acknowledgement can immediately replace the layout.
    }
    assert.ok(await ready.count()===0||await ready.getAttribute('aria-pressed')==='true','Own Ready acknowledgement');
  }
}
/** @param {Harness} h @param {Page[]} phones */
export async function start(h,phones) {
  const leader=phones[0];assert.ok(leader);
  await leader.getByRole('button',{name:'Pick a game',exact:true}).click();
  await h.host.locator('[data-game="tabao-rush"][data-focused="true"]').waitFor();
  await leader.getByRole('button',{name:'Select',exact:true}).click();await leader.getByRole('button',{name:'Start',exact:true}).click();
  await readyPhones(phones);
  await leader.getByRole('button',{name:'Skip tutorial',exact:true}).click();
  await leader.getByRole('button',{name:'Skip tutorial',exact:true}).waitFor({state:'hidden'});
  await leader.locator('[data-part="cross"] button').waitFor();
}
/** @param {Page} phone @param {number} x @param {number} y @param {number} ms */
export async function stick(phone,x,y,ms) {
  const box=await phone.locator('.ka-stick').boundingBox();assert.ok(box);
  const cx=box.x+box.width/2,cy=box.y+box.height/2;
  await phone.mouse.move(cx,cy);await phone.mouse.down();
  try {await phone.mouse.move(cx+x*89,cy+y*89);await phone.waitForTimeout(ms);}finally{await phone.mouse.up();}
}
/** @param {Page} phone @param {string} control @param {number} ms */
async function hold(phone,control,ms=89) {
  const button=phone.locator(`[data-part="${control}"] button`),box=await button.boundingBox();assert.ok(box);
  await phone.mouse.move(box.x+box.width/2,box.y+box.height/2);await phone.mouse.down();
  try {await phone.waitForTimeout(ms);}finally{await phone.mouse.up();}
}
/** @param {Harness} h @param {Page} phone @param {number} tile */
async function walk(h,phone,tile) {
  const snapshot=await view(h.host),level=snapshot.level,w=level.width;
  const directions=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  const anchor=level.tiles[tile];
  const vector=directions[anchor?.kind==='station'?anchor.facing ?? 2:2];assert.ok(vector);
  const vx=vector[0] ?? 0,vy=vector[1] ?? 0;
  const goal=tile+vx+vy*w,cook=snapshot.cooks[0];assert.ok(cook);
  const first=Math.floor(cook.y)*w+Math.floor(cook.x),queue=[first],parents=new Map([[first,first]]);
  for(const at of queue)for(const next of [at-1,at+1,at-w,at+w])if(next>=0&&next<level.tiles.length&&Math.abs(next%w-at%w)+Math.abs(Math.floor(next/w)-Math.floor(at/w))===1&&level.tiles[next]?.kind==='floor'&&!parents.has(next)){parents.set(next,at);queue.push(next);}
  assert.ok(parents.has(goal));const route=[];for(let at=goal;at!==first;at=parents.get(at) ?? first)route.unshift(at);
  for(const at of route){
    for(let attempt=0;attempt<60;attempt++){
      const c=(await view(h.host)).cooks[0];assert.ok(c);const dx=at%w+0.5-c.x,dy=Math.floor(at/w)+0.5-c.y,d=Math.hypot(dx,dy);if(d<0.09)break;
      await stick(phone,dx/d,dy/d,Math.min(89,Math.max(21,d/3*1000)));
    }
    const arrived=(await view(h.host)).cooks[0];assert.ok(arrived);
    assert.ok(Math.hypot(at%w+0.5-arrived.x,Math.floor(at/w)+0.5-arrived.y)<0.09,`Route tile ${String(at)} not reached after 60 attempts (target ${String(tile)})`);
  }
  for(let attempt=0;attempt<30;attempt++){
    if((await view(h.host)).cooks[0]?.targetTile===tile)return;
    await stick(phone,-vx*0.2,-vy*0.2,21);
  }
  assert.equal((await view(h.host)).cooks[0]?.targetTile,tile,`Failed to face target tile ${String(tile)} after 30 short nudges`);
}
/** @param {Harness} h @param {string} name @param {Page[]} phones */
async function still(h,name,phones) {
  for(const page of [h.host,...phones])await page.evaluate(async()=>{await Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>undefined)));});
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
/** @param {Harness} h */
async function finish(h) {
  // Keep the paired phones and host on real time: fast-forwarding only the host
  // would also advance its disconnect deadlines ahead of the phones' heartbeats.
  await h.host.getByText('Play again',{exact:true}).waitFor({timeout:240000});
}
/** @param {Harness} h */
export default async function oneLevel(h) {
  assert.equal(h.maxPhones,8,'Use --phones 8');await h.host.setViewportSize({width:1920,height:1080});await h.createRoom();
  const solo=await joinPhones(h,1),phone=solo[0];assert.ok(phone);
  await h.step('Solo level 1, tutorial skipped',async()=>{await start(h,solo);assert.equal((await view(h.host)).level.id,'kopitiam-first-shift');await still(h,'solo-start',solo);});
  await h.step('Cook and serve chicken rice using the paired phone',async()=>{
    const level=(await view(h.host)).level;
    const station=(/** @type {string} */ kind)=>level.tiles.findIndex(t=>t.kind==='station'&&t.stationType===kind&&!t.ingredient);
    await walk(h,phone,station('dish-rack'));await hold(phone,'cross');await walk(h,phone,station('plating'));await hold(phone,'cross');await still(h,'plate-ready',solo);
    for(const ingredient of ['rice','chicken','cucumber']) {
      await walk(h,phone,level.tiles.findIndex(t=>t.kind==='station'&&t.ingredient===ingredient));await hold(phone,'cross');
      const kind=ingredient==='rice'?'rice':'chop';await walk(h,phone,station(kind));await hold(phone,'cross');
      if(kind==='rice')await phone.waitForTimeout(5200);else await hold(phone,'circle',3200);
      await hold(phone,'cross');await walk(h,phone,station('plating'));await hold(phone,'cross');await still(h,`${ingredient}-added`,solo);
    }
    await hold(phone,'cross');await walk(h,phone,station('serving'));
    await h.frameStrip('dish-served',h.host,{frames:8,everyMs:89,checkFrame:async i=>{if(i===1)await hold(phone,'cross');}});
    assert.ok(((await view(h.host)).kitchens[0]?.score ?? 0)>=100);await still(h,'served',solo);
  },180000);
  await h.step('Solo results',async()=>{await finish(h);await phone.getByRole('button',{name:'Play again',exact:true}).waitFor();await still(h,'solo-results',solo);},240000);
  await h.step('New room: three cooks, fourth phone joins mid-round, eight phones connected',async()=>{
    const oldCode=h.code;
    await h.host.goto(h.origin);await h.host.evaluate(()=>{sessionStorage.clear();});await h.createRoom();
    assert.notEqual(h.code,oldCode,'The TV opened a new room');
    const phones=await joinPhones(h,3,solo);await start(h,phones);await still(h,'three-cooks',phones);
    for(let i=3;i<8;i++) {
      const p=await h.newPhone();await p.setViewportSize({width:844,height:390});const name=`Cook ${String(i+1)}`;await h.openJoin(p,name);await p.getByRole('button',{name:'Join',exact:true}).click();await h.waitSeated(p,name);phones.push(p);
      await p.getByText('Watch until the next round',{exact:true}).waitFor();
      if(i===3)await still(h,'fourth-watching',[p]);
    }
    await movingStrip(h,'cooks-moving',phones.slice(0,3));
    await still(h,'eight-phones-five-watching',phones);
    await finish(h);const leader=phones[0];assert.ok(leader);await leader.getByRole('button',{name:'Play again',exact:true}).click();await readyPhones(phones);
    await phones[3]?.locator('[data-part="cross"] button').waitFor();assert.equal((await view(h.host)).cooks.length,8);
    const before=(await view(h.host)).cooks;
    await movingStrip(h,'eight-cooks-moving',phones);
    const after=(await view(h.host)).cooks;assert.ok(after.every(c=>{const old=before.find(b=>b.id===c.id);return old&&Math.hypot(c.x-old.x,c.y-old.y)>0.1;}));
    await still(h,'play-again-eight-cooks',phones);
  },360000);
}
