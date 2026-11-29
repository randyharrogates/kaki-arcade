import assert from 'node:assert/strict';
import { startMovingJob } from './LL-07-manifest-clearance.mjs';
import { walkPoints } from '../../tools/uat/walk.js';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function stormCrews(h) {
  assert.equal(h.maxPhones,4);
  await h.createRoom();
  const phones=await startMovingJob(h,true,false,7,4);
  const game=h.host.locator('.ll-game').last();
  const read=()=>game.evaluate(node=>(/** @type {HTMLElement & {__liftView:import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */(node)).__liftView);
  const initial=await read();
  const first=initial.arenas[0]?.movers[0];
  assert.equal(initial.arenas.length,4);
  assert.ok(first);
  const phone=phones[first.seat-1];
  assert.ok(phone);
  const who=async()=>{
    const mover=(await read()).arenas[0]?.movers[0];
    assert.ok(mover);
    return mover;
  };
  await walkPoints(phone,who,[{x:2.25,y:8.95},{x:6.25,y:8.95},{x:6.25,y:12.3},{x:9.1,y:12.3},{x:9.2,y:15.4},{x:10.4,y:15.65}],.15);
  // Cross into the lane after a discharge. Release the stick before the next warning.
  await h.until(async()=>{const phase=((await read()).tick+20)%360;return phase>=125 && phase<185;},
    {label:'Quiet interval on the cargo apron',timeoutMs:12000});
  await walkPoints(phone,who,[{x:11.5,y:15.65}],.15);
  await h.until(async()=>Boolean((await who()).fall),{label:'Lightning surge pushes stationary mover into inspection pit',timeoutMs:20000,stepMs:40});
  await h.shot('lightning-push',h.host,undefined,false);
  const during=await read();
  assert.ok(during.arenas.slice(1).every((arena,i)=>arena.movers.every((m,j)=>{
    const prior=initial.arenas[i+1]?.movers[j];
    return prior && !m.fall && m.x===prior.x && m.y===prior.y;
  })), 'Other crews stay on their own floors');
  await h.until(async()=>!(await who()).fall,{label:'Storm rescue restores the mover',timeoutMs:6000});
  await h.shot('crew-rescue',h.host,undefined,false);
}
