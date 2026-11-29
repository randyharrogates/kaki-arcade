import assert from 'node:assert/strict';
import { walkPoints } from '../../tools/uat/walk.js';
import { startMovingJob } from './LL-07-manifest-clearance.mjs';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function stockHoist(h) {
  assert.equal(h.maxPhones,2);
  await h.createRoom();
  const [phone, stocker]=await startMovingJob(h,false,false,2,2);
  assert.ok(phone && stocker);
  const game=h.host.locator('.ll-game').last();
  const read=()=>game.evaluate(el=>{
    const crew=(/** @type {HTMLElement & {__liftView:import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */ (el)).__liftView.arenas[0];
    if(!crew) throw Error('Missing shophouse crew');
    return crew;
  });
  /** @param {string} [name] */
  const mover=async(name='Mei')=>{
    const first=(await read()).movers.find(person=>person.name===name);
    assert.ok(first);
    return first;
  };
  const cargo=(await read()).items.find(load=>load.signature);
  assert.ok(cargo && cargo.z>2);
  await walkPoints(phone,mover,[{x:4.45,y:6.25},{x:4.45,y:2.85}],.15);
  const upstairs=[{x:3.9,y:6.1},{x:3.9,y:4.55},{x:6.42,y:4.55},{x:6.42,y:1.15},
    {x:7.1,y:1.15},{x:7.1,y:-.55},{x:4.52,y:-.55},{x:4.52,y:-1.48},{x:-1.93,y:-1.48},{x:-1.93,y:-4.48}];
  for(const point of upstairs) await walkPoints(stocker,()=>mover('Ben'),[point],.12);
  assert.ok(((await mover('Ben')).z??0)>2);
  await stocker.getByRole('button',{name:'Use / turn',exact:true}).click();
  const freight=async()=>{
    const item=(await read()).items[cargo.id];
    assert.ok(item);
    return item;
  };
  await h.until(async()=>(await freight()).z===0,{label:'Stock arrives at the receiver',timeoutMs:10000});
  await h.shot('kopi-tins-at-loading-floor');
  await phone.getByRole('button',{name:'Grip / drop',exact:true}).click();
  await h.until(async()=>(await mover()).holding===cargo.id,{label:'Grip the received kopi tins',timeoutMs:5000});
  await h.shot('receiver-takes-the-stock');
}
