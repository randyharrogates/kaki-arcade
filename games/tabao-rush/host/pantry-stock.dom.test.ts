import { realpathSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, type Page } from 'playwright';
import { expect, it } from 'vitest';

const fixture=`<!doctype html><head><link rel="stylesheet" href="/packages/ui/fonts/fonts.css"><link rel="stylesheet" href="/packages/ui/tokens.css"></head>
<body style="margin:0"><main></main><script type="module">
try{
  const {createScreen}=await import('/games/tabao-rush/host/screen.ts');
  const {createRound}=await import('/games/tabao-rush/src/rules/game.ts');
  const {advanceVersus,versusCross,PANTRY_REFILL,PANTRY_PLATE_REFILL}=await import('/games/tabao-rush/src/rules/versus.ts');
  const {targetTile}=await import('/games/tabao-rush/src/rules/target.ts');
  const {kitchenFit}=await import('/games/tabao-rush/host/content-bounds.ts');
  const {projectX}=await import('/games/tabao-rush/host/model.ts');
  const {versusProjectY}=await import('/games/tabao-rush/host/versus-model.ts');
  const id=new URLSearchParams(location.search).get('arena'),game=createRound({levelId:id,versus:true});
  const people=Array.from({length:8},(_,i)=>({id:String(i),name:'Cook '+i,seat:i+1,colour:'seat-'+(i+1),team:i%2}));
  let state=advanceVersus({...game.init(17,people,{}, {data:{},saved:null,teams:true}),phase:'play'});
  const {width,height}=state.level,tiles=state.level.twists.find(t=>t.kind==='shared-pantry')?.tiles??[];
  const fit=kitchenFit(width,height,true);
  const root=document.querySelector('main'),opts={width:innerWidth,height:innerHeight,detail:innerWidth===1280?'half':'full'};
  const screen=await createScreen(root,{...opts,view:game.publicView(state)},()=>false);
  window.measure=async phase=>{
    if(phase==='take-food'||phase==='take-plates'){
      const plates=phase==='take-plates',tile=tiles[plates?1:0];
      for(let i=plates?4:0;i<(plates?8:4);i++){
        const cook=state.cooks.find(c=>c.id===String(i)),left=i%2===0;
        const x=tile%width+(left?-.25:1.25),y=Math.floor(tile/width)+.5,facing=left?0:4;
        const target=targetTile(state.level,x,y,facing);
        if(target!==tile)throw Error('Unreachable pantry shelf');
        state=versusCross(state,{...cook,x,y,facing,targetTile:target});
        if(state.inventory.held[cook.id]?.kind!==(plates?'plate':'raw'))throw Error('Pantry pickup failed');
      }
    }
    if(phase==='food-refill'||phase==='plate-refill')state=advanceVersus({...state,tick:phase==='food-refill'?PANTRY_REFILL:PANTRY_PLATE_REFILL});
    screen.update({...opts,view:game.publicView(state)});await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
    const observed=root.__trObserve();
    return {stock:observed.pantryStock,signs:observed.twistSymbols.filter(s=>s.kind==='shared-pantry'),
      shelves:tiles.map(tile=>({tile,counterDepth:versusProjectY(Math.floor(tile/width),height)*10,x:projectX(tile%width+.5,width)*fit.scale+fit.x,y:versusProjectY(Math.floor(tile/width)+.7,height,1.09)*fit.scale+fit.y}))};
  };
  window.finish=()=>screen.destroy();document.documentElement.dataset.ready='1';
}catch(e){document.documentElement.dataset.error=String(e)}
</script></body>`;

interface Shelf {tile:number;ingredient:string;x:number;y:number;width:number;height:number;depth:number}
interface Observation {stock:Shelf[];signs:{tile:number;ingredient:string;stock:number}[];shelves:{tile:number;x:number;y:number;counterDepth:number}[]}
async function changedPixels(page:Page,a:Buffer,b:Buffer,boxes:Shelf[]) {
  return page.evaluate(async({frames,boxes})=>{
    const images=await Promise.all(frames.map(async data=>{
      const src=new Image();src.src='data:image/png;base64,'+data;await src.decode();
      const canvas=document.createElement('canvas');canvas.width=innerWidth;canvas.height=innerHeight;
      const c=canvas.getContext('2d');if(!c)throw Error('Missing pixel context');c.drawImage(src,0,0);return c;
    }));
    return boxes.map(box=>{
      const k=innerWidth/1920;
      const [before,after]=images.map(c=>c.getImageData(Math.floor(box.x*k),Math.floor(box.y*k),Math.ceil(box.width*k),Math.ceil(box.height*k)).data);
      if(!before||!after)throw Error('Missing capture');
      let changed=0;
      for(let i=0;i<before.length;i+=4)if(Math.abs((before[i]??0)-(after[i]??0))+Math.abs((before[i+1]??0)-(after[i+1]??0))+Math.abs((before[i+2]??0)-(after[i+2]??0))>24)changed++;
      return changed;
    });
  },{frames:[a.toString('base64'),b.toString('base64')],boxes});
}

it('TR-036 TR-041 TR-058 stocks both shared worktops, removes each depleted supply and restores its own refill',async()=>{
  const root=fileURLToPath(new URL('../../../',import.meta.url)),requireWeb=createRequire(new URL('../../../apps/web/package.json',import.meta.url));
  const {createServer}=await import(pathToFileURL(requireWeb.resolve('vite')).href) as {createServer:(options:unknown)=>Promise<{listen():Promise<unknown>;close():Promise<void>;httpServer:Server}>};
  const server=await createServer({configFile:false,root,cacheDir:join(root,'node_modules/.vite-pantry-stock'),optimizeDeps:{include:['pixi.js']},server:{host:'127.0.0.1',port:0,fs:{allow:[root,realpathSync(join(root,'assets/dist'))]}}});
  await server.listen();const browser=await chromium.launch();
  try{
    const address=server.httpServer.address();if(!address||typeof address==='string')throw Error('Missing port');
    for(const arena of [1,2,3])for(const width of [1920,1280]){
      const page=await browser.newPage({viewport:{width,height:width*9/16},reducedMotion:'reduce'});
      await page.route('**/pantry?*',r=>r.fulfill({contentType:'text/html',body:fixture}));
      await page.goto('http://127.0.0.1:'+String(address.port)+'/pantry?arena=arena-'+String(arena));
      await page.waitForFunction(()=>document.documentElement.dataset.error??document.documentElement.dataset.ready);
      expect(await page.evaluate(()=>document.documentElement.dataset.error??document.documentElement.dataset.ready)).toBe('1');
      const measure=(phase:string)=>page.evaluate(s=>(Reflect.get(window,'measure') as (s:string)=>Promise<Observation>)(s),phase);
      const capture=async(phase:string)=>{
        const png=await page.screenshot(),out=process.env.KAKI_EVIDENCE_DIR;
        if(out){await mkdir(out,{recursive:true});await writeFile(join(out,'arena-'+String(arena)+'-'+String(width)+'-'+phase+'.png'),png);}return png;
      };
      const full=await measure('initial');
      if(arena===2){expect(full.stock).toEqual([]);expect(full.signs).toEqual([]);await capture('no-pantry');}
      else{
        expect(full.stock.map(s=>s.ingredient)).toEqual(['chicken','plates']);
        expect(full.signs.map(s=>s.stock)).toEqual([4,4]);
        for(const shelf of full.stock){
          const anchor=full.shelves.find(s=>s.tile===shelf.tile);
          expect(shelf.x+shelf.width/2).toBeCloseTo(anchor?.x??0,2);
          expect(shelf.y+shelf.height/2).toBeCloseTo(anchor?.y??0,2);
          expect(shelf.width).toBeGreaterThan(45);expect(shelf.height).toBeGreaterThan(45);
          expect(shelf.depth).toBeCloseTo((anchor?.counterDepth??0)+.5);
        }
        const stocked=await capture('stocked');
        const foodGone=await measure('take-food');expect(foodGone.stock.map(s=>s.ingredient)).toEqual(['plates']);
        expect(foodGone.signs.map(s=>s.stock)).toEqual([0,4]);
        const changes=await changedPixels(page,stocked,await page.screenshot(),full.stock);
        expect(changes[0]).toBeGreaterThan(250);expect(changes[1]).toBe(0);
        const depleted=await measure('take-plates');expect(depleted.stock).toEqual([]);expect(depleted.signs.map(s=>s.stock)).toEqual([0,0]);
        const empty=await capture('empty');
        const missing=await changedPixels(page,stocked,empty,full.stock);expect(missing.every(count=>count>250)).toBe(true);
        const foodBack=await measure('food-refill');expect(foodBack.stock.map(s=>s.ingredient)).toEqual(['chicken']);expect(foodBack.signs.map(s=>s.stock)).toEqual([1,0]);
        const restored=await measure('plate-refill');expect(restored.stock).toEqual(full.stock);expect(restored.signs.map(s=>s.stock)).toEqual([1,1]);
        expect(await changedPixels(page,stocked,await capture('refilled'),full.stock)).toEqual([0,0]);
      }
      await page.evaluate(()=>{(Reflect.get(window,'finish') as ()=>void)();});await page.close();
    }
  }finally{await browser.close();await server.close();}
},120000);
