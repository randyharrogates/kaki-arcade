import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out=new URL(process.env.KITCHEN_EVIDENCE_DIR??'../../uat/evidence/T-86-kitchen-comparison/full-house/',import.meta.url);
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
try{
    const page=await browser.newPage({viewport:{width:1920,height:1080}});
    page.on('console',m=>{if(m.type()==='error')console.log('chrome:',m.text());});
    page.on('pageerror',e=>console.error(e.message));
    await page.goto((process.argv[2]??'http://localhost:5490')+'/kitchen-comparison.html?shift=1');
    const field=page.locator('[data-full-stage]');
    await field.waitFor();
    const info=()=>field.evaluate(node=>{const v=node.currentView;return {id:v.level.id,phase:v.phase,tick:v.tick,total:v.timer.total,cooks:v.cooks.length,position:[v.cooks[0].x,v.cooks[0].y],score:v.kitchens[0].score,served:v.kitchens[0].completed};});
    const before=await info();console.log('initial',before);assert.equal(before.id,'zi-char-full-house');assert.equal(before.cooks,8);assert.equal(before.phase,'play');
    await page.getByRole('button',{name:'Start shift'}).click();
    // Each keyboard gesture is acknowledged by the actual host view.
    async function steer(code,predicate,arg){
        await page.keyboard.down(code);
        try{await page.waitForFunction(predicate,arg,{timeout:4000});}
        finally{await page.keyboard.up(code);}
    }
    const read=()=>field.evaluate(n=>{const v=n.currentView,c=v.cooks[0];return {c,item:v.items.find(i=>i.place.kind==='held'&&i.place.cook===c.id),stations:v.stations};});
    await steer('KeyS',()=>document.querySelector('[data-full-stage]').currentView.cooks[0].y>=3.45);
    await steer('KeyA',()=>{const v=document.querySelector('[data-full-stage]').currentView;return v.level.tiles[v.cooks[0].targetTile]?.ingredient==='pineapple';});
    await page.keyboard.press('Space');
    await page.waitForFunction(()=>{const v=document.querySelector('[data-full-stage]').currentView;return v.items.some(i=>i.ingredient==='pineapple'&&i.place.cook===v.cooks[0].id);});
    const food=(await read()).item.id;
    await steer('KeyW',()=>document.querySelector('[data-full-stage]').currentView.cooks[0].y<=1.50);
    const station=(await read()).stations.find(s=>s.type==='chop'&&!s.contents);
    assert.ok(station,'An open chopping board');
    const x=station.tile%15+.5,cook=(await read()).c;
    if(Math.abs(cook.x-x)>.08){
        const direction=cook.x<x?1:-1;
        await steer(direction===1?'KeyD':'KeyA',({x,direction})=>direction*(document.querySelector('[data-full-stage]').currentView.cooks[0].x-x)>=-.06,{x,direction});
    }
    await steer('KeyW',tile=>document.querySelector('[data-full-stage]').currentView.cooks[0].targetTile===tile,station.tile);
    await page.keyboard.press('Space');
    await steer('KeyE',({tile,food})=>{const v=document.querySelector('[data-full-stage]').currentView;const s=v.stations.find(x=>x.tile===tile);return s.contents?.id===food&&s.contents.kind==='chopped';},{tile:station.tile,food});
    await page.keyboard.press('Space');
    await page.waitForFunction(id=>document.querySelector('[data-full-stage]').currentView.items.some(i=>i.id===id&&i.place.cook==='seat-1'),food);
    await page.keyboard.press('KeyR');
    await page.waitForFunction(id=>document.querySelector('[data-full-stage]').currentView.items.some(i=>i.id===id&&i.place.kind!=='held'),food);
    console.log('Verified keyboard pickup, work, collect and throw of item',food);
    assert.notDeepEqual((await info()).position,before.position);
    await page.getByRole('button',{name:'Pause'}).click();
    const pauseTick=(await info()).tick;await page.waitForTimeout(200);assert.equal((await info()).tick,pauseTick);
    await page.getByRole('button',{name:'Resume'}).click();
    await page.evaluate(()=>{window.intervals=[];let last;function frame(now){if(last)window.intervals.push(now-last);last=now;if(!document.querySelector('.shift-curtain:not([hidden])'))requestAnimationFrame(frame);}requestAnimationFrame(frame);});
    await page.waitForTimeout(1500);await page.screenshot({path:new URL('full-shift.png',out).pathname});
    await page.waitForFunction(()=>{
        const view=document.querySelector('[data-full-stage]').currentView;
        return view.stations.some(s=>s.type==='wok' && s.contents?.ingredient==='kway-teow' && s.status==='working');
    },null,{timeout:210000});
    await page.screenshot({path:new URL('live-wok.png',out).pathname});
    await page.getByRole('heading',{name:'Shift complete'}).waitFor({timeout:270000});
    const end=await info();assert.equal(end.tick,end.total);assert.ok(end.served>0,'Helpers must actually serve orders');
    const frames=await page.evaluate(()=>window.intervals);
    const sorted=frames.sort((a,b)=>a-b),p=p=>sorted[Math.ceil(p*sorted.length)-1];
    const result={browser:browser.version(),keyboard:['pickup','work','collect','throw','pause','resume','replay'],end,frames:frames.length,p50:p(.5),p95:p(.95),max:sorted.at(-1),over50:frames.filter(i=>i>50).length};
    await page.screenshot({path:new URL('completed.png',out).pathname});
    await page.getByRole('button',{name:'Play again'}).click();assert.ok((await info()).tick<100);
    await writeFile(new URL('full-shift.json',out),JSON.stringify(result,null,2)+'\n');console.log(result);
}finally{await browser.close();}
