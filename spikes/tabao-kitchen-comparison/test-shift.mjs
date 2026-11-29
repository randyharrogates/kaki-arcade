import {readFileSync,writeFileSync} from 'node:fs';
import {phoneShift} from './phone-fixture.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
try{
    const {page,field,phone,button,steer}=await phoneShift(browser,process.argv[2],(process.env.JUN_PHONE_CHOP||process.env.JUN_MOVEMENT_CLIP)?readFileSync(0,'utf8').trim():undefined);
    const info=()=>field.evaluate(node=>{const v=node.currentView;return {id:v.level.id,phase:v.phase,tick:v.tick,total:v.timer.total,cooks:v.cooks.length,position:[v.cooks[0].x,v.cooks[0].y],score:v.kitchens[0].score,served:v.kitchens[0].completed};});
    const before=await info();console.log('initial',before);assert.equal(before.id,'zi-char-full-house');assert.equal(before.phase,'play');
    const read=()=>field.evaluate(n=>{const v=n.currentView,c=v.cooks[0];return {c,item:v.items.find(i=>i.place.kind==='held'&&i.place.cook===c.id),stations:v.stations};});
    if(process.env.JUN_MOVEMENT_CLIP){
        await field.evaluate(node=>{
            const stream=node.querySelector('canvas').captureStream(30);
            const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8'}),chunks=[];
            recorder.ondataavailable=e=>chunks.push(e.data);
            node.finishMovement=()=>new Promise(resolve=>{
                recorder.onstop=async()=>{
                    stream.getTracks().forEach(track=>track.stop());
                    resolve(Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer())));
                };
                recorder.stop();
            });
            recorder.start();
        });
    }
    await steer(0,1,()=>document.querySelector('[data-full-stage]').currentView.cooks[0].y>=3.45);
    await steer(-1,0,()=>{const v=document.querySelector('[data-full-stage]').currentView;return v.level.tiles[v.cooks[0].targetTile]?.ingredient==='pineapple';});
    await button('cross').tap();
    await page.waitForFunction(()=>{const v=document.querySelector('[data-full-stage]').currentView;return v.items.some(i=>i.ingredient==='pineapple'&&i.place.cook===v.cooks[0].id);});
    const food=(await read()).item.id;
    await steer(0,-1,()=>document.querySelector('[data-full-stage]').currentView.cooks[0].y<=1.50);
    const station=(await read()).stations.find(s=>s.type==='chop'&&!s.contents);
    assert.ok(station,'An open chopping board');
    const x=station.tile%15+.5,cook=(await read()).c;
    if(Math.abs(cook.x-x)>.08){
        const direction=cook.x<x?1:-1;
        await steer(direction,0,({x,direction})=>direction*(document.querySelector('[data-full-stage]').currentView.cooks[0].x-x)>=-.06,{x,direction});
    }
    await steer(0,-1,tile=>document.querySelector('[data-full-stage]').currentView.cooks[0].targetTile===tile,station.tile);
    await button('cross').tap();
    if(process.env.JUN_PHONE_CHOP){
        await phone.evaluate(()=>document.addEventListener('pointerdown',()=>{
            window.junPress=performance.timeOrigin+performance.now();
        },{once:true,capture:true}));
        await field.evaluate((node,tile)=>{
            const samples=[],workers=new Set();let last,first;
            function frame(t){
                if(last!==undefined)samples.push(t-last);last=t;
                const st=node.currentView.stations.find(s=>s.tile===tile);
                if(st?.worker!=null){workers.add(st.worker);if(!first)first=performance.timeOrigin+t;}
                node.junRaf=requestAnimationFrame(frame);
            }
            node.junRaf=requestAnimationFrame(frame);
            node.junMetrics=()=>({samples,workers:[...workers],first});
            const stream=node.querySelector('canvas').captureStream(30);
            const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8'});
            const chunks=[];
            node.junVideo=new Promise(resolve=>{
                recorder.ondataavailable=e=>chunks.push(e.data);
                recorder.onstop=async()=>{
                    const bytes=new Uint8Array(await new Blob(chunks).arrayBuffer());
                    stream.getTracks().forEach(t=>t.stop());resolve(Array.from(bytes));
                };
            });
            node.stopJunVideo=()=>{cancelAnimationFrame(node.junRaf);recorder.stop();};recorder.start();
        },station.tile);
    }
    const work=await button('circle').boundingBox();assert.ok(work);
    await phone.mouse.move(work.x+work.width/2,work.y+work.height/2);await phone.mouse.down();
    try{
        await page.waitForFunction(({tile,food})=>{const s=document.querySelector('[data-full-stage]').currentView.stations.find(x=>x.tile===tile);return s.contents?.id===food&&s.contents.kind==='chopped';},{tile:station.tile,food});
    }finally{await phone.mouse.up();}
    if(process.env.JUN_PHONE_CHOP){
        const video=await field.evaluate(node=>{node.stopJunVideo();return node.junVideo;});
        assert.ok(video.length>5000,'Kitchen recording contains video');
        writeFileSync(process.env.JUN_PHONE_CHOP,Buffer.from(video));
        const stats=await field.evaluate(node=>node.junMetrics()),press=await phone.evaluate(()=>window.junPress);
        assert.ok(stats.workers.length===1 && stats.first>=press,'Observed Jun working after phone press');
        const sorted=stats.samples.sort((a,b)=>a-b),q=p=>sorted[Math.ceil(sorted.length*p)-1];
        console.log('Host RAF samples',sorted.length,'median ms',q(.5),'p95 ms',q(.95),'pointer to first working host frame ms',stats.first-press);
    }
    await button('cross').tap();
    await page.waitForFunction(id=>document.querySelector('[data-full-stage]').currentView.items.some(i=>i.id===id&&i.place.cook==='seat-1'),food);
    await button('triangle').tap();
    await page.waitForFunction(id=>document.querySelector('[data-full-stage]').currentView.items.some(i=>i.id===id&&i.place.kind!=='held'),food);
    if(process.env.JUN_MOVEMENT_CLIP){
        await steer(1,0,()=>document.querySelector('[data-full-stage]').currentView.cooks[0].x>3.2);
        const beforeDash=(await read()).c;
        await button('square').tap();
        await page.waitForFunction(at=>document.querySelector('[data-full-stage]').currentView.cooks[0].dashReadyAt>at,beforeDash.dashReadyAt??0);
        await page.waitForTimeout(350);
        const afterDash=(await read()).c;
        assert.ok(Math.hypot(afterDash.x-beforeDash.x,afterDash.y-beforeDash.y)>.25);
        writeFileSync(process.env.JUN_MOVEMENT_CLIP,Buffer.from(await field.evaluate(node=>node.finishMovement())));
    }
    console.log('Verified mobile pickup, work, collect and throw of item',food);
    assert.notDeepEqual((await info()).position,before.position);
}finally{await browser.close();}
