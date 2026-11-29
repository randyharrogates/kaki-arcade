import '../../tools/perf/hooks.mjs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdtemp } from 'node:fs/promises';
import { Harness } from '../../tools/uat/harness.ts';
import { tvAction,remotePress } from '../../tools/uat/tv-select.ts';
import { joinPhones,chooseLevel,stick } from '../../uat/slices/T-17-one-level.mjs';
import { readyPhones } from '../../tools/uat/cook-picker.ts';

const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']});
try{
    const h=new Harness(browser,process.argv[2],await mkdtemp('/private/tmp/kaki-team-room-'),'teams',2,{});
    h.nativeHostClock=true;await h.init();await h.createRoom();
    const phones=await joinPhones(h,2),leader=phones[0],page=h.host;
    await leader.locator('.phone-game-page[data-lobby-home] [data-part="console-menu-choose"] button').click();
    await page.locator('[data-game="tabao-rush"][data-focused="true"]').waitFor();
    await tvAction(h,leader,'Select');await tvAction(h,leader,'Teams');await tvAction(h,leader,'Start');
    await page.locator('.team-screen').waitFor();
    await remotePress(h,leader,'Circle',()=>page.getByRole('region',{name:'Pick a level'}).isVisible(),'Team level selector',{expect:'group'});
    await chooseLevel(h,leader,'arena-2');
    await readyPhones(phones,page);
    const field=page.locator('[data-full-stage][data-teams=true]');await field.waitFor();
    const positions=()=>field.evaluate(n=>n.currentView.cooks.map(c=>[c.x,c.y]));
    const before=await positions();
    await stick(phones[0],0,1,250);await stick(phones[1],0,1,250);
    const after=await positions();
    for(const seat of [0,1])assert.notDeepEqual(before[seat],after[seat]);
    assert.equal(await field.locator('.shift-queue').count(),2);
    assert.equal(await field.locator('.shift-title strong').textContent(),'Pasar trade');
    await field.screenshot({path:new URL('../../uat/evidence/T-86-kitchen-comparison/all-maps/team-room.jpg',import.meta.url).pathname});
    console.log('Regular host · Pasar trade · two independent phone controllers moved');
}finally{await browser.close();}
