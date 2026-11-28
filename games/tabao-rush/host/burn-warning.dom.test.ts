import { realpathSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import type { Server } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

const fixture=`<!doctype html><head><link rel="stylesheet" href="/packages/ui/fonts/fonts.css"><link rel="stylesheet" href="/packages/ui/tokens.css"></head>
<body style="margin:0"><main></main><script type="module">
try{
  const {createRound}=await import('/games/tabao-rush/src/rules/game.ts');
  const {createScreen}=await import('/games/tabao-rush/host/screen.ts');
  const {prepareStations,stationCross,advanceStations,WARNING_STEPS,BURN_STEPS,FIRE_STEPS}=await import('/games/tabao-rush/src/rules/stations.ts');
  const game=createRound({levelId:'zi-char-full-house'});
  const initial=prepareStations({...game.init(88,[{id:'a',name:'Cook',seat:1,colour:'seat-1'}],{}, {data:{},saved:null}),phase:'play'});
  const wok=Object.values(initial.stations).find(s=>s.type==='wok'),tile=wok.tile;
  const cook={...initial.cooks[0],x:tile%initial.level.width+.5,y:1.25,facing:6,targetTile:tile};
  const food={id:initial.nextItemId,kind:'chopped',ingredient:'kway-teow',processes:['chop'],place:{kind:'held',cook:'a'}};
  let state=stationCross({...initial,cooks:[cook],nextItemId:food.id+1,inventory:{...initial.inventory,held:{a:food}}},cook);
  const opts={width:innerWidth,height:innerHeight,detail:'half'};
  const screen=await createScreen(document.querySelector('main'),{...opts,view:game.publicView(state)},()=>false);
  let warningState;
  window.setBurnPhase=async phase=>{
    const advance=n=>{for(let i=0;i<n;i++)state=advanceStations({...state,tick:state.tick+1});};
    if(phase==='ready')advance(state.stations[tile].total);
    if(phase==='warning'){advance(WARNING_STEPS);warningState=state;}
    if(phase==='collect')state=stationCross(state,cook);
    if(phase==='burnt'){state=warningState;advance(BURN_STEPS-WARNING_STEPS);}
    if(phase==='fire')advance(FIRE_STEPS);
    const view=game.publicView(state),station=view.stations.find(s=>s.tile===tile);
    screen.update({...opts,view});await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
    return {status:station.status,warning:station.warning,held:state.inventory.held.a?.kind,...window.inspectWok(tile)};
  };
  window.finish=()=>screen.destroy();document.documentElement.dataset.ready='1';
}catch(error){document.documentElement.dataset.error=String(error)}
</script></body>`;

interface Box {x:number;y:number;width:number;height:number}
interface Frame {status:string;warning:boolean;held?:string;warn:Box|null;art:string[];check:Box|null}
const observer=`
  window.inspectWok=tile=>{
    const s=stations.find(r=>r.tile===tile);
    const box=node=>{const b=node.getBounds();return {x:b.x,y:b.y,width:b.width,height:b.height};};
    const visible=s.art.filter(a=>a.visible&&s.cue.sprite.visible);
    const ready=visible.find(a=>a.texture===assets.frames.get('station-cue-done')?.texture);
    return {warn:s.cue.sprite.visible&&s.burnWarning.visible?box(s.burnWarning):null,check:ready?box(ready):null,
      art:visible.map(a=>Array.from(assets.frames).find(([,p])=>p.texture===a.texture)?.[0])};
  };
`;

it('TR-007 shows a stationary pre-burn warning alongside a collectible ready meal at 720p',async()=>{
  const root=fileURLToPath(new URL('../../../',import.meta.url));
  const requireWeb=createRequire(new URL('../../../apps/web/package.json',import.meta.url));
  const {createServer}=await import(pathToFileURL(requireWeb.resolve('vite')).href) as {createServer:(options:unknown)=>Promise<{listen():Promise<unknown>;close():Promise<void>;httpServer:Server}>};
  const server=await createServer({configFile:false,root,cacheDir:join(root,'node_modules/.vite-burn-warning'),optimizeDeps:{include:['pixi.js']},server:{host:'127.0.0.1',port:0,fs:{allow:[root,realpathSync(join(root,'assets/dist'))]}},
    plugins:[{name:'observe-burn-warning',enforce:'pre',transform(source:string,id:string){return id.endsWith('/host/panels.ts')?source.replace(/^ {2}return \{(?=[^;\n]*\bglows\b)/m, match => observer + match):null;}}]});
  await server.listen();const browser=await chromium.launch();
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
    await page.route('**/burn-proof',r=>r.fulfill({contentType:'text/html',body:fixture}));
    const address=server.httpServer.address();if(!address||typeof address==='string')throw Error('Missing fixture port');
    await page.goto('http://127.0.0.1:'+String(address.port)+'/burn-proof');
    await page.waitForFunction(()=>document.documentElement.dataset.error??document.documentElement.dataset.ready);
    expect(await page.evaluate(()=>document.documentElement.dataset.error??document.documentElement.dataset.ready)).toBe('1');
    const phase=(id:string)=>page.evaluate(s=>(Reflect.get(window,'setBurnPhase') as (s:string)=>Promise<Frame>)(s),id);
    const take=async(name:string)=>{
      const png=await page.screenshot(),out=process.env.KAKI_EVIDENCE_DIR;
      if(out){await mkdir(out,{recursive:true});await writeFile(join(out,'wok-'+name+'-720.png'),png);}return png;
    };
    const ready=await phase('ready');expect(ready.status).toBe('done');expect(ready.warn).toBeNull();expect(ready.check).not.toBeNull();
    const before=await take('ready');
    const warning=await phase('warning');expect(warning).toMatchObject({status:'done',warning:true,art:['station-cue-done']});
    if(!warning.warn||!warning.check)throw Error('Missing warning or ready check');
    expect(warning.check.x+warning.check.width).toBeLessThan(warning.warn.x+5);
    const active=await take('warning');
    expect((await phase('repeat')).warn).toEqual(warning.warn);
    const goldPixels=async(data:Buffer,box:Box)=>page.evaluate(async({image,box})=>{
      const src=new Image();src.src='data:image/png;base64,'+image;await src.decode();
      const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;
      const c=canvas.getContext('2d');if(!c)throw Error('No framebuffer reader');
      c.drawImage(src,0,0);
      const k=1280/1920,pixels=c.getImageData(Math.floor(box.x*k),Math.floor(box.y*k),Math.ceil(box.width*k),Math.ceil(box.height*k)).data;
      let count=0;for(let i=0;i<pixels.length;i+=4)if(pixels[i]===234&&pixels[i+1]===182&&pixels[i+2]===87)count++;
      return count;
    },{image:data.toString('base64'),box});
    expect(await goldPixels(before,warning.warn)).toBe(0);
    expect(await goldPixels(active,warning.warn)).toBeGreaterThan(30);
    const collected=await phase('collect');expect(collected).toMatchObject({status:'empty',held:'cooked',warn:null,check:null});
    const burnt=await phase('burnt');expect(burnt).toMatchObject({status:'burnt',warn:null,check:null});expect(burnt.art).toContain('station-cue-burning');await take('burnt');
    const fire=await phase('fire');expect(fire).toMatchObject({status:'fire',warn:null,check:null});expect(fire.art).toContain('station-cue-on-fire');await take('fire');
    await page.evaluate(()=>{(Reflect.get(window,'finish') as ()=>void)();});
  }finally{await browser.close();await server.close();}
},60000);
