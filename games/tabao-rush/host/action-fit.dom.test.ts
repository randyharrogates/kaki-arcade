import { realpathSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Server } from 'node:http';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

const fixture = `<!doctype html><html><head><link rel="stylesheet" href="/packages/ui/fonts/fonts.css">
<link rel="stylesheet" href="/packages/ui/tokens.css"></head><body style="margin:0"><main></main><script type="module">
try {
  const {createScreen}=await import('/games/tabao-rush/host/screen.ts');
  const {createRound}=await import('/games/tabao-rush/src/rules/game.ts');
  const {prepareStations,stationCross,stationAction,WORK_STEPS}=await import('/games/tabao-rush/src/rules/stations.ts');
  const {targetTile}=await import('/games/tabao-rush/src/rules/target.ts');
  const versus=location.search.includes('versus'),pasar=location.search.includes('pasar'),levelId=versus?'arena-1':pasar?'pasar-rojak-night':'kopitiam-first-shift';
  const game=createRound({levelId,versus});
  const players=Array.from({length:versus?8:1},(_,i)=>({id:String(i),name:'Cook '+(i+1),seat:i+1,colour:'seat-'+(i+1),team:i%2}));
  let state=prepareStations({...game.init(808,players,{}, {data:{},saved:null,teams:versus}),phase:'play'});
  const workers=versus?['chop','sink']:[pasar?'chop':'sink'];
  for (const [team,operation] of workers.entries()) {
    const station=Object.values(state.stations).find(s=>s.type===operation&&(!versus||s.kitchen==='team-'+team));
    const id=String(team), row=Math.floor(station.tile/state.level.width), facing=row===0?6:2;
    const x=station.tile%state.level.width+.5, y=row+(row===0?1.25:-.25);
    const target=targetTile(state.level,x,y,facing);
    if(target!==station.tile)throw Error('Cook cannot reach '+operation);
    const cook={...state.cooks.find(c=>c.id===id),x,y,facing,targetTile:target};
    const item={id:state.nextItemId,kind:operation==='chop'?'raw':'dirty-plate',...(operation==='chop'?{ingredient:'chicken'}:{}),place:{kind:'held',cook:id}};
    state=stationCross({...state,nextItemId:state.nextItemId+1,cooks:state.cooks.map(c=>c.id===id?cook:c),
      inventory:{...state.inventory,held:{...state.inventory.held,[id]:item}}},cook);
  }
  for(let step=0;step<WORK_STEPS/2;step++){
    state={...state,tick:state.tick+1};
    for(const team of workers.keys())state=stationAction(state,String(team));
  }
  const view=game.publicView({...state,tick:state.tick+1});
  window.work=view.stations.filter(s=>s.status==='working').map(s=>({type:s.type,progress:s.progress/s.total,worker:s.worker}));
  const screen=await createScreen(document.querySelector('main'),{view,width:innerWidth,height:innerHeight},()=>false);
  await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
  window.closeMounted=()=>screen.destroy();document.documentElement.dataset.ready='1';
}catch(error){document.documentElement.dataset.error=String(error)}
</script></body></html>`;

interface Bounds { x:number;y:number;width:number;height:number }
interface Badge {kind:string;plaque:Bounds;bar:Bounds}
const observation = `
  window.actionBadges=()=>stations.filter(r=>r.workingBadge.visible&&r.cue.sprite.visible).map(r=>{
    const {plaque,bar}=r.geometry;
    const rect=(x,y,width,height)=>{
      const a=r.workingBadge.toGlobal({x,y}),b=r.workingBadge.toGlobal({x:x+width,y:y+height});
      return {x:a.x,y:a.y,width:b.x-a.x,height:b.y-a.y};
    };
    return {kind:r.type,plaque:rect(plaque.x,0,plaque.width,plaque.height),bar:rect(bar.x,bar.y-plaque.y,bar.width,bar.height)};
  });
`;

it('TR-031 working actions show the station pictogram and a half-filled bar in the actual TV framebuffer', async () => {
  const requireWeb=createRequire(new URL('../../../apps/web/package.json',import.meta.url));
  const root=fileURLToPath(new URL('../../../',import.meta.url));
  const {createServer}=await import(pathToFileURL(requireWeb.resolve('vite')).href) as {
    createServer:(options:unknown)=>Promise<{listen():Promise<unknown>;close():Promise<void>;httpServer:Server}>;
  };
  const server=await createServer({configFile:false,root,server:{host:'127.0.0.1',port:0,fs:{allow:[root,realpathSync(join(root,'assets/dist'))]}},
    plugins:[{name:'observe-active-badges',enforce:'pre',transform(source:string,id:string){
      if(id.endsWith('/games/tabao-rush/host/panels.ts'))return source.replace('  return {layer,glows',observation+'  return {layer,glows');
      return null;
    }}]});
  await server.listen();
  const browser=await chromium.launch();
  try {
    const address=server.httpServer.address();
    if(!address||typeof address==='string')throw Error('Missing review port');
    for(const mode of ['first-shift','versus','pasar'])for(const width of [1920,1280]){
      const page=await browser.newPage({viewport:{width,height:width*9/16},reducedMotion:'reduce'});
      await page.route('**/active-station?*',route=>route.fulfill({contentType:'text/html',body:fixture}));
      await page.goto('http://127.0.0.1:'+String(address.port)+'/active-station?'+mode);
      await page.waitForFunction(()=>document.documentElement.dataset.error ?? document.documentElement.dataset.ready);
      expect(await page.evaluate(()=>document.documentElement.dataset.error??document.documentElement.dataset.ready)).toBe('1');
      const screenshot=await page.screenshot();
      const out=process.env.KAKI_EVIDENCE_DIR;
      if(out){await mkdir(out,{recursive:true});await writeFile(join(out,mode+'-active-'+String(width)+'.png'),screenshot);}
      const work=await page.evaluate(()=>Reflect.get(window,'work') as {type:string;progress:number;worker:number}[]);
      const badges=await page.evaluate(()=>(Reflect.get(window,'actionBadges') as ()=>Badge[])());
      expect(work.map(s=>s.type).sort()).toEqual(mode==='versus'?['chop','sink']:[mode==='pasar'?'chop':'sink']);
      expect(work.every(s=>s.progress===0.5 && s.worker>0)).toBe(true);
      expect(badges.map(b=>b.kind).sort()).toEqual(work.map(s=>s.type).sort());
      const samples=await page.evaluate(async ({data,badges})=>{
        const bitmap=new Image();bitmap.src='data:image/png;base64,'+data;await bitmap.decode();
        const canvas=document.createElement('canvas');canvas.width=innerWidth;canvas.height=innerHeight;
        const ctx=canvas.getContext('2d');if(!ctx)throw Error('Missing pixel reader');ctx.drawImage(bitmap,0,0);
        const scale=innerWidth/1920;
        return badges.map(({kind,bar,plaque})=>{
          const sample=(frac:number)=>Array.from(ctx.getImageData(Math.round((bar.x+bar.width*frac)*scale),Math.round((bar.y+bar.height/2)*scale),1,1).data).slice(0,3);
          return {kind,filled:sample(.25),empty:sample(.75),bar,plaque};
        });
      },{data:screenshot.toString('base64'),badges});
      for(const sample of samples){
        expect(sample.filled).toEqual([224,166,58]);
        expect(sample.empty).toEqual([142,42,24]);
        expect(sample.plaque.y).toBeGreaterThanOrEqual(55);
        expect(sample.bar.y).toBeGreaterThanOrEqual(sample.plaque.y+sample.plaque.height);
        expect(sample.bar.x).toBeGreaterThanOrEqual(55);
        expect(sample.bar.x+sample.bar.width).toBeLessThanOrEqual(1865);
        expect(sample.bar.y+sample.bar.height).toBeLessThan(1025);
        if(mode==='versus')expect(sample.bar.x<960).toBe(sample.kind==='chop');
      }
      await page.evaluate(()=>{(Reflect.get(window,'closeMounted') as ()=>void)();});
      await page.close();
    }
  }finally{await browser.close();await server.close();}
},120000);
