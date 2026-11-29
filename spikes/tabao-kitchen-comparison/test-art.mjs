import {phoneShift} from './phone-fixture.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const output=new URL('../../uat/evidence/T-86-kitchen-comparison/phone-controls/',import.meta.url);
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']});
try{
    const {page,button}=await phoneShift(browser,process.argv[2]);
    await page.waitForFunction(()=>document.querySelectorAll('.ticket-dish').length>0 &&
        [...document.querySelectorAll('.shift-tickets img')].every(im=>im.complete && im.naturalWidth>0));
    await button('square').tap();
    await page.waitForFunction(()=>document.querySelector('[data-full-stage]').currentView.cooks[0].dashReadyAt>0);
    await page.screenshot({path:new URL('stage.jpg',output).pathname});
    const frames=await page.evaluate(async()=>{let prev;const times=[];await new Promise(resolve=>{
        function frame(t){if(prev)times.push(t-prev);prev=t;if(times.length===600)resolve();else requestAnimationFrame(frame);}
        requestAnimationFrame(frame);
    });return times.sort((a,b)=>a-b);});
    // Inspect both ends of each stroke at game scale, using representative working-station views.
    const examples=await page.evaluate(async(url)=>{
        const {kitchen}=await import(url);
        const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=900;
        const draw=kitchen(canvas), view=document.querySelector('[data-full-stage]').currentView;
        const sheet=document.createElement('canvas');sheet.width=1000;sheet.height=480;
        const ctx=sheet.getContext('2d');ctx.fillStyle='#38291e';ctx.fillRect(0,0,1000,480);
        for(const [row,type] of ['chop','wok'].entries()){
            for(const [col,tick] of [14,24,32,42].entries()){
                const station=view.stations.find(s=>s.type===type), w=view.level.width;
                const x=station.tile%w+.5,z=Math.floor(station.tile/w)+.5;
                const cook={...view.cooks[0],x,y:z+.80,facing:6,targetTile:station.tile,vx:0,vy:0};
                const food={id:999,kind:type==='chop'?'raw':'chopped',ingredient:type==='chop'?'cucumber':'kway-teow',place:{kind:'counter',tile:station.tile}};
                draw({...view,tick,cooks:[cook],items:[food],stations:view.stations.map(s=>s===station?
                    {...s,contents:food,worker:1,status:'working',progress:110,total:180}:s)});
                const dz=z-view.level.height/2+.6, h=.65, f=(1.52/w)*960/(1-(dz*.66913+h*.74314)/14);
                const sx=960+(x-w/2)*f,sy=450-(h*.66913-dz*.74314-.20)*f;
                ctx.drawImage(canvas,sx-85,sy-72,170,143,col*250,row*240,250,210);
                ctx.fillStyle='white';ctx.font='17px sans-serif';ctx.fillText(type+'  ·  '+tick,col*250+12,row*240+232);
            }
        }
        draw.destroy();return sheet.toDataURL().split(',')[1];
    },'/@fs'+new URL('./kitchen.js',import.meta.url).pathname);
    await writeFile(new URL('strokes.png',output),Buffer.from(examples,'base64'));
    console.log({samples:frames.length,p95:frames[569],over50:frames.filter(t=>t>50).length});
}finally{await browser.close();}
