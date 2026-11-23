import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';
it('TR-064 TR-061 D-355 phone status, stick, Circle/Cross and TV cursors',async()=>{
  const path=(p:string)=>fileURLToPath(new URL(p,import.meta.url));
  const entry=path('./picker-dom.fixture.ts');
  const bundle=await build({configFile:false,resolve:{alias:[{find:/^preact$/,replacement:createRequire(import.meta.url).resolve('preact')}]},build:{write:false,target:'esnext',lib:{entry,formats:['es']}},plugins:[{name:'picker-dom',resolveId:id=>id===entry?id:undefined,load:id=>id===entry?`
    import {h,render} from 'preact';
    import {LayoutEngine} from '${path('../../../packages/controller-kit/src/layout-renderer.ts')}';
    import {tabaoRush} from '${path('../../../games/tabao-rush/src/rules/game.ts')}';
    import {EMPTY_SETUP,createTick,BUTTON} from '${path('../../../packages/platform/src/index.ts')}';
    import {createCookPicker} from '${path('../../../games/tabao-rush/host/cook-picker.ts')}';
    const players=Array.from({length:8},(_,i)=>({id:'p'+(i+1),seat:i+1,name:'Cook '+(i+1),colour:'seat-'+(i+1)}));
    let state=tabaoRush.init(42,players,{},EMPTY_SETUP);
    import {ControllerShell} from '${path('../../../packages/controller-kit/src/shell.ts')}';
    window.phone=()=>{const layout=tabaoRush.controllerLayout(state,'p1');render(h(ControllerShell,{seat:1,name:'Cook 1',link:'connected',selectionRemote:true,heading:layout.controls[0].text},h(LayoutEngine,{layout:{...layout,controls:layout.controls.slice(1)},area:{width:innerWidth,height:innerHeight-89},viewport:{width:innerWidth,height:innerHeight},onOutput:()=>{}})),document.body);};
    window.take=()=>{state=tabaoRush.step(state,createTick({frames:new Map([['p1',{axes:[0,0,0,0],held:1<<BUTTON.FACE_RIGHT,pressed:1<<BUTTON.FACE_RIGHT,released:0,age:0,seq:0}]])}),1000/60);window.phone();};
    window.playTv=()=>{render(null,document.body); document.body.replaceChildren(); const picker=createCookPicker(document.body,new Map());picker.update({...tabaoRush.publicView(state),phase:'play'},innerWidth,innerHeight);};
    window.tv=()=>{render(null,document.body); const picker=createCookPicker(document.body,new Map());picker.update(tabaoRush.publicView(state),innerWidth,innerHeight);};
  `:undefined}]});
  const output=Array.isArray(bundle)?bundle[0]:bundle;
  if(!output || !('output' in output))throw Error('bundle');
  const chunk=output.output.find(c=>c.type==='chunk');if(!chunk)throw Error('chunk');
  const browser=await chromium.launch({headless:true});
  try {
    for(const [width,height] of [[390,844],[667,375],[844,390],[932,430],[1920,1080],[1280,720]] as const) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:width===844?'no-preference':'reduce'});
      for(const file of ['../../../packages/ui/tokens.css','../../../packages/controller-kit/src/layout.css','../../../packages/controller-kit/src/shell.css','../../../games/tabao-rush/host/cook-picker.css'])await page.addStyleTag({content:await readFile(path(file),'utf8')});
      await page.addStyleTag({content:'body { margin:0; }'});
      await page.addScriptTag({type:'module',content:chunk.code});
      await page.waitForFunction(()=>Reflect.has(window,'phone'));
      await page.evaluate(phone=>{(Reflect.get(window,phone?'phone':'tv') as ()=>void)();},width<1000);
      if(width<1000) {
        expect(await page.locator('.ka-layout-engine').getAttribute('data-fits')).toBe('true');
        expect(await page.locator('.ka-controller-heading').textContent()).toBe('Cap · ○ to take');
        expect(await page.locator('.ka-stick').count()).toBe(1);
        expect(await page.locator('.ka-layout-engine button').count()).toBe(4);
      expect(await page.locator('.ka-layout-engine button[aria-disabled="false"]').count()).toBe(2);
      for (const shape of ['circle','cross']) expect(await page.locator(`.ka-layout-engine button.ka-kit-${shape}`).getAttribute('aria-disabled')).toBe('false');
      for (const shape of ['square','triangle']) expect(await page.locator(`.ka-layout-engine button.ka-kit-${shape}`).getAttribute('aria-disabled')).toBe('true');
        expect(await page.locator('[data-part="circle"] button').count()).toBe(1);
        expect(await page.locator('[data-part="cross"] button').count()).toBe(1);
        expect(await page.locator('.ka-controller-play').isVisible()).toBe(true);
        expect(await page.locator('.ka-controller-portrait').isVisible()).toBe(false);
        await page.evaluate(()=>{(Reflect.get(window,'take') as ()=>void)();});
        expect(await page.locator('.ka-controller-heading').textContent()).toBe('Ready · × to release');

      } else {
        expect(await page.locator('.tr-cook-card').count()).toBe(8);
        expect(await page.locator('.tr-cook-cursor:not([hidden]) .tr-cook-seat').allTextContents()).toEqual(['1','2','3','4','5','6','7','8']);
      }
      expect(await page.locator(width<1000?'.ka-layout-part':'.tr-cook-card').evaluateAll(nodes=>nodes.every(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;}))).toBe(true);
      if(width>=1000) {
        await page.evaluate(()=>{(Reflect.get(window,'playTv') as ()=>void)();});
        expect(await page.locator('.tr-cook-picker').evaluate(n=>(n as HTMLElement).hidden)).toBe(true);
      }
      await page.close();
    }
  } finally {await browser.close();}
},30000);
