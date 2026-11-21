import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

it('TR-064 TR-061 D-355 mounted picker badges settle during parent renders and exit fades', async () => {
  const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));
  const entry = path('./picker-motion.fixture.ts');
  const bundle = await build({ configFile: false, resolve: { alias: [{ find: /^preact$/, replacement: createRequire(import.meta.url).resolve('preact') }] }, build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } }, plugins: [{
    name: 'picker-motion', resolveId: id => id === entry ? id : undefined,
    load: id => id === entry ? `
      import {h,render,options} from 'preact';
      import {HostGameScreen} from '${path('./host-game-screen.tsx')}';
      import {createCookPicker} from '${path('../../../games/tabao-rush/host/cook-picker.ts')}';
      import {tabaoRush} from '${path('../../../games/tabao-rush/src/rules/game.ts')}';
      import {EMPTY_SETUP,createTick,STEP_MS,BUTTON} from '${path('../../../packages/platform/src/index.ts')}';
      const players=Array.from({length:3},(_,i)=>({id:'p'+(i+1),seat:i+1,name:'Cook '+(i+1),colour:'seat-'+(i+1)}));
      let state=tabaoRush.init(42,players,{},EMPTY_SETUP);
      const refs=new Set();
      const previous=options.vnode;
      options.vnode=node=>{previous?.(node);if(node.type==='div'&&typeof node.ref==='function')refs.add(node.ref);};
      const Screen={mount(root,props){const picker=createCookPicker(root,new Map());picker.update(props.view,1920,1080);return {ready:Promise.resolve(),update(props){picker.update(props.view,1920,1080);},destroy(){picker.destroy();}};}};
      function show(){render(h(HostGameScreen,{Screen,view:tabaoRush.publicView(state),width:1920,height:1080}),document.body);}
      function loop(){show();requestAnimationFrame(loop);}
      requestAnimationFrame(loop);
      window.input=(player,x,y,button=0)=>{state=tabaoRush.step(state,createTick({frames:new Map([[player,{axes:[x,y,0,0],held:button,pressed:button,released:0,age:0,seq:0}]])}),STEP_MS);show();};
      window.circle=1<<BUTTON.FACE_RIGHT;
      window.refCount=()=>refs.size;
    ` : undefined,
  }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw Error('bundle');
  const chunk = output.output.find(c => c.type === 'chunk'); if (!chunk) throw Error('chunk');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'no-preference' });
    for (const file of ['../../../packages/ui/tokens.css', '../../../games/tabao-rush/host/cook-picker.css']) {
      await page.addStyleTag({ content: await readFile(path(file), 'utf8') });
    }
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => document.querySelectorAll('.tr-cook-cursor:not([hidden])').length === 3);
    await page.waitForTimeout(300);
    const input = async (player: string, x = 0, y = 0, take = false) => page.evaluate(({player,x,y,take}) => {
      (Reflect.get(window,'input') as (p:string,x:number,y:number,b:number)=>void)(player,x,y,take ? Number(Reflect.get(window,'circle')) : 0);
    },{player,x,y,take});
    await input('p2',0,1); await input('p2'); await input('p2',1); await input('p2'); await input('p2',1);
    await page.waitForTimeout(300);
    const cursor = page.locator('.tr-cook-cursor').nth(1);
    expect(await cursor.getAttribute('data-held')).toBe('true');
    expect(await cursor.evaluate(n=>getComputedStyle(n).transitionDuration)).toBe('0s');
    expect(await cursor.locator('.tr-cook-seat').textContent()).toBe('2');
    await input('p2',0,0,true);
    expect(await page.locator('.tr-cook-card').nth(7).locator('.tr-cook-owner').textContent()).toBe('2');
    await input('p1',0,0,true); await input('p3',0,0,true);
    const picker = page.locator('.tr-cook-picker');
    // Synchronise to the real exit animation, then sample its midpoint without a timing race.
    await page.waitForFunction(() => document.querySelector('.tr-cook-picker')?.getAnimations().length === 1);
    const midpoint = await picker.evaluate(node => {
      const animation = node.getAnimations()[0]; if (!animation) throw Error('Missing exit');
      animation.pause();
      animation.currentTime = Number(animation.effect?.getComputedTiming().duration) / 2;
      const opacity = Number(getComputedStyle(node).opacity);
      animation.play(); return opacity;
    });
    expect(midpoint).toBeGreaterThan(0); expect(midpoint).toBeLessThan(1);
    await page.waitForTimeout(300);
    expect(await picker.evaluate(node => (node as HTMLElement).hidden)).toBe(true);
    expect(await page.locator('.tr-cook-owner:not([hidden])').allTextContents()).toEqual(['1','3','2']);
    expect(await page.locator('.tr-cook-seat').evaluateAll(nodes => nodes.every(n => getComputedStyle(n).opacity === '1'))).toBe(true);
    expect(await page.evaluate(() => document.getAnimations().some(animation => animation.pending))).toBe(false);
    // This also catches an unstable ref even if its parentNode guard still prevents appends.
    expect(await page.evaluate(() => (Reflect.get(window, 'refCount') as () => number)())).toBe(1);
  } finally { await browser.close(); }
}, 30000);
