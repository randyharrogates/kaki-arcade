import assert from 'node:assert/strict';
import {walkPoints} from '../../tools/uat/walk.js';
import {startMovingJob} from './LL-07-manifest-clearance.mjs';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function balconyReceiver(h) {
  assert.equal(h.maxPhones,2);
  await h.createRoom();
  const [sender,receiver]=await startMovingJob(h,false,false,10,2);
  assert.ok(sender && receiver);
  const game=h.host.locator('.ll-game').last();
  const crew=()=>game.evaluate(el=>{
    const arena=(/** @type {HTMLElement & {__liftView:import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */ (el)).__liftView.arenas[0];
    if(!arena) throw Error('Missing family flat');
    return arena;
  });
  /** @param {string} name */
  const who=async(name)=>{
    const player=(await crew()).movers.find(m=>m.name===name);
    assert.ok(player);
    return player;
  };
  const approach=[{x:1.15,y:6.15},{x:.55,y:6.15},{x:.55,y:8.85},{x:-3.65,y:8.85},
    {x:-3.65,y:9.75},{x:-6.35,y:9.75},{x:-6.35,y:11.85}];
  const lower=[{x:-16.65,y:11.85},{x:-16.65,y:8.75},{x:-20.48,y:8.75},{x:-20.48,y:8.20},{x:-20.8,y:7.55}];
  for(const point of [...approach,...lower]) await walkPoints(receiver,()=>who('Ben'),[point],.1);
  assert.ok(((await who('Ben')).z??0)<.1);
  for(const point of [...approach,{x:-20.45,y:11.85}]) await walkPoints(sender,()=>who('Mei'),[point],.1);
  const chest=(await crew()).items.find(i=>i.signature);
  assert.ok(chest);
  const grip={name:'Grip / drop',exact:true};
  await sender.getByRole('button',grip).click();
  await h.until(async()=>(await who('Mei')).holding===chest.id,{label:'Take family crockery upstairs',timeoutMs:5000});
  await walkPoints(sender,()=>who('Mei'),[{x:-20.8,y:11.22}],.12);
  await h.shot('ready-at-balcony-and-receiving-mat');
  const button=await receiver.getByRole('button',grip).boundingBox();
  assert.ok(button);
  await receiver.mouse.move(button.x+button.width/2,button.y+button.height/2);
  await receiver.mouse.down();
  try {
    await sender.getByRole('button',{name:'Throw / lift',exact:true}).click();
    await h.until(async()=>(await who('Ben')).holding===chest.id,{label:'Catch the upstairs chest on the mat',timeoutMs:5000});
  } finally {await receiver.mouse.up();}
  assert.ok(((await who('Mei')).z??0)>2 && ((await who('Ben')).z??0)<.1);
  await h.shot('lower-mover-holds-the-family-chest');
}
