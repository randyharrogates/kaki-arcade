import assert from 'node:assert/strict';
import { walkPoints } from '../../tools/uat/walk.js';
import { startMovingJob } from './LL-07-manifest-clearance.mjs';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function flatShortcut(h) {
  await h.createRoom();
  const [phone] = await startMovingJob(h,false,false,1,2);
  assert.ok(phone);
  const game=h.host.locator('.ll-game').last();
  const mover=async()=>{
    const first=await game.evaluate(el => (/** @type {HTMLElement & {__liftView:import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */ (el)).__liftView.arenas[0]?.movers[0]);
    assert.ok(first);
    return first;
  };
  await walkPoints(phone,mover,[{x:2.3,y:6.1},{x:3.25,y:6.1}],.12);
  await phone.getByRole('button',{name:'Grip / drop',exact:true}).click();
  await h.until(async()=>(await mover()).holding===0,{timeoutMs:6000,label:'Pick up the living room carton'});
  await walkPoints(phone,mover,[{x:8.8,y:6.1},{x:8.8,y:2.65}],.12);
  await h.shot('approach-laundry-grille');
  await walkPoints(phone,mover,[{x:11.05,y:2.65}],.15);
  const passed=await mover();
  assert.ok(passed.x>10.8 && passed.holding===0,'Both mover and held carton cleared the shortcut');
  await h.shot('past-laundry-grille');
}
