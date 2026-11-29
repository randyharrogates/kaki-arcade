import {phoneShift} from './phone-fixture.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';

const evidence=new URL('../../uat/evidence/T-86-kitchen-comparison/phone-controls/',import.meta.url);
await mkdir(evidence,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']});
try{
    const {page,button,steer}=await phoneShift(browser,process.argv[2]);
    const human=()=>document.querySelector('[data-full-stage]').currentView.cooks[0];
    await steer(0,1,()=>document.querySelector('[data-full-stage]').currentView.cooks[0].y>=3.45);
    await steer(-1,0,()=>{const v=document.querySelector('[data-full-stage]').currentView;return v.level.tiles[v.cooks[0].targetTile]?.ingredient==='pineapple';});
    await button('cross').tap();
    await page.waitForFunction(()=>document.querySelector('[data-full-stage]').currentView.items.some(i=>i.place.cook==='seat-1'&&i.ingredient==='pineapple'));
    await page.screenshot({path:new URL('destinations.jpg',evidence).pathname});
    await steer(0,-1,()=>document.querySelector('[data-full-stage]').currentView.cooks[0].y<=2.45);

    await page.evaluate(()=>{
        window.dashFrames=[];
        const record=()=>{const v=document.querySelector('[data-full-stage]').currentView;
            window.dashFrames.push(v);if(window.dashFrames.length<40)requestAnimationFrame(record);};
        requestAnimationFrame(record);
    });
    await button('square').tap();
    await page.waitForFunction(()=>!!document.querySelector('[data-full-stage]').currentView.cooks[0].dashReadyAt);
    const dash=await page.evaluate(human);assert.ok(dash.dashReadyAt>0);
    await page.waitForFunction(()=>window.dashFrames.length===40);
    const strip=await page.evaluate(async(url)=>{
        const frames=window.dashFrames,first=frames.findIndex(v=>v.cooks[0].dashReadyAt);
        if(first<1)throw Error('Missing launch frame');
        const {kitchen}=await import(url);
        const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=900;
        const draw=kitchen(canvas), sheet=document.createElement('canvas');sheet.width=800;sheet.height=175;
        const ctx=sheet.getContext('2d');
        const indices=[first-1,first,first+5,first+12];
        for(const [j,index] of indices.entries()){
            const v=frames[index],c=v.cooks[0];draw(v);
            const dz=c.y-v.level.height/2+.6,h=.48;
            const f=(1.52/v.level.width)*960/(1-(dz*.66913+h*.74314)/14);
            const x=960+((frames[first-1].cooks[0].x+frames[first].cooks[0].x)/2-v.level.width/2)*f,y=450-(h*.66913-dz*.74314-.20)*f;
            ctx.drawImage(canvas,x-112,y-85,224,196,j*200,0,200,175);
        }
        draw.destroy();return sheet.toDataURL().split(',')[1];
    },'/@fs'+new URL('./kitchen.js',import.meta.url).pathname);
    await writeFile(new URL('dash.png',evidence),Buffer.from(strip,'base64'));
    // Station-guide closeup using the real Full House view with a ready pot and an active laksa ticket.
    await page.evaluate(async(url)=>{
        const original=document.querySelector('[data-full-stage]'), v=original.currentView;

        const root=document.body.appendChild(document.createElement('div'));root.style.cssText='position:fixed;inset:0;z-index:10000';
        const {stage}=await import(url);
        const pot=v.stations.find(s=>s.type==='pot'), broth={id:9999,kind:'cooked',ingredient:'laksa-broth',processes:['pot'],place:{kind:'counter',tile:pot.tile}};
        const k=v.kitchens[0],order={...k.orders[0],dish:'laksa'};
        stage(root).update({...v,kitchens:[{...k,orders:[order]}],stations:v.stations.map(s=>s===pot?{...s,contents:broth,status:'done',progress:s.total}:s)});
    },'/@fs'+new URL('./stage.js',import.meta.url).pathname);
    await page.locator('.ticket-method').last().waitFor();
    assert.match(await page.locator('.ticket-method').last().innerText(),/raw noodles/);
    await page.screenshot({path:new URL('laksa.jpg',evidence).pathname});
}finally{await browser.close();}
