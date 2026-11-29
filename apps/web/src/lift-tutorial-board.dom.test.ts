import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

it('LL-004 keeps the TV guide readable in eight-player races, follows the current reader, and restores the HUD',async()=>{
  const path=(p:string)=>fileURLToPath(new URL(p,import.meta.url));
  const entry=path('./lift-tutorial-board.fixture.ts');
  const built=await build({configFile:false,plugins:[{
    name:'lift-tutorial-fixture',resolveId:id=>id===entry?entry:undefined,
    load(id){
      if(id===entry) return `
        import { LiftScreen } from './games/lift-lobby/host';
        import { initLift } from './games/lift-lobby/src/rules';
        const players=Array.from({length:8},(_,i)=>({id:'p'+(i+1),name:'Mover '+(i+1),seat:i+1,team:i%4,colour:'seat-1'}));
        let screen;
        window.showGuide=async(job,page,local)=>{
          const view=initLift(players,{stage:job},true,{});
          if(page!==null) view.tutorial=players.map((p,i)=>({...p,page:i===1?page:0,done:i===0,online:i!==7}));
          const opts={width:innerWidth,height:innerHeight,view,localSeat:local,localDevice:'keyboard'};
          if(!screen) {screen=LiftScreen.mount(document.body,opts);await screen.ready;}
          else screen.update(opts);
        };`;
      // A real WebGL course is already covered by the paired UAT. Keep this check on the TV chrome.
      if(id===path('./games/lift-lobby/host/artwork.ts')) return `
        export const art={cell:{h:256},furnitureDirections:8,furnitureRows:{}};
        const sprite={src:'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=',height:256};
        export const prepareArt=async()=>({receipt:sprite,furniture:sprite,venueCargo:sprite});`;
      if(id===path('./games/lift-lobby/host/scene.ts')) return 'export const roomRasterWidth=()=>960; export const makeScene=()=>Object.assign(()=>{}, {dispose(){}});';
      return undefined;
    },
  }],build:{write:false,lib:{entry,formats:['es']},rolldownOptions:{output:{codeSplitting:false}}}});
  const bundle=Array.isArray(built)?built[0]:built;
  if(!bundle || !('output' in bundle)) throw Error('Missing tutorial test bundle');
  const script=bundle.output.find(f=>f.type==='chunk');
  if(!script)throw Error('Missing tutorial test script');
  const browser=await chromium.launch();
  try{
    const tab=await browser.newPage();
    await tab.addStyleTag({content:await readFile(path('../../../packages/ui/tokens.css'),'utf8')});
    for(const asset of bundle.output) if(asset.type==='asset' && asset.fileName.endsWith('.css')) await tab.addStyleTag({content:String(asset.source)});
    await tab.addScriptTag({type:'module',content:script.code});
    await tab.waitForFunction(()=>Reflect.has(window,'showGuide'));
    const show=(stage:number,page:number|null,local?:number)=>tab.evaluate(([stage,page,local])=>{
      const paint=Reflect.get(window,'showGuide') as (job:number,page:number|null,local?:number)=>Promise<void>;
      return paint(stage,page,local);
    },[stage,page,local] as const);
    const guide=tab.getByRole('region',{name:'Job tutorial'});
    for(const [width,height] of [[1280,720],[1920,1080]] as const){
      await tab.setViewportSize({width,height});await show(7,1);
      expect(await guide.getAttribute('data-reader-seat')).toBe('2');
      expect(await guide.getByRole('heading',{name:'Lightning discharge'}).isVisible()).toBe(true);
      expect(await guide.locator('li').count()).toBe(8);
      expect(await guide.locator('li').last().innerText()).toContain('Offline');
      expect(await guide.locator('img').evaluate(async img=>{if(!(img instanceof HTMLImageElement)) return 0; await img.decode();return img.naturalWidth;})).toBeGreaterThan(300);
      expect(await tab.locator('.ll-header').isVisible()).toBe(false);
      expect(await guide.evaluate(el=>Array.from(el.querySelectorAll('p,li,img,h1,h2')).every(node=>{
        const r=node.getBoundingClientRect();
        return r.x>=0 && r.y>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1;
      }))).toBe(true);
    }
    await show(10,2,2);
    expect(await guide.getByRole('heading',{name:/crockery chest/}).isVisible()).toBe(true);
    expect(await guide.innerText()).toContain('R Skip tutorial');
    await show(10,2,3);
    expect(await guide.getAttribute('data-reader-seat')).toBe('3');
    expect(await guide.getAttribute('data-page')).toBe('0');
    await show(10,2);
    expect(await guide.innerText()).toContain('△ Skip tutorial');
    await show(10,3);
    expect(await guide.locator('.ll-guide-chapter').textContent()).toContain('Bonus dispatch');
    expect(await guide.locator('img').getAttribute('alt')).toContain('dispatch equipment');
    expect(await guide.innerText()).toContain('150');
    await show(10,null);
    expect(await guide.count()).toBe(0);
    expect(await tab.locator('.ll-header').isVisible()).toBe(true);
  }finally{await browser.close();}
},60000);
