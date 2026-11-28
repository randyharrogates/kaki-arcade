import '../../tools/perf/hooks.mjs';
import {chromium} from 'playwright';
import {Harness} from '../../tools/uat/harness.ts';
import {joinPhones,chooseLevel,stick} from '../../uat/slices/T-17-one-level.mjs';
import {tvAction} from '../../tools/uat/tv-select.ts';
import {readyPhones} from '../../tools/uat/cook-picker.ts';
import {armPhoneFeedback} from '../../tools/perf/action-timing.ts';
import {writeFile,mkdtemp} from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin=process.argv[2],out=new URL(process.env.KITCHEN_EVIDENCE_DIR??'../../uat/evidence/T-86-kitchen-comparison/full-house/',import.meta.url);
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
try{
    const h=new Harness(browser,origin,await mkdtemp('/private/tmp/kaki-full-house-room-'),'full-house',8,{});
    h.nativeHostClock=true;await h.init();await h.recordHostWebgl();
    h.host.on('pageerror',e=>console.error('host:',e.message));
    await h.host.route(origin+'/host',route=>route.fulfill({status:302,headers:{location:'/kitchen-comparison.html?room=full'}}));
    await h.createRoom();
    await h.host.evaluate(async url=>{
        const m=await import(url);window.fullEvents=[];window.__trPerfRecord=e=>window.fullEvents.push(e);m.install();
    },'/@fs'+new URL('../../games/tabao-rush/dev/console-perf.ts',import.meta.url).pathname);
    const phones=await joinPhones(h,8),leader=phones[0];console.log('Eight controllers seated');
    await leader.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click();
    await h.host.locator('[data-game="tabao-rush"][data-focused="true"]').waitFor();
    await tvAction(h,leader,'Select');await tvAction(h,leader,'Start');
    await chooseLevel(h,leader,7);await readyPhones(phones,h.host);
    const stage=h.host.locator('[data-full-stage]');
    const skip=leader.getByRole('button',{name:'Skip tutorial',exact:true});
    await Promise.race([skip.waitFor(),stage.waitFor()]);
    if(await skip.isVisible())await skip.click();
    await stage.waitFor();
    const at=()=>stage.evaluate(n=>{const v=n.currentView;return {level:v.level.id,cooks:v.cooks.length,x:v.cooks[0].x,y:v.cooks[0].y};});
    const initial=await at();assert.equal(initial.level,'zi-char-full-house');assert.equal(initial.cooks,8);
    await stick(leader,1,0,200);await stick(leader,0,1,200);assert.notDeepEqual(await at(),initial);
    await h.host.screenshot({path:new URL('room.png',out).pathname});
    console.log('Full 3D room mounted and movement confirmed');
    for(const phone of phones)await phone.evaluate(()=>{
        window.fullEvents=[];window.__perfEmit=(stage,player,sequence)=>window.fullEvents.push({stage,player,sequence,epochMs:performance.timeOrigin+performance.now()});
    });
    await h.host.evaluate(()=>{
        window.frameIntervals=[];let previous;
        const frame=t=>{if(!document.querySelector('[data-full-stage]'))return;if(previous)window.frameIntervals.push(t-previous);previous=t;requestAnimationFrame(frame);};
        requestAnimationFrame(frame);
    });
    for(let sequence=0;sequence<104;sequence++){
        const i=sequence%8,phone=phones[i],sample={sequence,player:'seat-'+(i+1)};
        await h.host.evaluate(s=>{window.__trPerfArm=s;},sample);
        await phone.evaluate(armPhoneFeedback,{...sample,pressedScale:.97});
        const box=await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="cross"] button').boundingBox();assert.ok(box);
        const thumb=await h.thumbs(phone);
        try{await thumb.down({x:box.x+box.width/2,y:box.y+box.height/2});
            await h.host.waitForFunction(()=>window.__trPerfArm?.applied,null,{timeout:3000});await phone.waitForTimeout(40);
        }finally{await thumb.dispose();}
        await phone.waitForTimeout(45);
    }
    const host=await h.host.evaluate(()=>window.fullEvents),events=(await Promise.all(phones.map(p=>p.evaluate(()=>window.fullEvents)))).flat();
    const samples=events.filter(e=>e.stage==='touch').map(e=>{
        const match=(list,stage)=>list.find(s=>s.stage===stage&&s.sequence===e.sequence&&s.player===e.player)?.epochMs;
        return {seat:e.player,sequence:e.sequence,apply:match(host,'applied')-e.epochMs,feedback:match(events,'feedback')-e.epochMs};
    });
    assert.equal(samples.length,104);assert.ok(samples.every(s=>Number.isFinite(s.apply)&&s.apply>=0&&Number.isFinite(s.feedback)&&s.feedback>=0));
    await writeFile(new URL('room-latency.json',out),JSON.stringify({browser:browser.version(),gpu:h.hostWebglRenderer,samples},null,2)+'\n');
    console.log('104 correlated controller inputs');
    await h.host.getByRole('button',{name:'Play again',exact:true}).waitFor({timeout:250000});
    const intervals=await h.host.evaluate(()=>window.frameIntervals);
    assert.ok(intervals.length>600 && intervals.reduce((sum,t)=>sum+t,0)>180000);
    intervals.sort((a,b)=>a-b);
    await writeFile(new URL('room-frames.json',out),JSON.stringify({count:intervals.length,p95:intervals[Math.ceil(intervals.length*.95)-1],max:intervals.at(-1),over50:intervals.filter(x=>x>50).length,results:true},null,2)+'\n');
    console.log('Normal room results verified');
}finally{await browser.close();}
