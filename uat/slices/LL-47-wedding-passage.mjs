import assert from 'node:assert/strict';
import {walkPoints} from '../../tools/uat/walk.js';
import {startMovingJob} from './LL-07-manifest-clearance.mjs';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function weddingWing(h) {
  await h.createRoom();
  const [phone]=await startMovingJob(h,false,false,6,2);
  assert.ok(phone);
  const game=h.host.locator('.ll-game').last();
  const read=()=>game.evaluate(el=>{
    const crew=(/** @type {HTMLElement & {__liftView:import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */ (el)).__liftView.arenas[0];
    if(!crew) throw Error('Missing wedding crew');
    return crew;
  });
  const mover=async()=>{
    const first=(await read()).movers[0];
    assert.ok(first);
    return first;
  };
  /** @param {{x:number,y:number}[]} points */
  const walk=points=>walkPoints(phone,mover,points,.12);
  const grip=()=>phone.getByRole('button',{name:'Grip / drop',exact:true}).click();
  const use=()=>phone.getByRole('button',{name:'Use / turn',exact:true}).click();
  const tables=(await read()).items.filter(i=>i.kind==='table');
  assert.equal(tables.length,2);
  for(const table of tables) {
    const lane=table.y<7?6.35:8.43;
    await walk([{x:4.3,y:6.4},{x:4.3,y:table.y}]);
    await grip();
    await h.until(async()=>(await mover()).holding===table.id,{label:'Take table on dolly',timeoutMs:5000});
    await walk([{x:7.25,y:table.y},{x:7.25,y:lane},{x:11.43,y:lane},{x:16.5,y:lane}]);
    await grip();
    await h.until(async()=>(await read()).items[table.id]?.delivered===true,{label:'Load banquet table',timeoutMs:5000});
  }
  await walk([{x:15.9,y:7.3},{x:10.6,y:7.3},{x:10.6,y:6.0}]);
  await use();
  await h.until(async()=>(await read()).wingOpenedAt!==undefined,{label:'Operate the unlocked stage wing',timeoutMs:5000});
  await h.shot('wing-opens-after-banquet');
  await walk([{x:9.3,y:6.1},{x:3.62,y:6.1},{x:3.62,y:3.1}]);
  const piano=(await read()).items.find(i=>i.kind==='piano');
  assert.ok(piano);
  await grip();
  await h.until(async()=>(await mover()).holding===piano.id,{label:'Take the unlocked piano',timeoutMs:5000});
  await walk([{x:7.3,y:4.5},{x:12.9,y:4.5}]);
  assert.ok(((await read()).items[piano.id]?.x??0)>11);
  await h.shot('piano-across-stage-wing');
}
