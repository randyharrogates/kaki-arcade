import {phoneShift} from './phone-fixture.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
try{
    const {page,field,phone,button,steer}=await phoneShift(browser,process.argv[2]);
    const info=()=>field.evaluate(node=>{const v=node.currentView;return {id:v.level.id,phase:v.phase,tick:v.tick,total:v.timer.total,cooks:v.cooks.length,position:[v.cooks[0].x,v.cooks[0].y],score:v.kitchens[0].score,served:v.kitchens[0].completed};});
    const before=await info();console.log('initial',before);assert.equal(before.id,'zi-char-full-house');assert.equal(before.phase,'play');
    const read=()=>field.evaluate(n=>{const v=n.currentView,c=v.cooks[0];return {c,item:v.items.find(i=>i.place.kind==='held'&&i.place.cook===c.id),stations:v.stations};});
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
    const work=await button('circle').boundingBox();assert.ok(work);
    await phone.mouse.move(work.x+work.width/2,work.y+work.height/2);await phone.mouse.down();
    try{
        await page.waitForFunction(({tile,food})=>{const s=document.querySelector('[data-full-stage]').currentView.stations.find(x=>x.tile===tile);return s.contents?.id===food&&s.contents.kind==='chopped';},{tile:station.tile,food});
    }finally{await phone.mouse.up();}
    await button('cross').tap();
    await page.waitForFunction(id=>document.querySelector('[data-full-stage]').currentView.items.some(i=>i.id===id&&i.place.cook==='seat-1'),food);
    await button('triangle').tap();
    await page.waitForFunction(id=>document.querySelector('[data-full-stage]').currentView.items.some(i=>i.id===id&&i.place.kind!=='held'),food);
    console.log('Verified mobile pickup, work, collect and throw of item',food);
    assert.notDeepEqual((await info()).position,before.position);
}finally{await browser.close();}
