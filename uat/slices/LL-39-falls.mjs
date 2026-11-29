import assert from 'node:assert/strict';
import { startMovingJob } from './LL-07-manifest-clearance.mjs';
import { walkPoints } from '../../tools/uat/walk.js';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function depotFall(h) {
  assert.equal(h.maxPhones,1);
  await h.createRoom();
  const [phone] = await startMovingJob(h,false,false,7,2);
  assert.ok(phone);
  const game = h.host.locator('.ll-game').last();
  const who = async () => {
    const mover = await game.evaluate(node => (/** @type {HTMLElement & {__liftView:import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */ (node)).__liftView.arenas[0]?.movers[0]);
    assert.ok(mover);
    return mover;
  };
  await walkPoints(phone,who,[{x:2.25,y:8.95},{x:6.25,y:8.95},{x:6.25,y:12.3},{x:9.1,y:12.3},{x:9.2,y:17.3},{x:10.2,y:17.3}]);
  await h.shot('at-the-lip');
  const box = await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-stick').boundingBox();
  assert.ok(box);
  const x=box.x+box.width/2, y=box.y+box.height/2;
  await phone.mouse.move(x,y);
  await phone.mouse.down();
  try {
    await phone.mouse.move(x+box.width*.42,y);
    await h.until(async () => ((await who()).z??0)<-.12,{label:'Mover drops below the freight apron',timeoutMs:6000});
  } finally { await phone.mouse.up(); }
  await h.shot('in-the-pit',h.host,undefined,false);
  await h.until(async () => {const m=await who();return !m.fall && (m.z??0)>=0 && m.x<10.85;},{label:'Mover returns to the approach side',timeoutMs:8000});
  await walkPoints(phone,who,[{x:9.15,y:16.5}]);
  await h.shot('moving-after-rescue');
}
