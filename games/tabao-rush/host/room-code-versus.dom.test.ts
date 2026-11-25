import { roomCodeVisibility } from '../../../tools/uat/room-code-visibility';
// C-71 / C-88 integrator regression; deliberately not run by Codex.
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import type { IncomingMessage, ServerResponse, Server } from 'node:http';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';
import { cardLayout, cardPosition } from './card-layout';
import { HUD_GOLD } from './content-bounds';
import { panelContentReservations } from './panels';
import { space } from '../../../packages/ui/src/scale';
import { ARENAS } from '../src/levels/arenas';

interface ReviewServer {
  middlewares: {use(path: string, callback: (request: IncomingMessage, response: ServerResponse, next: (error?: unknown) => void) => void): void};
  transformIndexHtml(path: string, html: string): Promise<string>;
  listen(): Promise<unknown>;
  close(): Promise<void>;
  httpServer: Server | null;
}

// One case per renderer detail and TV width keeps each well within the original 240 s harness
// timeout under a four-worker verify (a whole detail took ~170 s quiet and timed out under load).
// Every arena, width, seating and assertion is still covered; only the grouping changed.
const CASES = (['full', 'half'] as const).flatMap(detail => ([1920, 1280, 3840] as const).map(width => [detail, width] as const));
it.each(CASES)('TR-058 PLAT-002 PLAT-034 room code reserves versus chips, orders and future gold at every TV size and seating (%s detail, %ipx)', async (detail, width) => {
  const requireWeb = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const { createServer } = await import(pathToFileURL(requireWeb.resolve('vite')).href) as { createServer: (options: {configFile: false; root: string; resolve: {alias: {find: RegExp; replacement: string}[]}; server: {host: string; port: number}; plugins: {name: string; configureServer(dev: ReviewServer): void; transform?(code: string, id: string): string | undefined}[]}) => Promise<ReviewServer> };
  const server = await createServer({ configFile: false, root: fileURLToPath(new URL('../../../', import.meta.url)), resolve: {alias: [{find: /^preact$/, replacement: requireWeb.resolve('preact')}]}, server: { host: '127.0.0.1', port: 0 },
    plugins: [{ name: 'arena-bake-review', transform(code, id) {
      if (!id.endsWith('/games/tabao-rush/host/panels.ts')) return;
      return code.replace(/const trim\s*=\s*Array.from/, `  Reflect.set(window,'readGoldBox',()=>{if(!gold?.sprite.visible)return null;const b=gold.sprite.getBounds();return {x:b.x,y:b.y,width:b.width,height:b.height};});
  Reflect.set(window,'readScoreBoxes',()=>teamPanels.map(panel=>{const b=panel.sprite.getBounds();return {x:b.x,y:b.y,width:b.width,height:b.height};}));
  const trim=Array.from`);
    }, configureServer(dev) {
      dev.middlewares.use('/arena-bake-review', (_request, response, next) => {
        void dev.transformIndexHtml('/arena-bake-review', `<!doctype html><html><body style="margin:0">
        <main id="arena"></main><div id="code"></div><script type="module">
          import {createScreen} from '/games/tabao-rush/host/screen.ts';
          import {createRound} from '/games/tabao-rush/src/rules/game.ts';
          import {h,render} from 'preact';
          import {RoomCode} from '/apps/web/src/room-code.tsx';
          import {contentBoundsRegistration} from '/apps/web/src/room-code-measure.ts';
          const params=new URLSearchParams(location.search),arena=params.get('arena'),detail=params.get('detail');
          const count=Number(params.get('count'));
          const players=Array.from({length:count},(_,i)=>({id:String(i),name:String(i),seat:i+1,colour:'seat-'+(i+1),team:i%2}));
          const scale=innerWidth/1920;
          document.documentElement.style.setProperty('--screen-scale',String(scale));
          Object.assign(document.querySelector('main').style,{width:'1920px',height:'1080px',transform:'scale('+scale+')',transformOrigin:'top left'});
          const registration=contentBoundsRegistration();
          const game=createRound({versus:true,levelId:arena});
          const state=game.init(808,players,{}, {data:{},saved:null,teams:true});
          const view=game.publicView({...state,phase:'play'});
          const screen=await createScreen(document.querySelector('main'),{view,width:1920,height:1080,detail,contentBounds:registration.register},()=>false);

          Reflect.set(window,'offerGold',()=>screen.update({view:{...view,tick:1800,gold:{dish:'chicken-rice',nextAt:3600}},width:1920,height:1080,detail,contentBounds:registration.register}));
          const displays={get:()=>({gameId:'tabao-rush',Screen:()=>null,view}),subscribe:()=>()=>{}};
          render(h(RoomCode,{displays,codeGroups:['SXRM','D5MS'],joinLink:'http://localhost/play',playing:true}),document.querySelector('#code'));
          document.documentElement.dataset.ready='1';
        </script></body></html>`).then(html => { response.setHeader('Content-Type', 'text/html'); response.end(html); }).catch(next);
      });
    } }],
  });
  await server.listen();
  const browser = await chromium.launch({ headless: true });
  try {
    const address = server.httpServer?.address();
    if (!address || typeof address === 'string') throw new Error('No review server address');
    // ARENAS uses one-based IDs and supplies four spawn points per team.
    for (const { id: arena } of ARENAS) for (const count of [2,3,4,8]) {
      const page = await browser.newPage({ viewport: { width, height: width * 1080 / 1920 } });
      await page.emulateMedia({reducedMotion:'reduce'});
      const pageError = new Promise<never>((_resolve, reject) => {
        page.on('pageerror', error => {
          reject(new Error(`${arena}, ${String(width)}px, ${String(count)} players, ${detail}: ${error.message}`));
        });
      });
      try {
        await Promise.race([pageError, (async () => {
          await page.goto(`http://127.0.0.1:${String(address.port)}/arena-bake-review?arena=${arena}&count=${String(count)}&detail=${detail}`);
          for (const path of ['../../../packages/ui/tokens.css','../../../apps/web/src/style.css']) await page.addStyleTag({ content: await readFile(new URL(path, import.meta.url), 'utf8') });
          await page.waitForSelector('html[data-ready="1"]');
          const chip=page.locator('.room-code-chip:not([data-outgoing])');
          await chip.waitFor();
          await page.waitForTimeout(700);
          const probeStyle = await page.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
          try {
            expect(await page.evaluate(roomCodeVisibility)).toEqual({present:true,visible:true,uncovered:true,readable:true});
          } finally { await probeStyle.evaluate(node => node.parentNode?.removeChild(node)); }
          expect(await chip.getAttribute('data-fit')).toBe('fits');
          const code=await chip.boundingBox(); if(!code) throw Error('Missing room code');
          const teams=await page.evaluate(()=>{
            const scale=innerWidth/1920;
            const read=Reflect.get(window,'readScoreBoxes') as ()=>{x:number;y:number;width:number;height:number}[];
            return read().map(b=>({x:b.x*scale,y:b.y*scale,width:b.width*scale,height:b.height*scale}));
          });
          expect(teams).toHaveLength(2);
          for(const team of teams) expect(code.x < team.x+team.width && code.x+code.width > team.x && code.y < team.y+team.height && code.y+code.height > team.y).toBe(false);
          const scale=width/1920;
          const layout=cardLayout(true);
          const reservations=panelContentReservations(true,true);
          for(const kitchen of [0,1]) expect(reservations).toContainEqual({x:cardPosition(true,kitchen,0),y:layout.y,width:layout.width,height:layout.height});
          for(const box of reservations){
            const slot={x:box.x*scale,y:box.y*scale,width:box.width*scale,height:box.height*scale};
            expect(code.x<slot.x+slot.width+space[21]*scale&&code.x+code.width+space[21]*scale>slot.x&&code.y<slot.y+slot.height+space[21]*scale&&code.y+code.height+space[21]*scale>slot.y).toBe(false);
          }
          if (ARENAS.find(level=>level.id===arena)?.twists.some(twist=>twist.kind==='gold-order')) {
            await page.evaluate(()=>{ (Reflect.get(window,'offerGold') as ()=>void)(); });
            await page.waitForTimeout(700);
            const gold=await page.evaluate(()=>{
              const b=(Reflect.get(window,'readGoldBox') as ()=>{x:number;y:number;width:number;height:number}|null)();
              const scale=innerWidth/1920;
              return b && {x:b.x*scale,y:b.y*scale,width:b.width*scale,height:b.height*scale};
            });
            if(!gold) throw Error('Missing full-content gold plaque');
            expect(gold.width).toBeCloseTo(HUD_GOLD.width*scale);
            expect(gold.height).toBeCloseTo(89*scale);
            const gap=space[21]*scale;
            expect(code.x+code.width+gap<=gold.x || code.x>=gold.x+gold.width+gap || code.y+code.height+gap<=gold.y || code.y>=gold.y+gold.height+gap).toBe(true);
            expect(await chip.boundingBox()).toEqual(code);
          }
          const evidenceDir=process.env.KAKI_EVIDENCE_DIR;
          if(evidenceDir && width === 1920 && count === 8){await mkdir(evidenceDir,{recursive:true});await page.screenshot({path:join(evidenceDir,`${arena}-${detail}-1920.png`)});}
        })()]);
      } finally { await page.close(); }
    }
  } finally { await browser.close(); await server.close(); }
}, 240000);
