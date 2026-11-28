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
  const tutorial=location.search.includes('tutorial'),versus=location.search.includes('versus'),pasar=location.search.includes('pasar'),levelId=versus?'arena-1':pasar?'pasar-rojak-night':'kopitiam-first-shift';
  const game=createRound({levelId,versus});
  const players=Array.from({length:versus?8:1},(_,i)=>({id:String(i),name:'Cook '+(i+1),seat:i+1,colour:'seat-'+(i+1),team:i%2}));
  let state=prepareStations({...game.init(808,players,{}, {data:{},saved:null,teams:versus}),phase:'play'});
  if(tutorial){
    const {tutorialKitchen}=await import('/games/tabao-rush/src/rules/tutorial.ts');
    state=prepareStations(tutorialKitchen({...state,tutorial:{step:1}}));
  }
  const workers=versus?['chop','sink']:[pasar||tutorial?'chop':'sink'];
  for (const [team,operation] of workers.entries()) {
    const station=Object.values(state.stations).find(s=>s.type===operation&&(!versus||s.kitchen==='team-'+team));
    const id=String(team), row=Math.floor(station.tile/state.level.width), facing=row<=1?6:2;
    const x=station.tile%state.level.width+.5, y=row+(row<=1?1.25:-.25);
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
  const options={view,width:innerWidth,height:innerHeight,detail:innerWidth===1280?'half':'full'};
  const root=document.querySelector('main'),screen=await createScreen(root,options,()=>false);
  window.changeWork=async phase=>{
    if(phase==='complete'){
      for(let step=0;step<WORK_STEPS/2;step++){state={...state,tick:state.tick+1};for(const team of workers.keys())state=stationAction(state,String(team));}
    }else if(phase==='collect'){
      for(const team of workers.keys())state=stationCross(state,state.cooks.find(c=>c.id===String(team)));
    }
    const next=game.publicView({...state,tick:state.tick+1});
    if(phase==='full'){
      // Exercise a working snapshot at its endpoint, before the ready snapshot arrives.
      for(const s of next.stations)if(s.status==='working')s.progress=s.total;
    }
    screen.update({...options,view:next});
    await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
    return !!root.__trDonePlaque();
  };
  await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
  window.closeMounted=()=>screen.destroy();document.documentElement.dataset.ready='1';
}catch(error){document.documentElement.dataset.error=String(error)}
</script></body></html>`;

interface Bounds { x:number;y:number;width:number;height:number }
interface Badge {kind:string;plaque:Bounds}
const observation = `
  let uploads=0;
  for(const r of stations)r.cue.texture.source.on('update',()=>uploads++);
  window.checkCues=()=>({uploads,emptyVisible:stations.some(r=>r.status==='empty'&&r.cue.sprite.visible),
    legacyVisible:stations.some(r=>r.cue.sprite.visible&&r.art.some(s=>s.visible&&['station-cue-empty','station-cue-working','station-progress-track'].some(id=>s.texture===assets.frames.get(id)?.texture)))});
  window.actionBadges=()=>stations.filter(r=>r.workingBadge.visible&&r.cue.sprite.visible).map(r=>{
    const {plaque}=r.geometry;
    const rect=(x,y,width,height)=>{
      const a=r.workingBadge.toGlobal({x,y}),b=r.workingBadge.toGlobal({x:x+width,y:y+height});
      return {x:a.x,y:a.y,width:b.x-a.x,height:b.y-a.y};
    };
    return {kind:r.type,plaque:rect(plaque.x,0,plaque.width,plaque.height)};
  });
`;

it('TR-031 working actions show the station pictogram and a clockwise filling ring in the actual TV framebuffer', async () => {
  const requireWeb=createRequire(new URL('../../../apps/web/package.json',import.meta.url));
  const root=fileURLToPath(new URL('../../../',import.meta.url));
  const {createServer}=await import(pathToFileURL(requireWeb.resolve('vite')).href) as {
    createServer:(options:unknown)=>Promise<{listen():Promise<unknown>;close():Promise<void>;httpServer:Server}>;
  };
  const server=await createServer({configFile:false,root,server:{host:'127.0.0.1',port:0,fs:{allow:[root,realpathSync(join(root,'assets/dist'))]}},
    plugins:[{name:'observe-active-badges',enforce:'pre',transform(source:string,id:string){
      if(id.endsWith('/games/tabao-rush/host/panels.ts'))return source.replace(/^ {2}return \{(?=[^;\n]*\bglows\b)/m, match => observation + match);
      return null;
    }}]});
  await server.listen();
  const browser=await chromium.launch();
  try {
    const address=server.httpServer.address();
    if(!address||typeof address==='string')throw Error('Missing review port');
    for(const mode of ['first-shift','versus','pasar','tutorial'])for(const width of [1920,1280]){
      const page=await browser.newPage({viewport:{width,height:width*9/16},reducedMotion:width===1280?'reduce':'no-preference'});
      await page.route('**/active-station?*',route=>route.fulfill({contentType:'text/html',body:fixture}));
      await page.goto('http://127.0.0.1:'+String(address.port)+'/active-station?'+mode);
      await page.waitForFunction(()=>document.documentElement.dataset.error ?? document.documentElement.dataset.ready);
      expect(await page.evaluate(()=>document.documentElement.dataset.error??document.documentElement.dataset.ready)).toBe('1');
      const screenshot=await page.screenshot();
      const out=process.env.KAKI_EVIDENCE_DIR;
      if(out){await mkdir(out,{recursive:true});await writeFile(join(out,mode+'-active-'+String(width)+'.png'),screenshot);}
      const work=await page.evaluate(()=>Reflect.get(window,'work') as {type:string;progress:number;worker:number}[]);
      const badges=await page.evaluate(()=>(Reflect.get(window,'actionBadges') as ()=>Badge[])());
      expect(work.map(s=>s.type).sort()).toEqual(mode==='versus'?['chop','sink']:[mode==='pasar'||mode==='tutorial'?'chop':'sink']);
      expect(work.every(s=>s.progress===0.5 && s.worker>0)).toBe(true);
      expect(badges.map(b=>b.kind).sort()).toEqual(work.map(s=>s.type).sort());
      const pixels=async (capture:Buffer)=>page.evaluate(async ({data,badges})=>{
        const bitmap=new Image();bitmap.src='data:image/png;base64,'+data;await bitmap.decode();
        const canvas=document.createElement('canvas');canvas.width=innerWidth;canvas.height=innerHeight;
        const ctx=canvas.getContext('2d');if(!ctx)throw Error('Missing pixel reader');ctx.drawImage(bitmap,0,0);
        const scale=innerWidth/1920;
        return badges.map(({plaque})=>{
          const diameter=plaque.width*scale;
          const x=(plaque.x+plaque.width/2)*scale,y=(plaque.y+plaque.height/2)*scale;
          // Check the interiors of both arcs. At 720p a single horizontal
          // scanline can miss every unblended pixel in the narrow stroke.
          const sample=(side:number)=>{
            const hits=new Map<string,number>();
            for(let angle=-0.6;angle<=0.6;angle+=0.08){
              const cx=Math.floor(x+side*Math.cos(angle)*diameter*17/46),cy=Math.floor(y+Math.sin(angle)*diameter*17/46);
              const rgb=Array.from(ctx.getImageData(cx,cy,1,1).data).slice(0,3).join(',');
              hits.set(rgb,(hits.get(rgb)??0)+1);
            }
            return Object.fromEntries(hits);
          };
          const size=Math.floor(diameter/2),centre=ctx.getImageData(Math.floor(x-size/2),Math.floor(y-size/2),size,size).data;
          let tool=0;
          for(let i=0;i<centre.length;i+=4)if((centre[i]??0)>180&&(centre[i+1]??0)>165&&(centre[i+2]??0)>140)tool++;
          return {filled:sample(1),empty:sample(-1),tool};
        });
      },{data:capture.toString('base64'),badges});
      const check=()=>page.evaluate(()=>(Reflect.get(window,'checkCues') as ()=>{uploads:number;emptyVisible:boolean;legacyVisible:boolean})());
      const change=(phase:string)=>page.evaluate(phase=>(Reflect.get(window,'changeWork') as (phase:string)=>Promise<boolean>)(phase),phase);
      const status=await check();
      expect(status.emptyVisible).toBe(false);expect(status.legacyVisible).toBe(false);
      const samples=await pixels(screenshot);
      for(const [index,sample] of samples.entries()){
        expect(sample.filled['234,182,87']??0).toBeGreaterThan(0);expect(sample.empty['129,100,73']??0).toBeGreaterThan(0);
        expect(sample.tool).toBeGreaterThan(5);
        const badge=badges[index];if(!badge)throw Error('Missing badge for sampled framebuffer');
        expect(badge.plaque.y).toBeGreaterThanOrEqual(55);
        expect(badge.plaque.x).toBeGreaterThanOrEqual(55);
        expect(badge.plaque.x+badge.plaque.width).toBeLessThanOrEqual(1865);
        expect(badge.plaque.y+badge.plaque.height).toBeLessThan(1025);
        if(mode==='versus')expect(badge.plaque.x<960).toBe(badge.kind==='chop');
      }
      await change('repeat');expect((await check()).uploads).toBe(status.uploads);
      await change('full');expect((await check()).legacyVisible).toBe(false);
      const full=await page.screenshot();
      for(const sample of await pixels(full)){expect(sample.filled['255,229,154']??0).toBeGreaterThan(0);expect(sample.empty['255,229,154']??0).toBeGreaterThan(0);}
      if(out&&mode==='versus'&&width===1920)await writeFile(join(out,'versus-full.png'),full);
      expect(await change('complete')).toBe(true);
      expect(await change('repeat')).toBe(true);
      expect(await page.evaluate(()=>(Reflect.get(window,'actionBadges') as ()=>Badge[])())).toHaveLength(0);
      if(out&&mode==='first-shift'&&width===1920)await page.screenshot({path:join(out,'complete.png')});
      expect(await change('collect')).toBe(false);
      expect((await check()).emptyVisible).toBe(false);
      await page.evaluate(()=>{(Reflect.get(window,'closeMounted') as ()=>void)();});
      await page.close();
    }
  }finally{await browser.close();await server.close();}
},120000);
