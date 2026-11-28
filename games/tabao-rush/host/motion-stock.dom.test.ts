import { realpathSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import type { Server } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

const scene = `<body style="margin:0"><main></main><script type="module">
try {
  const {createScreen}=await import('/games/tabao-rush/host/screen.ts');
  const {createRound}=await import('/games/tabao-rush/src/rules/game.ts');
  const game=createRound({levelId:'pasar-rojak-night'});
  const state=game.init(17,[{id:'chef',name:'Chef',seat:1,colour:'seat-1'}],{},{data:{},saved:null});
  const view=game.publicView({...state,phase:'play',tick:300});
  const opts={width:innerWidth,height:innerHeight};
  const main=document.querySelector('main');
  const first=view.level.twists.find(t=>t.kind==='moving-trolley').path;
  const rack=view.stations.find(s=>s.type==='dish-rack'&&view.level.tiles[s.tile].container==='cup');
  const cook={...view.cooks[0],x:4.5,y:3.5,facing:0};
  let pub={...view,cooks:[cook],trolley:{tile:first[0],index:0}};
  const screen=await createScreen(main,{...opts,view:pub},()=>false);
  window.advance=()=>{
    pub={...pub,tick:301,cooks:[{...cook,x:cook.x+1,dashReadyAt:361}],trolley:{tile:first[1],index:1},
      stations:pub.stations.map(s=>s===rack?{...s,supply:[]}:s),items:pub.items.filter(i=>!rack.supply.some(c=>i.id===c.id))};
    screen.update({...opts,view:pub});
  };
  window.sample=async ms=>{
    main.__trClock(ms);
    await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
    const o=main.__trObserve(),t=o.trolleySymbol;
    return {x:t.x,y:t.y,stock:o.rackStock.find(s=>s.tile===rack.tile).count,trail:o.dashStreaks[0]?.alpha??0};
  };
  window.finish=()=>screen.destroy();
  document.documentElement.dataset.ready='1';
} catch (e) { document.documentElement.dataset.error=String(e) }
</script></body>`;

it('shows a zero cup count and animates an observed dash and cart step together at either motion preference',async()=>{
  const root=fileURLToPath(new URL('../../../',import.meta.url));
  const requireWeb=createRequire(new URL('../../../apps/web/package.json',import.meta.url));
  const {createServer}=await import(pathToFileURL(requireWeb.resolve('vite')).href) as {
    createServer:(options:unknown)=>Promise<{listen():Promise<unknown>;close():Promise<void>;httpServer:Server}>;
  };
  const server=await createServer({configFile:false,root,server:{host:'127.0.0.1',port:0,fs:{allow:[root,realpathSync(join(root,'assets/dist'))]}}});
  await server.listen();
  const browser=await chromium.launch();
  try {
    const address=server.httpServer.address();
    if(!address||typeof address==='string')throw Error('Missing fixture port');
    for(const reduced of [false,true]){
      const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:reduced?'reduce':'no-preference'});
      await page.route('**/motion-stock',route=>route.fulfill({contentType:'text/html',body:scene}));
      await page.goto('http://127.0.0.1:'+String(address.port)+'/motion-stock');
      await page.waitForFunction(()=>document.documentElement.dataset.ready??document.documentElement.dataset.error);
      expect(await page.evaluate(()=>document.documentElement.dataset.error)).toBeUndefined();
      const sample=(ms:number)=>page.evaluate(t=>(Reflect.get(window,'sample') as (n:number)=>Promise<{x:number;y:number;stock:number;trail:number}>)(t),ms);
      const before=await sample(0);
      expect(before.stock).toBeGreaterThan(0);
      const out=process.env.KAKI_EVIDENCE_DIR;
      if(out)await mkdir(out,{recursive:true});
      const shot=async(label:string)=>{if(out&&!reduced)await writeFile(join(out,label+'.png'),await page.screenshot());};
      await shot('stocked');
      await page.evaluate(()=>{(Reflect.get(window,'advance') as ()=>void)();});
      const start=await sample(0),mid=await sample(55);
      await shot('dash-and-cart');
      const end=await sample(250);
      await shot('empty');
      expect(start.stock).toBe(0);
      expect(end.trail).toBe(0);
      const distance=(p:typeof mid)=>Math.hypot(p.x-before.x,p.y-before.y);
      expect(distance(end)).toBeGreaterThan(20);
      if(reduced){
        expect(mid.trail).toBe(0);
        expect(start).toEqual(end);
      }else{
        expect(distance(start)).toBeLessThan(1);
        expect(distance(mid)).toBeGreaterThan(1);
        expect(distance(mid)).toBeLessThan(distance(end));
        expect(mid.trail).toBeGreaterThan(0);
        expect(mid.trail).toBeLessThan(start.trail);
      }
      await page.evaluate(()=>{(Reflect.get(window,'finish') as ()=>void)();});
      await page.close();
    }
  }finally{await browser.close();await server.close();}
},60000);
