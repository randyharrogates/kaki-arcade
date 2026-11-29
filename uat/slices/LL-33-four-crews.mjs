import assert from 'node:assert/strict';
import { startMovingJob } from './LL-07-manifest-clearance.mjs';
import { verifyLiftWorld } from '../../tools/uat/lift-world.js';
import { walkPoints } from '../../tools/uat/walk.js';
import { remotePress } from '../../tools/uat/tv-select.js';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function fourCrews(h) {
  assert.ok(h.maxPhones===4 || h.maxPhones===8);
  if(h.maxPhones===4) await h.host.setViewportSize({width:1280,height:720});
  await h.createRoom();
  const phones=await startMovingJob(h,true,true,1,4);
  const game=h.host.locator('.ll-game').last();
  const read=()=>game.evaluate(el=>(/** @type {HTMLElement & {__liftView: import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */ (el)).__liftView);
  const canvases=game.locator('.ll-arena canvas');
  await verifyLiftWorld(h,canvases,4);
  const initial=await read();
  assert.deepEqual(initial.arenas.map(a=>a.movers.length),Array(4).fill(h.maxPhones/4));
  assert.deepEqual(await canvases.evaluateAll(nodes=>nodes.map(n=>n.closest('.ll-arena')?.getAttribute('data-team'))),['0','1','2','3']);
  const boxes=await canvases.evaluateAll(nodes=>nodes.map(n=>{
    const {left,right,top,bottom}=n.getBoundingClientRect();
    return {left,right,top,bottom};
  }));
  assert.ok(boxes[0] && boxes[1] && boxes[2] && boxes[3]);
  assert.ok(boxes[0].right<=boxes[1].left+1 && boxes[0].bottom<=boxes[2].top+1);
  assert.ok(Math.abs(boxes[1].top-boxes[0].top)<2 && Math.abs(boxes[2].left-boxes[0].left)<2);
  assert.ok(Math.abs(boxes[3].left-boxes[1].left)<2 && Math.abs(boxes[3].top-boxes[2].top)<2);
  const timerClear=()=>game.evaluate(el=>{
    const timer=el.querySelector('.ll-timer')?.getBoundingClientRect();
    const badge=document.querySelector('.room-code-chip-layer .room-code-chip');
    if(!timer || !badge || getComputedStyle(badge).visibility==='hidden') return false;
    const chip=badge.getBoundingClientRect();
    return chip.right<=timer.left || timer.right<=chip.left || chip.bottom<=timer.top || timer.bottom<=chip.top;
  });
  await h.until(timerClear,{timeoutMs:8000,label:'Room code clears the shared timer'});
  await h.shot('four-live-rooms');
  const green=initial.arenas.find(a=>a.team===3);
  const mover=green?.movers[0],carton=green?.items.find(i=>i.id===0);
  assert.ok(mover && carton);
  const phone=phones[mover.seat-1];assert.ok(phone);
  const who=async()=>{const m=(await read()).arenas.flatMap(a=>a.movers).find(m=>m.id===mover.id);assert.ok(m);return m;};
  await walkPoints(phone,who,[{x:carton.x-.87,y:carton.y}]);
  const grip=phone.getByRole('button',{name:'Grip / drop',exact:true});
  await grip.click();
  await h.until(async()=>(await who()).holding===carton.id,{timeoutMs:6000,label:'Green grips its own carton'});
  await walkPoints(phone,who,[{x:3.4,y:7.15},{x:16.9,y:7.15}]);
  await grip.click();
  await h.until(async()=>(await read()).arenas.find(a=>a.team===3)?.score===100,{timeoutMs:6000,label:'Green scores on its lorry'});
  assert.deepEqual((await read()).arenas.map(a=>a.score),[0,0,0,100]);
  await h.shot('green-crew-delivered');
  if(h.maxPhones===4)return;
  const finalHint=h.host.locator('.game-final-hint').filter({hasText:'Continue'});
  await finalHint.waitFor({timeout:240000});
  assert.equal(await game.locator('.ll-report:visible').count(),4);
  await h.until(timerClear,{timeoutMs:8000,label:'Room code clears timer on the four receipts'});
  await h.shot('four-receipts');
  const results=h.host.getByRole('main',{name:'Results',exact:true});
  await remotePress(h,phone,'Circle',()=>results.isVisible(),'Advance to four crew results',{expect:'group'});
  const ranks=results.locator('.results-ranking > li[data-team]');
  assert.equal(await ranks.count(),4);
  assert.equal(await ranks.first().getAttribute('data-team'),'3');
  await h.shot('four-team-results');
}
