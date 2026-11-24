// Batch UAT only. Do not run during the C-37a implementation round.
import { createRequire } from 'node:module';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

it('TR-064 TR-061 D-355 option A fits TV safe margins with eight cursors, rail and reduced motion', async () => {
  const requireWeb = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  interface BuildOutput { output: { type: string; code: string }[] }
  const { build } = await import(pathToFileURL(requireWeb.resolve('vite')).href) as { build: (config: unknown) => Promise<BuildOutput | BuildOutput[] | { close: () => void }> };
  const path = (value: string) => fileURLToPath(new URL(value, import.meta.url));
  const entry = path('./cook-picker.fixture.ts');
  const assetDir = path('../../../assets/dist/');
  const portraitFiles = (await readdir(assetDir)).filter(name=>/^portrait-(cap|uncle|auntie|makcik|bun|specs|turban|songkok)(-mask)?\./.test(name));
  const portraits = await Promise.all(portraitFiles.map(async name=>[name.slice(9,name.indexOf('.')),`data:image/webp;base64,${(await readFile(`${assetDir}/${name}`)).toString('base64')}`]));
  const bundle = await build({ configFile:false, resolve:{alias:[{find:/^preact$/,replacement:createRequire(import.meta.url).resolve('preact')}]}, build:{write:false,target:'esnext',lib:{entry,formats:['es']}},plugins:[{
    name:'cook-picker-fit',resolveId:(id:string)=>id===entry?id:undefined,load:(id:string)=>id===entry?`
      import {h,render} from 'preact';
      import {ControllerShell} from '${path('../../../packages/controller-kit/src/shell.ts')}';
      import {LayoutEngine} from '${path('../../../packages/controller-kit/src/layout-renderer.ts')}';
      import {createCookPicker} from '${path('./cook-picker.ts')}';
      import {tabaoRush} from '${path('../src/rules/game.ts')}';
      const players=Array.from({length:8},(_,i)=>({id:'p'+i,seat:i+1,name:i===0?'Randy':'Player '+(i+1),colour:'seat-'+(i+1)}));
      const state=tabaoRush.init(808,players,{}, {data:{},saved:null,teams:false});
      const view={...tabaoRush.publicView(state),pickLeader:'p0',picks:state.picks.map((p,i)=>({...p,cursor:0,ready:i<3}))};
      const screen=createCookPicker(document.body,new Map(${JSON.stringify(portraits)}));
      window.renderTV=(count)=>screen.update({...view,players:view.players.slice(0,count),picks:view.picks.slice(0,count)},innerWidth,innerHeight);
      window.renderTV(8);
      window.renderPhone=()=>{
        screen.destroy();
        const layout=tabaoRush.controllerLayout(state,'p7');
        const heading=layout.controls.find(c=>c.id==='header-heading').text;
        render(h('div',{class:'phone-game-page','data-console-controls':'true'},h(ControllerShell,{seat:8,name:'Player 8',link:'connected',heading,selectionRemote:true},h(LayoutEngine,{layout,privateView:null,isLeader:false,area:{width:innerWidth,height:innerHeight-89},viewport:{width:innerWidth,height:innerHeight},onOutput:()=>{}}))),document.body);
      };
    `:undefined,
  }] });
  const output = Array.isArray(bundle)?bundle[0]:bundle;
  if (!output || !('output' in output)) throw Error('No bundle');
  const chunk = output.output.find(item=>item.type==='chunk');
  if (!chunk) throw Error('No chunk');
  const browser = await chromium.launch({headless:true});
  try {
    for (const [width,height] of [[1920,1080],[1280,720]] as const) {
      for (const colorScheme of ['light','dark'] as const) for (const reducedMotion of ['reduce','no-preference'] as const) {
        const page = await browser.newPage({viewport:{width,height},colorScheme,reducedMotion});
        for (const file of ['../../../packages/ui/tokens.css','./cook-picker.css']) await page.addStyleTag({content:await readFile(path(file),'utf8')});
        await page.addStyleTag({content:'body {margin:0;}'});
        await page.addScriptTag({type:'module',content:chunk.code});
        await page.waitForSelector('.tr-cook-card');
        expect(await page.locator('.tr-cook-card').count()).toBe(8);
        expect(await page.locator('.tr-cook-person').count()).toBe(8);
        expect(await page.locator('.tr-cook-cursor .tr-cook-seat').count()).toBe(8);
        expect(await page.getByText('✓ Taken · Seat 1',{exact:true}).count()).toBe(1);
        expect(await page.locator('.tr-cook-card, .tr-cook-person, .tr-cook-team, .tr-cook-cursor .tr-cook-seat').evaluateAll(nodes=>nodes.every(node=>{
          const b=node.getBoundingClientRect(),scale=innerWidth/1920;
          return b.left>=55*scale-0.01 && b.top>=55*scale-0.01 && b.right<=innerWidth-55*scale+0.01 && b.bottom<=innerHeight-55*scale+0.01;
        }))).toBe(true);
        expect(await page.locator('.tr-cook-card strong').evaluateAll(nodes => nodes.every(node => {
          const parent = node.closest('.tr-cook-card');
          const card = parent?.getBoundingClientRect();
          const portrait = parent?.querySelector('.tr-cook-art')?.getBoundingClientRect();
          const r = document.createRange(); r.selectNodeContents(node);
          const ink = r.getBoundingClientRect(), scale = innerWidth / 1920;
          return card && portrait && ink.left >= card.left + 13 * scale && ink.right <= card.left + (144 + 34) * scale && ink.right + 5 * scale <= portrait.left && ink.bottom <= card.top + 50 * scale && ink.bottom + 5 * scale <= card.top + 50 * scale;
        }))).toBe(true);
        expect(await page.locator('.tr-cook-picker h1').evaluate(node => {
          const parent = node.parentElement;
          if (!parent) throw Error('Missing cook header');
          const box = node.getBoundingClientRect(), header = parent.getBoundingClientRect();
          const column = parseFloat(getComputedStyle(parent).gridTemplateColumns.split(' ')[0] ?? '0') * innerWidth / 1920;
          // computed gridTemplateColumns is rounded to 3 decimals; 0.01 px matches this file's other bounds (integrator, X-28).
          return box.bottom <= header.top + 144 * innerWidth / 1920 && box.right <= header.left + column + 0.01 && node.scrollWidth <= node.clientWidth;
        })).toBe(true);
        // PLAT-034 full room-code footprint must stay clear of every visible picker part.
        expect(await page.locator('.tr-cook-picker header, .tr-cook-card, .tr-cook-rail, .tr-cook-team').evaluateAll(nodes=>nodes.every(node=>{
          const b=node.getBoundingClientRect(),s=innerWidth/1920;
          const chip={left:1399*s,right:1865*s,top:55*s,bottom:199*s};
          return b.right<=chip.left || b.left>=chip.right || b.bottom<=chip.top || b.top>=chip.bottom;
        }))).toBe(true);
        expect(await page.getByText('Randy · Cap · ✓ Ready',{exact:true}).count()).toBe(1);
        expect(await page.getByText('Player 4 · choosing',{exact:true}).count()).toBe(1);
        expect(await page.locator('.tr-cook-team').textContent()).toBe('Leader: ↓ for Team size · 8 cooks');
        expect(await page.locator('.tr-cook-card[data-taken="true"] img, .tr-cook-card[data-taken="true"] .tr-cook-apron').evaluateAll(nodes=>nodes.every(node=>getComputedStyle(node).opacity==='1'))).toBe(true);
        expect(await page.locator('.tr-cook-owner:not([hidden])').count()).toBe(3);
        expect(await page.locator('.tr-cook-art').evaluateAll(nodes=>nodes.every(node=>{
          const card=node.parentElement;
          return card !== null && node.getBoundingClientRect().height >= (innerWidth === 1920 ? 233 : 155);
        }))).toBe(true);
        for (const count of [1,4,8]) {
          await page.evaluate(count=>{ (Reflect.get(window,'renderTV') as (count:number)=>void)(count); },count);
          // Measure settled positions: cursor moves tween for 233 ms without reduced motion.
          await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>undefined))));
          const badges = page.locator('.tr-cook-cursor:not([hidden]) .tr-cook-seat');
          expect(await badges.count()).toBe(count);
          const boxes = await badges.evaluateAll(nodes=>nodes.map(node=>{
            const r=node.getBoundingClientRect(),style=getComputedStyle(node),outline=Math.max(0,parseFloat(style.outlineWidth)+parseFloat(style.outlineOffset))*innerWidth/1920;
            return {x:r.x,y:r.y,w:r.width,h:r.height,outline};
          }));
          const portrait = await page.locator('.tr-cook-art').first().boundingBox();
          const card = await page.locator('.tr-cook-card').first().boundingBox();
          if (!portrait || !card) throw Error('Missing portrait or card box');
          expect(portrait.height).toBeGreaterThanOrEqual(width === 1920 ? 233 : 155);
          for (const [index, box] of boxes.entries()) {
            expect(box.x - (boxes[0]?.x ?? 0)).toBeCloseTo((index % 2) * (55 + 13) * width / 1920, 1);
            expect(box.y - (boxes[0]?.y ?? 0)).toBeCloseTo(Math.floor(index / 2) * (55 + 5) * width / 1920, 1);
          }
          for (const [i,a] of boxes.entries()) {
            expect(a.w).toBeCloseTo(55 * width / 1920, 1);
            const previous = boxes[i-1];
            if (previous && i % 2 === 1) expect(a.x - (previous.x + previous.w)).toBeCloseTo(13 * width / 1920, 1);
            expect(a.x+a.w<=portrait.x || portrait.x+portrait.width<=a.x || a.y+a.h<=portrait.y || portrait.y+portrait.height<=a.y).toBe(true);
            expect(a.x-a.outline>=card.x && a.y-a.outline>=card.y && a.x+a.w+a.outline<=card.x+card.width && a.y+a.h+a.outline<=card.y+card.height).toBe(true);
            for (const b of boxes.slice(i+1)) expect(a.x+a.w<=b.x || b.x+b.w<=a.x || a.y+a.h<=b.y || b.y+b.h<=a.y).toBe(true);
          }
        }
        expect(await page.locator('.tr-cook-cursor').first().evaluate(node=>getComputedStyle(node).transitionDuration)).toBe(reducedMotion==='reduce'?'0s':'0.233s');
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight)).toBe(true);
        await page.close();
      }
    }
    for (const [width,height] of [[390,844],[667,375],[844,390]] as const) {
      const page = await browser.newPage({viewport:{width,height}});
      for (const file of ['../../../packages/ui/tokens.css','../../../packages/controller-kit/src/shell.css','../../../packages/controller-kit/src/layout.css','../../../apps/web/src/phone.css']) await page.addStyleTag({content:await readFile(path(file),'utf8')});
      await page.addStyleTag({content:'body {margin:0;}'});
      await page.addScriptTag({type:'module',content:chunk.code});
      await page.waitForFunction(()=>Reflect.has(window,'renderPhone'));
      await page.evaluate(()=>{ (Reflect.get(window,'renderPhone') as ()=>void)(); });
      expect(await page.locator('.ka-layout-engine').getAttribute('data-fits')).toBe('true');
      expect(await page.locator('.ka-controller-play').isVisible()).toBe(true);
      expect(await page.locator('.ka-controller-portrait').isVisible()).toBe(false);
      expect(await page.getByText('Songkok · ○ to take',{exact:true}).count()).toBe(1);
      expect(await page.locator('.ka-controller-heading').evaluate(node=>node.scrollWidth<=node.clientWidth)).toBe(true);
      expect(await page.locator('.ka-layout-engine button').count()).toBe(4);
      expect(await page.locator('.ka-layout-engine button[aria-disabled="false"]').count()).toBe(2);
      for (const shape of ['circle','cross']) expect(await page.locator(`.ka-layout-engine button.ka-kit-${shape}`).getAttribute('aria-disabled')).toBe('false');
      for (const shape of ['square','triangle']) expect(await page.locator(`.ka-layout-engine button.ka-kit-${shape}`).getAttribute('aria-disabled')).toBe('true');
      await page.close();
    }
  } finally { await browser.close(); }
}, 60000);
