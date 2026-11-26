import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import type { Server } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, type Page } from 'playwright';
import { expect, it } from 'vitest';

interface Observed { fallbackStationTiles:number[]; fronts:{tile:number;depth:number}[]; sprites:{cook:string|null;depth:number}[]; stationHints: {tile:number;text:string}[]; labels: unknown[]; stationSymbols: {operation:string}[]; twistSymbols:{tile:number;kind:string;stock:number|null;ingredient:string|null}[]; trolleySymbol:{tile:number}|null }
interface Fixture { behindCooker():number; aim(facing:number): void; observe(): Observed }
const fixture = `<!doctype html><html><head><link rel="stylesheet" href="/packages/ui/fonts/fonts.css">
<link rel="stylesheet" href="/packages/ui/tokens.css"></head><body style="margin:0"><main></main><script type="module">
import {createScreen} from '/games/tabao-rush/host/screen.ts';
import {createRound} from '/games/tabao-rush/src/rules/game.ts';
import {tutorialKitchen} from '/games/tabao-rush/src/rules/tutorial.ts';
import {targetTile} from '/games/tabao-rush/src/rules/target.ts';
const params=new URLSearchParams(location.search), id=params.get('level'), tutorial=params.has('tutorial');
const teams=id.startsWith('arena-'), players=[{id:'a',name:'Cook',seat:1,colour:'seat-1',team:0}];
if(teams)players.push({id:'b',name:'Chef',seat:2,colour:'seat-2',team:1});
const game=createRound({levelId:id,versus:teams}),state=game.init(808,players,
  {stationHints:params.has('later')},{data:{},saved:null,teams,firstInRoom:tutorial});
const view=game.publicView(tutorial?tutorialKitchen(state):{...state,phase:'play'});
const tile=view.level.tiles.findIndex((cell,index)=>cell.stationType==='chop' && view.level.tiles[index+view.level.width]?.kind==='floor'),col=tile%view.level.width,row=Math.floor(tile/view.level.width);
const cook={...view.cooks[0],x:col+.5,y:row+1.25};
let tick=0;
function options(facing){return {view:{...view,tick:tick++,cooks:[{...cook,facing,targetTile:targetTile(view.level,cook.x,cook.y,facing)}]},width:innerWidth,height:innerHeight};}
const root=document.querySelector('main'),screen=await createScreen(root,options(2),()=>false);
window.fixture={behindCooker:()=>{
  const tile=view.level.tiles.findIndex((cell,i)=>cell.stationType==='rice' && view.level.tiles[i-view.level.width]?.kind==='floor');
  if(tile<0)throw Error('Missing accessible southern cooker');
  cook.x=tile%view.level.width+.5; cook.y=Math.floor(tile/view.level.width)-.2;
  screen.update(options(2));return tile;
},aim:facing=>screen.update(options(facing)),observe:()=>root.__trObserve()};
document.documentElement.dataset.ready='1';
</script></body></html>`;

it('TR-036 shows Timber station symbols and gates words on the simulation target and later-shift preference', async () => {
  const requireWeb = createRequire(new URL('../../../apps/web/package.json',import.meta.url));
  const {createServer} = await import(pathToFileURL(requireWeb.resolve('vite')).href) as {
    createServer:(config:unknown)=>Promise<{listen():Promise<unknown>;httpServer:Server;close():Promise<void>}>;
  };
  const server = await createServer({configFile:false,root:fileURLToPath(new URL('../../../',import.meta.url)),
    server:{host:'127.0.0.1',port:0}});
  await server.listen();
  const browser=await chromium.launch({headless:true});
  try {
    const address=server.httpServer.address();
    if(!address||typeof address==='string')throw Error('Missing fixture port');
    const directory=process.env.KAKI_EVIDENCE_DIR;
    if(directory)await mkdir(directory,{recursive:true});
    const read=(page:Page)=>page.evaluate(()=>(window as unknown as {fixture:Fixture}).fixture.observe());
    for(const [name,query,enabled] of [
      ['timber','level=kopitiam-first-shift',true],
      ['tutorial','level=kopitiam-first-shift&tutorial',true],
      ['generated','level=kopitiam-first-shift',true],
      ['later-off','level=kopitiam-coffee-break',false],
      ['later-on','level=pasar-rojak-night&later',true],
      ['versus','level=arena-1&later',true],
    ] as const) {
      const page=await browser.newPage({viewport:{width:1920,height:1080},reducedMotion:'reduce'});
      const errors:string[]=[];page.on('pageerror',err=>errors.push(err.message));
      await page.route('**/station-hints-test?*',route=>route.fulfill({contentType:'text/html',body:fixture}));
      if(name==='generated') await page.route('**/manifest.json',async route=>{
        const response=await route.fetch();
        const manifest=await response.json() as {levelBackgrounds:Record<string,unknown>};
        delete manifest.levelBackgrounds['kopitiam-first-shift'];
        await route.fulfill({response,json:manifest});
      });
      await page.goto(`http://127.0.0.1:${String(address.port)}/station-hints-test?${query}`);
      await expect.poll(async()=>errors.length?errors.join(' '):await page.locator('html').getAttribute('data-ready'),{timeout:30000}).toBe('1');
      const idle=await read(page);
      expect(idle.stationHints).toEqual([]);
      expect(idle.labels).toEqual([]);
      expect(idle.stationSymbols.map(s=>s.operation)).toContain('chop');
      if(name==='generated')expect(idle.fallbackStationTiles.length).toBeGreaterThan(0);
      else expect(idle.fallbackStationTiles).toEqual([]);
      if(name==='later-on')expect(idle.trolleySymbol?.tile).toBeTypeOf('number');
      if(name==='versus'){
        for(const pantry of idle.twistSymbols.filter(s=>s.kind==='shared-pantry'))expect(pantry.stock).toBeTypeOf('number');
        expect(idle.twistSymbols).toEqual(expect.arrayContaining([
          expect.objectContaining({kind:'shared-pantry',ingredient:'chicken'}),
          expect.objectContaining({kind:'shared-pantry',ingredient:'plates'}),
          expect.objectContaining({kind:'gold-order',stock:null}),
        ]));
      }
      if(name==='timber'){
        expect(idle.stationSymbols.map(s=>s.operation)).toEqual(expect.arrayContaining(['chop','rice','plating','serving','sink','bin']));
        expect(await page.locator('canvas').first().getAttribute('aria-description')).toContain('Cucumber');
        if(directory)await page.screenshot({path:join(directory,'idle.png')});
      }
      const requests:string[]=[];page.on('request',req=>requests.push(req.url()));
      await page.evaluate(()=>{(window as unknown as {fixture:Fixture}).fixture.aim(6);});
      const active=await read(page);
      expect(active.stationHints.map(h=>h.text)).toEqual(enabled?['Chop']:[]);
      if(directory)await page.screenshot({path:join(directory,name==='timber'?'facing-chop.png':name+'-station.png')});
      await page.evaluate(()=>{(window as unknown as {fixture:Fixture}).fixture.aim(2);});
      expect((await read(page)).stationHints).toEqual([]);
      expect(requests).toEqual([]);expect(errors).toEqual([]);
      if(name==='versus'){
        const tile=await page.evaluate(()=>(window as unknown as {fixture:Fixture}).fixture.behindCooker());
        const behind=await read(page), front=behind.fronts.find(entry=>entry.tile===tile);
        expect(front).toBeDefined();
        const cook=behind.sprites.filter(sprite=>sprite.cook==='a');
        expect(cook.length).toBeGreaterThan(0);
        expect(cook.every(sprite=>front && sprite.depth < front.depth)).toBe(true);
        expect(behind.fallbackStationTiles).toEqual([]);
        const capture=process.env.KAKI_SOUTHERN_COOKER_CAPTURE;
        if(capture)await page.screenshot({path:capture});
      }
      await page.close();
    }
  } finally {await browser.close();await server.close();}
},120000);
