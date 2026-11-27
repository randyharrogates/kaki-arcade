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
  const {prepareStations}=await import('/games/tabao-rush/src/rules/stations.ts');
  const mode=location.hash.slice(1),teams=mode==='versus';
  const {tutorialKitchen}=await import('/games/tabao-rush/src/rules/tutorial.ts');
  const {ARENAS}=await import('/games/tabao-rush/src/levels/arenas.ts');
  const game=createRound({levelId:teams?ARENAS[0].id:'zi-char-full-house'});
  const people=[{id:'a',name:'Cook',seat:1,colour:'seat-1',team:0}];
  if(teams)people.push({id:'b',name:'Cook B',seat:2,colour:'seat-2',team:1});
  const initial=game.init(88,people,{}, {data:{},saved:null,teams});
  const base=prepareStations(mode==='tutorial'?tutorialKitchen({...initial,tutorial:{step:2}}):{...initial,phase:'play'});
  const opts={width:innerWidth,height:innerHeight,detail:innerWidth===1280?'half':'full'};
  const screen=await createScreen(document.querySelector('main'),{...opts,view:game.publicView(base)},()=>false);
  document.querySelector('main').__trClock(1000); // Settle ticket entrance between independent station snapshots.
  window.show=async(job,tick,working)=>{
    const types={mix:'plating',spread:'plating',stir:'wok',fry:'wok',brew:'drinks',wash:'sink',steam:'rice',sizzle:'grill',turn:'grill',simmer:'pot',chop:'chop'};
    const st=Object.values(base.stations).find(s=>s.type===types[job]);
    let food={kind:'raw',ingredient:({fry:'kway-teow',stir:'kway-teow',brew:'kopi',simmer:'laksa-broth',sizzle:'satay',turn:'satay',steam:'rice',chop:'cucumber'})[job]};
    if(['sizzle','turn','fry','stir'].includes(job))food={...food,kind:'chopped',processes:['chop']};
    if(job==='wash')food={kind:'dirty-plate',container:'plate'};
    if(job==='mix'||job==='spread')food={kind:'dish',container:'plate',contents:job==='mix'?['pineapple','turnip','cucumber'].map((ingredient,i)=>({id:22+i,kind:'chopped',ingredient,processes:['chop']})):[{id:22,kind:'cooked',ingredient:'bread',processes:['grill']}]};
    if(!st)throw Error('Station unavailable '+job);
    const content={...food,id:21,place:{kind:'counter',tile:st.tile}};
    const station={...st,content,progress:20,total:60,turned:job==='turn',workedAt:working?tick-1:-1,worker:1};
    const w=base.level.width;
    const approach=[[-1,0],[1,4],[-w,2],[w,6]].find(([delta])=>base.level.tiles[st.tile+delta]?.kind==='floor');
    const cooks=base.cooks.map((c,i)=>i===0&&working&&approach?{...c,x:(st.tile+approach[0])%w+.5,y:Math.floor((st.tile+approach[0])/w)+.5,facing:approach[1],targetTile:st.tile}:c);
    const state={...base,tick,cooks,stations:{...base.stations,[st.tile]:station}};
    const view=game.publicView(state);screen.update({...opts,view});
    await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
    return window.inspectWork(st.tile);
  };
  window.finish=()=>screen.destroy();document.documentElement.dataset.ready='1';
}catch(error){document.documentElement.dataset.error=String(error)}
</script></body>`;

interface Frame {job:string|null;effect:boolean;pose:string;x:number;y:number}
const observer=`
  window.inspectWork=tile=>{
    const i=view.stations.findIndex(s=>s.tile===tile);
    const slot=vm.ids.slice(0,pool.used).indexOf(-20000-tile);
    const node=pool.entries[slot]?.sprite;
    return {job:stationJobs[i]??null,effect:slot>=0,pose:node?[node.x,node.y,node.rotation,node.texture.frame.x,node.texture.frame.y].join(','):'',
      x:worldX(tile%view.level.width+.5)*stage.scale.x+stage.position.x,
      y:(worldY(Math.floor(tile/view.level.width)+.5)-30)*stage.scale.y+stage.position.y};
  };
  window.workCrop=(x,y,w,h,scale)=>{
    app.render();
    const canvas=document.createElement('canvas');canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    canvas.getContext('2d').drawImage(app.canvas,x,y,w,h,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/png').split(',')[1];
  };
`;

it('TR-030 TR-031 TR-042 TR-060 renders active station work at both details and settles reduced motion',async()=>{
  const root=fileURLToPath(new URL('../../../',import.meta.url));
  const requireWeb=createRequire(new URL('../../../apps/web/package.json',import.meta.url));
  const {createServer}=await import(pathToFileURL(requireWeb.resolve('vite')).href) as {createServer:(options:unknown)=>Promise<{listen():Promise<unknown>;close():Promise<void>;httpServer:Server}>};
  const server=await createServer({configFile:false,root,cacheDir:join(root,'node_modules/.vite-station-work'),optimizeDeps:{include:['pixi.js']},server:{host:'127.0.0.1',port:0,fs:{allow:[root,realpathSync(join(root,'assets/dist'))]}},
    plugins:[{name:'observe-station-work',enforce:'pre',transform(source:string,id:string){return id.endsWith('/host/screen.ts')?source.replace('  let publishedCards=',observer+'  let publishedCards='):null;}}]});
  await server.listen();const browser=await chromium.launch();
  try{
    const address=server.httpServer.address();if(!address||typeof address==='string')throw Error('Missing fixture port');
    for(const [width,mode] of [[1280,'coop'],[1920,'coop'],[1280,'tutorial'],[1920,'versus']] as const){
      const page=await browser.newPage({viewport:{width,height:width*9/16}});
      await page.route('**/work-proof',r=>r.fulfill({contentType:'text/html',body:fixture}));
      await page.goto('http://127.0.0.1:'+String(address.port)+'/work-proof#'+mode);
      await page.waitForFunction(()=>document.documentElement.dataset.error??document.documentElement.dataset.ready);
      expect(await page.evaluate(()=>document.documentElement.dataset.error??document.documentElement.dataset.ready)).toBe('1');
      const show=(job:string,tick:number,working=true)=>page.evaluate(([job,tick,working])=>(Reflect.get(window,'show') as (job:string,tick:number,working:boolean)=>Promise<Frame>)(job,tick,working),[job,tick,working] as const);
      const capture=async(frame:Frame,path:string)=>{
        const scale=width/1920;
        const data=await page.evaluate(({frame,scale})=>(Reflect.get(window,'workCrop') as
          (x:number,y:number,w:number,h:number,scale:number)=>string)(frame.x-85,frame.y-95,170,155,scale),{frame,scale});
        await writeFile(path,Buffer.from(data,'base64'));
      };
      const jobs=mode==='tutorial'?['sizzle','turn']:mode==='versus'?['steam','wash']:['chop','mix','spread','wash','brew','steam','simmer','fry','stir','sizzle','turn'];
      for(const job of jobs){
        const attended=!['fry','sizzle','steam','simmer','turn'].includes(job);
        const out=process.env.KAKI_EVIDENCE_DIR;
        if(job==='turn')await show('sizzle',49,false);
        const poses=new Set<string>();
        for(const tick of [50,60,70]){
          const frame=await show(job,tick,attended);
          poses.add(frame.pose);
          expect(frame.job,job).toBe(job);expect(frame.effect,job).toBe(job!=='chop');
          if(out){
            await mkdir(out,{recursive:true});
            await capture(frame,join(out,[mode,width,job,tick].join('-')+'.png'));
          }
        }
        if(job!=='chop')expect(poses.size,job).toBeGreaterThan(1);
        if(attended&&job!=='stir')expect((await show(job,75,false)).job).toBeNull();
      }
      const motionOut=process.env.KAKI_MOTION_EVIDENCE_DIR;
      if(motionOut&&width===1280&&mode==='coop'){
        await mkdir(motionOut,{recursive:true});
        for(const job of ['mix','wash','brew']){
          for(let beat=0;beat<8;beat++){
            const frame=await show(job,80+5*beat,true);
            await capture(frame,join(motionOut,job+'-'+String(beat)+'.png'));
          }
        }
      }
      await page.emulateMedia({reducedMotion:'reduce'});
      for(const job of jobs)expect((await show(job,80)).effect,job).toBe(false);
      await page.close();
    }
  }finally{await browser.close();await server.close();}
},120000);
