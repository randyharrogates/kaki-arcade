import '../../tools/perf/hooks.mjs';
import {unlockFestival,highlightCook} from './phone-fixture.mjs';
import {captureJunActions} from './capture-jun-actions.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {join} from 'node:path';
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
    await page.evaluate(()=>performance.setResourceTimingBufferSize(5000));
    const hostModels=[];
    page.on('request',request=>{
        const url=new URL(request.url());
        if(request.resourceType()==='fetch' && (url.pathname.endsWith('.gz') || url.pathname.endsWith('/local-festival-model') || /festival\/[a-f0-9]{64}\.bin$/.test(url.pathname)))hostModels.push(url.pathname);
    });
    const phone=phones[1],pass=readFileSync(0,'utf8').trim();
    assert.ok(pass,'Supply the testing passcode on stdin');
    assert.equal(await leader.getByLabel('Festival passcode').count(),0);
    assert.equal(await phone.getByRole('button',{name:'Unlock Festival cooks',exact:true}).count(),0);
    await leader.locator('.phone-game-page[data-lobby-home] [data-part="console-menu-choose"] button').click();
    await page.locator('[data-game="tabao-rush"][data-focused="true"]').waitFor();
    await tvAction(h,leader,'Select');await tvAction(h,leader,'Teams');await tvAction(h,leader,'Start');
    await page.locator('.team-screen').waitFor();
    await remotePress(h,leader,'Circle',()=>page.getByRole('region',{name:'Pick a level'}).isVisible(),'Team level selector',{expect:'group'});
    await chooseLevel(h,leader,'arena-2');
    const cards=page.locator('.tr-cook-card');
    assert.equal(await cards.count(),8);
    await unlockFestival(phone,'incorrect-test-code');
    await phone.getByText('Could not unlock the cooks. Check the code and try again.',{exact:true}).waitFor();
    assert.equal(await cards.count(),8);
    await phone.getByLabel('Festival passcode').fill(pass);
    await phone.getByRole('button',{name:'Unlock for everyone',exact:true}).click();
    await cards.nth(15).waitFor();
    assert.equal(await cards.count(),16);
    if(process.env.KITCHEN_FESTIVAL_PICKER_SCREENSHOT)
        await page.screenshot({path:process.env.KITCHEN_FESTIVAL_PICKER_SCREENSHOT});
    await highlightCook(leader,[[0,1,'Bun'],[0,1,'Mei']]);
    await highlightCook(phone,[[0,1,'Specs'],[0,1,'Nur'],[1,0,'Kavi'],[1,0,'Jun']]);
    assert.deepEqual(hostModels,[],'Lobby, level selection and cook selection should not download a character model');
    await readyPhones(phones,page);
    const field=page.locator('[data-full-stage][data-teams=true]');await field.waitFor();
    await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('/local-festival-model')||/festival\/[0-9a-f]{64}\.bin/.test(e.name)));
    const selected=await field.evaluate(n=>n.currentView.cooks.map(c=>n.currentView.heads[c.id]));
    assert.deepEqual(selected,['mei','jun']);
    assert.equal(await leader.getByLabel('Festival passcode').count(),0);
    const positions=()=>field.evaluate(n=>n.currentView.cooks.map(c=>[c.x,c.y]));
    const before=await positions();
    await stick(phones[0],0,1,250);await stick(phones[1],0,1,250);
    const after=await positions();
    for(const seat of [0,1])assert.notDeepEqual(before[seat],after[seat]);
    assert.equal(await field.locator('.shift-queue').count(),2);
    assert.equal(await field.locator('.shift-title strong').textContent(),'Pasar trade');
    const captureFolder=process.env.ROSTER_ACTION_CAPTURE;
    const shot=captureFolder?join(captureFolder,'teams.jpg'):new URL('../../uat/evidence/T-87-room-kitchen/teams.jpg',import.meta.url).pathname;
    await field.screenshot({path:process.env.KITCHEN_FESTIVAL_SCREENSHOT ?? shot});
    if(process.env.ROSTER_FRAME_SAMPLE){
        const result=await field.evaluate(async stage=>{
            const intervals=[];
            let previous=await new Promise(requestAnimationFrame);
            while(intervals.length<600){
                const now=await new Promise(requestAnimationFrame);
                intervals.push(now-previous);
                previous=now;
            }
            intervals.sort((a,b)=>a-b);
            return {samples:intervals.length,slots:stage.currentView.cooks.length,
                p50:intervals[299],p95:intervals[569],max:intervals[599],
                over50:intervals.filter(ms=>ms>50).length};
        });
        // Browser contexts on this Mac share a wall clock. Measure the first
        // host animation frame observing motion after a controller pointer move.
        const response=[];
        for(let i=0;i<12;i++){
            await page.waitForTimeout(200);
            const dy=i%2===0?-1:1;
            await field.evaluate((stage,trial)=>{
                window.rosterTrial=trial;
                const cook=stage.currentView.cooks[0],x=cook.x,y=cook.y;
                window.rosterMotionTime=null;
                const until=performance.now()+1500;
                function sample(){
                    if(window.rosterTrial!==trial)return;
                    const current=stage.currentView.cooks[0];
                    if(Math.hypot(current.x-x,current.y-y)>.008){
                        window.rosterMotionTime=performance.timeOrigin+performance.now();
                    }else if(performance.now()<until)requestAnimationFrame(sample);
                }
                requestAnimationFrame(sample);
            },i);
            await leader.evaluate(()=>{
                window.rosterInputTime=null;
                const moved=e=>{
                    if(!e.buttons)return;
                    window.rosterInputTime=performance.timeOrigin+e.timeStamp;
                    window.removeEventListener('pointermove',moved,true);
                };
                window.addEventListener('pointermove',moved,true);
            });
            await stick(leader,0,dy,150);
            const input=await leader.evaluate(()=>window.rosterInputTime);
            const motion=await page.evaluate(()=>window.rosterMotionTime);
            if(input!==null && motion!==null && motion>=input)response.push(motion-input);
        }
        response.sort((a,b)=>a-b);
        result.controller={attempts:12,samples:response.length,ms:response};
        writeFileSync(process.env.ROSTER_FRAME_SAMPLE,JSON.stringify(result,null,2));
    }
    if(process.env.KITCHEN_FESTIVAL_STROKES){
        const frames=await page.evaluate(async url=>{
            const {kitchen}=await import(url);
            const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=900;
            const draw=kitchen(canvas),gl=canvas.getContext('webgl2');
            let draws=0;
            const elements=gl.drawElements.bind(gl);
            gl.drawElements=(...args)=>{draws++;elements(...args);};
            const view=document.querySelector('[data-full-stage]').currentView;
            const original=view.cooks[1],seat=view.players.find(p=>p.id===original.id).seat;
            const station=view.stations.find(s=>s.type==='chop'),w=view.level.width;
            const x=station.tile%w+.5,z=Math.floor(station.tile/w)+.5;
            const cook={...original,x,y:z+.8,facing:6,targetTile:station.tile,vx:0,vy:0};
            const food={id:999,kind:'raw',ingredient:'cucumber',place:{kind:'counter',tile:station.tile}};
            const state={...view,cooks:[cook],items:[food],stations:view.stations.map(s=>s===station?
                {...s,contents:food,worker:seat,status:'working',progress:110,total:180}:s)};
            for(let i=0;i<150&&!draws;i++){
                draw(state);await new Promise(resolve=>setTimeout(resolve,30));
            }
            if(!draws)throw Error('Jun did not reach the skinned renderer');
            const crop=document.createElement('canvas');crop.width=240;crop.height=240;
            const ctx=crop.getContext('2d'),frames=[];
            const dz=cook.y-view.level.height/2,h=.65,f=(1.52/w)*960/(1-(dz*.66913+h*.74314)/14);
            const sx=960+(x-w/2)*f,sy=450-(h*.66913-dz*.74314-.20)*f;
            for(let i=0;i<19;i++){
                draw({...state,tick:i+80,stations:state.stations.map(s=>s.tile===station.tile?{...s,progress:90+i*1.25}:s)});
                ctx.drawImage(canvas,sx-120,sy-120,240,240,0,0,240,240);
                frames.push(crop.toDataURL().split(',')[1]);
            }
            draw.destroy();if(frames[0]===frames[9])throw Error('Chop frames are identical');return frames;
        },'/@fs'+new URL('./kitchen.js',import.meta.url).pathname);
        frames.forEach((data,i)=>writeFileSync(process.env.KITCHEN_FESTIVAL_STROKES+'/'+i+'.png',Buffer.from(data,'base64')));
    }
    const catalog=(process.env.ROSTER_ACTION_CAPTURE || process.env.JUN_ACTION_CAPTURE)
        ? await phone.evaluate(async ({pass,url})=>(await import(url)).festivalCatalogue(pass),
            {pass,url:'/@fs'+new URL('../../apps/web/src/festival-costumes.ts',import.meta.url).pathname}) : {};
    if(process.env.ROSTER_ACTION_CAPTURE){
        const originals=['Cap','Uncle','Auntie','Makcik','Bun','Specs','Turban','Songkok'];
        const all=[...originals,...Object.keys(catalog)];
        const selected=process.env.ROSTER_CAPTURE_COOKS?.split(',')??all;
        assert.ok(selected.every(name=>all.includes(name)),'Unknown cook in capture selection');
        for(const name of selected){
            const clips=await page.evaluate(captureJunActions,{actorKey:catalog[name],style:name.toLowerCase(),roster:true,renderer:'/@fs'+new URL('./kitchen.js',import.meta.url).pathname});
            assert.equal(clips.length,33);
            writeFileSync(join(process.env.ROSTER_ACTION_CAPTURE,name.toLowerCase()+'.json.gz'),gzipSync(JSON.stringify(clips)));
            console.log('Verified 33 live actions, board contact and foot placement for '+name);
        }
    }
    if(process.env.JUN_ACTION_CAPTURE){
        const clips=await page.evaluate(captureJunActions,{actorKey:catalog.Jun,renderer:'/@fs'+new URL('./kitchen.js',import.meta.url).pathname});
        writeFileSync(process.env.JUN_ACTION_CAPTURE,JSON.stringify(clips));
    }
    console.log('Regular host · Pasar trade · two independent phone controllers moved');
}finally{await browser.close();}
