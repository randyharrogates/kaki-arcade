import assert from 'node:assert/strict';
import { walkPoints } from '../../tools/uat/walk.js';
import { startMovingJob } from './LL-07-manifest-clearance.mjs';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function districtDispatch(h) {
  assert.equal(h.maxPhones,2);
  await h.createRoom();
  const [operator,rival]=await startMovingJob(h,true,false,1,2,true);
  assert.ok(operator && rival);
  const guide=h.host.locator('[data-lift-tutorial]:visible');
  await rival.getByRole('button',{name:'Skip tutorial'}).click();
  for(let page=1;page<=3;page++) {
    await operator.getByRole('button',{name:'Next',exact:true}).click();
    await h.until(async()=>await guide.getAttribute('data-page')===String(page),{timeoutMs:6000,label:'Dispatch guide page '+String(page)});
  }
  await guide.getByRole('heading',{name:'Crank the hamper across'}).waitFor();
  await h.shot('laundry-dispatch-map');
  await operator.getByRole('button',{name:'Ready',exact:true}).click();
  await guide.waitFor({state:'hidden'});
  const game=h.host.locator('.ll-game:visible').last();
  const read=()=>game.evaluate(el=>(/** @type {HTMLElement & {__liftView:import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */ (el)).__liftView.arenas);
  const mover=async()=>{
    const m=(await read()).flatMap(a=>a.movers).find(m=>m.seat===1);
    assert.ok(m);
    return m;
  };
  const initial=await read(),team=(await mover()).team;
  const crew=async()=>(await read()).find(a=>a.team===team);
  await walkPoints(operator,mover,[{x:1.15,y:7.15},{x:7.5,y:7.15},{x:7.5,y:0},{x:7.5,y:-15.4},{x:7,y:-16}]);
  const use=operator.getByRole('button',{name:'Use / turn',exact:true});
  for(const travel of [60,120,180]){
    await use.click();
    if(travel===120) await h.frameStrip('winding-the-hamper',h.host,{frames:4,everyMs:220});
    await h.until(async()=>(await crew())?.districtMachine?.travel===travel,{label:'Wound hamper to '+String(travel),timeoutMs:6000});
    if(travel===60)await h.shot('laundry-line-in-use');
  }
  await walkPoints(operator,mover,[{x:8.5,y:-14.4},{x:8.5,y:-3}]);
  await use.click();
  await h.until(async()=>!!(await crew())?.districtMachine?.claimed,{timeoutMs:6000,label:'Collected the laundry dispatch'});
  const final=await read();
  for(const arena of final) {
    const start=initial.find(a=>a.team===arena.team);
    assert.ok(start);
    assert.equal(arena.score-start.score,arena.team===team?150:0);
    assert.equal(arena.delivered,start.delivered);
    if(arena.team!==team)assert.equal(arena.districtMachine,undefined);
  }
  await h.shot('laundry-dispatch-collected');
}
