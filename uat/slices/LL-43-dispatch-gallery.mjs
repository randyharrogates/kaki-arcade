import assert from 'node:assert/strict';
import { walkPoints } from '../../tools/uat/walk.js';
import { startMovingJob } from './LL-07-manifest-clearance.mjs';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function mailroomStorey(h) {
  await h.createRoom();
  const [phone] = await startMovingJob(h,false,false,3,2);
  assert.ok(phone);
  const game=h.host.locator('.ll-game').last();
  const mover=async()=>{
    const first=await game.evaluate(el => (/** @type {HTMLElement & {__liftView:import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */ (el)).__liftView.arenas[0]?.movers[0]);
    assert.ok(first);
    return first;
  };
  await walkPoints(phone,mover,[{x:1.35,y:6.25},{x:-14.5,y:6.25},{x:-14.5,y:7.22}],.12);
  const onGallery=await mover();
  assert.ok((onGallery.z??0)>1.9,'Postal tote must be approached on the upper storey');
  const tote=await game.evaluate(el=>(/** @type {HTMLElement & {__liftView:import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */ (el)).__liftView.arenas[0]?.items.find(i=>i.z>2)?.id);
  assert.ok(tote!==undefined,'The job must spawn its postal tote on the gallery');
  await phone.getByRole('button',{name:'Grip / drop',exact:true}).click();
  await h.until(async()=>(await mover()).holding===tote,{timeoutMs:6000,label:'Grip the upper postal tote'});
  await h.shot('tote-on-dispatch-gallery');
  await walkPoints(phone,mover,[{x:-7.8,y:7.22}],.18);
  const down=await mover();
  assert.ok((down.z??0)<.15 && down.holding===tote,'Carried postal tote arrives on the lower floor');
  await h.shot('tote-back-on-ground-floor');
}
