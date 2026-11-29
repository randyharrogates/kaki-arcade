import assert from 'node:assert/strict';
import stages from '../../apps/web/src/games/lift-lobby/src/stages.json' with {type:'json'};
import { selectLiftCrew, skipLiftTutorial } from '../../tools/uat/lift-crew.js';
import { changeSetting, settingRow, tvAction } from '../../tools/uat/tv-select.js';
import { startMovingJob } from './LL-07-manifest-clearance.mjs';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function stageTutorial(h) {
  assert.equal(h.maxPhones,2);
  await h.createRoom();
  const [first, second] = await startMovingJob(h,true,false,2,2,true);
  assert.ok(first && second);
  const tutorial=h.host.locator('[data-lift-tutorial]:visible');
  await tutorial.waitFor();
  const button=(/** @type {import('playwright').Page} */ phone, /** @type {string} */ id)=>
    phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="tutorial-'+id+'"] button');
  await h.shot('tutorial-on-tv');
  await h.shot('tutorial-on-phone',first);
  await button(first,'skip').click();
  await h.until(async()=>await tutorial.getAttribute('data-reader-seat')==='2',{timeoutMs:10000,label:'Second crew keeps reading after first skips'});
  await button(second,'next').click();
  await h.until(async()=>await tutorial.getAttribute('data-page')==='1',{timeoutMs:10000,label:'Selected job hazard shown'});
  await second.getByText('Roaster pressure vent',{exact:true}).last().waitFor();
  await h.shot('roaster-hazard-on-tv');
  await h.shot('roaster-hazard-on-phone',second);
  await button(second,'back').click();
  await h.until(async()=>await tutorial.getAttribute('data-page')==='0',{timeoutMs:10000,label:'Review the controls'});
  await button(second,'next').click();
  await h.until(async()=>await tutorial.getAttribute('data-page')==='1',{timeoutMs:10000,label:'Advance again'});
  await button(second,'next').click();
  await h.until(async()=>await tutorial.getAttribute('data-page')==='2',{timeoutMs:10000,label:'Stage task shown'});
  const game=h.host.locator('.ll-game:visible').last();
  const read=()=>game.evaluate(node=>(/** @type {HTMLElement & {__liftView:import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */(node)).__liftView);
  assert.equal((await read()).tick,0);
  await h.shot('shophouse-route-on-tv');
  await button(second,'next').click();
  await h.until(async()=>await tutorial.getAttribute('data-page')==='3',{timeoutMs:10000,label:'New district dispatch shown'});
  await button(second,'next').click();
  await tutorial.waitFor({state:'hidden'});
  await h.until(async()=>{const state=await read();return !state.tutorial && state.tick>0 && state.arenas.length===2;},{timeoutMs:10000,label:'Both crews start together'});
  await first.getByRole('button',{name:'Grip / drop',exact:true}).waitFor();
  await second.getByRole('button',{name:'Grip / drop',exact:true}).waitFor();
  await h.shot('both-crews-playing');

  const jobs=stages.map(s=>String(s.id)+'. '+s.name);
  const hazardTitles=['Laundry crosswind','Roaster pressure vent','Parcel sorter','Produce sweeper',
    'Studio tracking rig','Floral arch blower','Lightning discharge','Scenery sweep','Dish return belt','Service yard wash'];
  for (const job of stages.filter(s=>s.id!==2)) {
    await tvAction(h,first,'Menu');
    await h.host.getByRole('dialog',{name:'Paused'}).getByRole('button',{name:'Back to game setup'}).click();
    const teams=settingRow(h,'Teams');
    await teams.waitFor();
    if (/^On\b/.test(await teams.locator('dd').innerText())) await tvAction(h,first,'Teams');
    await changeSetting(h,first,'Job',jobs[job.id-1]??'',jobs);
    await tvAction(h,first,'Start');
    await selectLiftCrew(h,[first,second],false,true);
    await tutorial.waitFor();
    await button(first,'next').click();
    await h.until(async()=>await tutorial.getAttribute('data-page')==='1',{timeoutMs:10000,label:job.name+' hazard'});
    const view=await read();
    assert.equal(view.stage,job.id);
    assert.equal(view.tick,0);
    assert.equal(view.mode,'coop');
    const body=await tutorial.innerText();
    assert.ok(body.toLowerCase().includes(job.name.toLowerCase()),'The guide names the selected job');
    assert.equal(await tutorial.locator('.ll-guide-heading').innerText(),hazardTitles[job.id-1]);
    await skipLiftTutorial(h,[first,second]);
    await h.until(async()=>(await read()).tick>0,{timeoutMs:10000,label:job.name+' starts after skip'});
  }
}
