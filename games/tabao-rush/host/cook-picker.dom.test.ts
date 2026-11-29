import { loadFixtureFonts } from '../../../tools/uat/fixture-fonts';
// Batch UAT only. Do not run during the C-37a implementation round.
import { clockRoomCodeVisibility } from '../../../tools/uat/room-code-clock-visibility';
import { roomCodeVisibility } from '../../../tools/uat/room-code-visibility';
import { createRequire } from 'node:module';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, type Page } from 'playwright';
import { expect, it } from 'vitest';

async function buildFixture(fullScreen: boolean) {
  const requireWeb = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  interface BuildOutput { output: { type: string; code: string }[] }
  const { build } = await import(pathToFileURL(requireWeb.resolve('vite')).href) as { build: (config: unknown) => Promise<BuildOutput | BuildOutput[] | { close: () => void }> };
  const path = (value: string) => fileURLToPath(new URL(value, import.meta.url));
  const entry = path('./cook-picker.fixture.ts');
  const assetDir = path('../../../assets/dist/');
  const portraitFiles = (await readdir(assetDir)).filter(name=>/^portrait-(cap|uncle|auntie|makcik|bun|specs|turban|songkok)(-mask)?\./.test(name));
  const portraits = await Promise.all(portraitFiles.map(async name=>[name.slice(9,name.indexOf('.')),`data:image/webp;base64,${(await readFile(`${assetDir}/${name}`)).toString('base64')}`]));
  const bundle = await build({ configFile:false, resolve:{alias:[{find:/^preact$/,replacement:requireWeb.resolve('preact')}]}, build:{write:false,target:'esnext',lib:{entry,formats:['es']},rollupOptions:{output:{inlineDynamicImports:true}}},plugins:[{
    name:'cook-picker-fit',enforce:'pre',resolveId:(id:string)=>id===entry?id:undefined,load:(id:string)=>id===path('./assets.ts')?`export async function preload(){return {frames:new Map(),animations:new Map(),divisor:1,portraits:new Map(${JSON.stringify(portraits)}),destroy(){}}}`:id===entry?`
      import {h,render} from 'preact';
      import {ControllerShell} from '${path('../../../packages/controller-kit/src/shell.ts')}';
      import {LayoutEngine} from '${path('../../../packages/controller-kit/src/layout-renderer.ts')}';
      ${fullScreen ? `import {createScreen} from '${path('./screen.ts')}';` : `import {createCookPicker} from '${path('./cook-picker.ts')}';
      import {wokContentBounds} from '${path('./content-bounds.ts')}';`}
      import {tabaoRush} from '${path('../src/rules/game.ts')}';
      import {showsJoinAddress} from '${path('./join-address.ts')}';
      import {roomCodeScreenFixture} from '${path('../../../apps/web/src/room-code-test-fixture.ts')}';
      
      const code=roomCodeScreenFixture('tabao-rush',showsJoinAddress);
      const players=Array.from({length:8},(_,i)=>({id:'p'+i,seat:i+1,name:i===0?'Randy':'Player '+(i+1),colour:'seat-'+(i+1)}));
      const state=tabaoRush.init(808,players,{}, {data:{},saved:null,teams:false});
      const view={...tabaoRush.publicView(state),pickLeader:'p0',picks:state.picks.map((p,i)=>({...p,cursor:0,ready:i<3}))};
      const root=document.createElement('div');document.body.append(root);
      code.show('pick');await code.ready;
      ${fullScreen ? `const screen=await createScreen(root,{view,width:innerWidth,height:innerHeight,contentBounds:code.contentBounds},()=>false);` : `
      const picker=createCookPicker(root,new Map(${JSON.stringify(portraits)}));
      const measureContent=()=>wokContentBounds(root,innerWidth,innerHeight,()=>[],'pick');
      const screen={update(options){picker.update(options.view,options.width,options.height);code.contentBounds(measureContent);},destroy(){code.contentBounds(null);picker.destroy();}};`}
      window.renderFestival=()=>screen.update({view:{...view,festivalUnlocked:true,picks:view.picks.map(p=>({...p,cursor:15}))},width:innerWidth,height:innerHeight,contentBounds:code.contentBounds});
      window.renderReadyBot=()=>screen.update({view:{...view,players:view.players.map((p,i)=>({...p,bot:i===7})),picks:view.picks.map((p,i)=>({...p,head:i,ready:true}))},width:innerWidth,height:innerHeight,contentBounds:code.contentBounds});
      let count=8;
      window.renderTV=(next)=>{count=next;screen.update({view:{...view,players:view.players.slice(0,count),picks:view.picks.slice(0,count)},width:innerWidth,height:innerHeight,contentBounds:code.contentBounds});};
      window.addEventListener('resize',()=>window.renderTV(count));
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
  // Inline module injection has no URL from which to resolve sibling chunks.
  const chunks = output.output.filter(item=>item.type==='chunk');
  expect(chunks).toHaveLength(1);
  const chunk = chunks[0];
  if (!chunk) throw Error('No chunk');
  return {chunk, path};
}

it('TR-064 TR-061 D-355 option A fits TV safe margins with eight cursors, rail and reduced motion', async () => {
  const {chunk, path} = await buildFixture(false);
  const browser = await chromium.launch({headless:true});
  try {
    for (const [width,height] of [[1920,1080],[1280,720]] as const) {
      for (const colorScheme of ['light','dark'] as const) for (const reducedMotion of ['reduce','no-preference'] as const) {
        const page = await browser.newPage({viewport:{width,height},colorScheme,reducedMotion});
        for (const file of ['../../../packages/ui/tokens.css','./cook-picker.css','../../../apps/web/src/style.css','../../../apps/web/src/room-code.css']) await page.addStyleTag({content:await readFile(path(file),'utf8')});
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
        await assertStaticRoomCode(page);
        expect(await page.getByText('Randy · Cap · ✓ Ready',{exact:true}).count()).toBe(1);
        expect(await page.getByText('Player 4 · choosing',{exact:true}).count()).toBe(1);
        expect(await page.locator('.tr-cook-team').textContent()).toBe('↓ for Team size · 8 cooks');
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

/** PLAT-034: identical settled checks on the light picker and production screen. */
async function assertStaticRoomCode(page: Page) {
  await page.waitForFunction(() => {
    const chip = document.querySelector('.room-code-chip:not([data-outgoing])');
    return chip && getComputedStyle(chip).visibility === 'visible' && getComputedStyle(chip).opacity === '1';
  });
  const probeStyle = await page.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
  try {
    expect(await page.evaluate(roomCodeVisibility)).toEqual({present:true,visible:true,uncovered:true,readable:true});
  } finally { await probeStyle.evaluate(node => node.parentNode?.removeChild(node)); }
  expect(await page.locator('.room-code-chip:not([data-outgoing])').getAttribute('data-corner')).toBe('top-right');
  expect(await page.locator('.room-code-chip:not([data-outgoing])').getAttribute('data-fit')).toBe('fits');
  expect(await page.locator('.room-code-chip:not([data-outgoing]) > *').evaluateAll(nodes=>nodes.length===2 && nodes.every(node=>getComputedStyle(node).fontSize==='34px'))).toBe(true);
  expect(await page.locator('.room-code-chip:not([data-outgoing])').innerText()).toBe('ABCD EFGH\n127.0.0.1:6740/play');
  expect(await page.locator('.tr-cook-picker h1').evaluate(heading => {
    const ink = document.createRange();
    ink.selectNodeContents(heading);
    const hint = heading.nextElementSibling?.getBoundingClientRect();
    const grid = document.querySelector('.tr-cook-grid')?.getBoundingClientRect();
    return ink.getClientRects().length === 1 && !!hint && !!grid &&
      ink.getBoundingClientRect().right <= hint.left && hint.bottom <= grid.top;
  })).toBe(true);
  // PLAT-034 full room-code footprint must stay clear of every visible picker part.
  expect(await page.locator('.tr-cook-picker header, .tr-cook-card, .tr-cook-rail, .tr-cook-team').evaluateAll(nodes=>nodes.every(node=>{
    const b=node.getBoundingClientRect(),s=innerWidth/1920;
    const chip={left:1399*s,right:1865*s,top:55*s,bottom:199*s};
    return b.right<=chip.left || b.left>=chip.right || b.bottom<=chip.top || b.top>=chip.bottom;
  }))).toBe(true);
  expect(await page.locator('.tr-cook-picker h1, .tr-cook-hint, .tr-cook-team').evaluateAll(nodes => {
    const chip = document.querySelector('.room-code-chip:not([data-outgoing])')?.getBoundingClientRect();
    if (!chip) return false;
    const gap = 21 * innerWidth / 1920;
    return nodes.every(node => { const b = node.getBoundingClientRect(); return b.right + gap <= chip.left || chip.right + gap <= b.left || b.bottom + gap <= chip.top || chip.bottom + gap <= b.top; });
  })).toBe(true);
}

it('PLAT-034 cook picker room code survives a live resize through createScreen', async () => {
  const {chunk, path} = await buildFixture(true);
  const browser = await chromium.launch({headless:true});
  try {
    for (const [width,height] of [[1920,1080],[1280,720]] as const) {
      const page = await browser.newPage({viewport:{width,height},colorScheme:'light',reducedMotion:'no-preference'});
      try {
        await loadFixtureFonts(page);
        // Install before startup, but let time run normally until the screen has settled.
        await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
        for (const file of ['../../../packages/ui/tokens.css','./cook-picker.css','../../../apps/web/src/style.css','../../../apps/web/src/room-code.css']) await page.addStyleTag({content:await readFile(path(file),'utf8')});
        await page.addStyleTag({content:'body {margin:0;}'});
        await page.addScriptTag({type:'module',content:chunk.code});
        await page.waitForSelector('.tr-cook-card');
        await assertStaticRoomCode(page);
        const resizeProbeStyle = await page.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
        try {
          // Only this heavy createScreen test uses clock steps. Lighter pages and
          // UAT hosts keep sampleRoomCodeResize's shared wall-clock sampler.
          // pauseAt freezes timers/rAF/performance; runFor fires every due callback,
          // unlike fastForward, which fires each due timer at most once.
          await page.clock.pauseAt(new Date('2026-01-02T00:00:00Z'));
          await page.evaluate(() => {
            Reflect.set(window, 'cookPickerResize', new Promise<void>(resolve => {
              window.addEventListener('resize', () => { resolve(); }, {once:true});
            }));
          });
          await page.setViewportSize(width === 1920 ? {width:1280,height:720} : {width:1920,height:1080});
          await page.evaluate(() => Reflect.get(window, 'cookPickerResize') as Promise<void>);
          const start = await page.evaluate(() => performance.now());
          let checkedBefore300 = 0;
          // 16 ms steps through 368, then the final 8 ms reaches 376 without
          // allowing the 377 ms settled pass to conceal a resize regression.
          for (let elapsed = 0, step = 0; elapsed < 376;) {
            const increment = Math.min(16, 376 - elapsed);
            await page.clock.runFor(increment);
            elapsed += increment;
            step++;
            // The shared rule exempts two frames for the sibling screen commit.
            if (step <= 2) continue;
            // The paused document timeline can leave WAAPI at frame zero.
            // Require a readable live chip or its opaque, matching crossfade clone.
            expect(await page.evaluate(() => performance.now()) - start).toBe(elapsed);
            const visibility = await page.evaluate(clockRoomCodeVisibility);
            expect(visibility, `resize step ${String(step)} at ${String(elapsed)} ms`).toMatchObject({present:true,visible:true,uncovered:true});
            if (elapsed < 300) checkedBefore300++;
          }
          expect(checkedBefore300).toBeGreaterThanOrEqual(3);
          // Advance beyond duration.slow (377 ms), including fade cleanup timers,
          // before repeating every existing settled room-code assertion below.
          await page.clock.runFor(377);
        } finally { await resizeProbeStyle.evaluate(node => node.parentNode?.removeChild(node)); }
        await assertStaticRoomCode(page);
      } finally { await page.close(); }
    }
  } finally { await browser.close(); }
}, 60000);

// X-39: integrator runs this browser check after the parallel rounds are combined.
it('TR-064 D-489 Bot 8 Songkok keeps the tick and Ready on one line at full type size', async () => {
  const {chunk, path} = await buildFixture(false);
  const browser = await chromium.launch({headless:true});
  try {
    for (const [width,height] of [[1920,1080],[1280,720]] as const) {
      const page = await browser.newPage({viewport:{width,height}});
      for (const file of ['../../../packages/ui/tokens.css','./cook-picker.css','../../../apps/web/src/style.css','../../../apps/web/src/room-code.css']) await page.addStyleTag({content:await readFile(path(file),'utf8')});
      await page.addStyleTag({content:'body {margin:0;}'});
      await page.addScriptTag({type:'module',content:chunk.code});
      await page.waitForFunction(()=> 'renderReadyBot' in window);
      await page.evaluate(()=> { (window as unknown as {renderReadyBot:()=>void}).renderReadyBot(); });
      const status = page.locator('.tr-cook-person > span:last-child').last();
      expect(await status.textContent()).toBe('Bot 8 · Songkok · ✓ Ready');
      expect(await status.textContent()).toContain(' · ✓ Ready');
      expect(await page.locator('.tr-cook-person').count()).toBe(8);
      expect(await page.locator('.tr-cook-card, .tr-cook-person, .tr-cook-team, .tr-cook-cursor .tr-cook-seat').evaluateAll(nodes=>nodes.filter(node=>{
        const b=node.getBoundingClientRect(),scale=innerWidth/1920;
        // An element that is not rendered (no cursor once every seat is ready) has no box to place.
        if(b.width===0&&b.height===0)return false;
        return !(b.left>=55*scale-0.01 && b.top>=55*scale-0.01 && b.right<=innerWidth-55*scale+0.01 && b.bottom<=innerHeight-55*scale+0.01);
      }).map(node=>{const b=node.getBoundingClientRect();return `${String(node.getAttribute('class'))} "${node.textContent.slice(0,40)}" ${[b.left,b.top,b.right,b.bottom].map(v=>v.toFixed(1)).join(',')} in ${String(innerWidth)}x${String(innerHeight)}`;})),'elements outside the 55 px safe margin').toEqual([]);
      const ink = await status.evaluate(element=>{
        const text=element.querySelector('.tr-cook-status')?.firstChild;
        if(!text?.textContent)throw Error('Missing ready status');
        const start=text.textContent.indexOf('✓');
        const tick=document.createRange();tick.setStart(text,start);tick.setEnd(text,start+1);
        const ready=document.createRange();ready.setStart(text,start+2);ready.setEnd(text,start+7);
        return {tick:tick.getClientRects()[0]?.top ?? NaN,ready:ready.getClientRects()[0]?.top ?? NaN,size:Number.parseFloat(getComputedStyle(element).fontSize)};
      });
      expect(Math.abs(ink.tick - ink.ready)).toBeLessThanOrEqual(0.5);
      expect(ink.size).toBeGreaterThanOrEqual(34);
      await page.close();
    }
  } finally {await browser.close();}
}, 120000);

it('keeps eight cursors inside a shared festival card at HD and full HD', async () => {
  const { chunk, path } = await buildFixture(false);
  const browser = await chromium.launch();
  try {
    for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      for (const file of ['../../../packages/ui/tokens.css', './cook-picker.css', '../../../apps/web/src/style.css', '../../../apps/web/src/room-code.css']) {
        await page.addStyleTag({ content: await readFile(path(file), 'utf8') });
      }
      await page.addScriptTag({ type: 'module', content: chunk.code });
      await page.waitForSelector('.tr-cook-card');
      await page.evaluate(() => { (Reflect.get(window, 'renderFestival') as () => void)(); });
      const cards = page.locator('.tr-cook-card');
      expect(await cards.count()).toBe(16);
      const card = await cards.last().boundingBox();
      if (!card) throw new Error('Missing festival card');
      const badges = await page.locator('.tr-cook-cursor:not([hidden]) .tr-cook-seat').evaluateAll(nodes =>
        nodes.map(n => { const b = n.getBoundingClientRect(); return { x: b.x, y: b.y, right: b.right, bottom: b.bottom }; }));
      expect(badges).toHaveLength(8);
      for (const [i, b] of badges.entries()) {
        expect(b.x).toBeGreaterThanOrEqual(card.x);
        expect(b.y).toBeGreaterThanOrEqual(card.y);
        expect(b.right).toBeLessThanOrEqual(card.x + card.width);
        expect(b.bottom).toBeLessThanOrEqual(card.y + card.height);
        expect(badges.slice(i + 1).every(c => c.x >= b.right || c.y >= b.bottom)).toBe(true);
      }
      await page.close();
    }
  } finally { await browser.close(); }
});
