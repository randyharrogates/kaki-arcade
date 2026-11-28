#!/usr/bin/env node
// TR-058 / NFR-A11Y: integrator-only rendered board; never invoked by the Node checks.
import '../uat/register.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile, open } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { chromium } from 'playwright';
const { Harness } = await import('../uat/harness.js');
const { tvAction, remotePress, pickGame } = await import('../uat/tv-select.js');
const { readyPhones, enterLevelPlay } = await import('../uat/cook-picker.js');
const { joinPhones, chooseLevel, stick, view } = await import('../../uat/slices/T-17-one-level.mjs');
const { withClockPaused } = await import('../uat/helpers.js');
const { floorRoute } = await import('../uat/walk.js');
const { floorTags, floorTagRun, plaqueFillRect } = await import('../../games/tabao-rush/host/floor-tags');
const { plaqueTypeLayout } = await import('../../games/tabao-rush/host/type-layout');
const { kitchenFit } = await import('../../games/tabao-rush/host/content-bounds');
const { PLAQUE_Y } = await import('../../games/tabao-rush/host/plaque-layout');
const { TILE, DEPTH } = await import('../../games/tabao-rush/host/model');
const { setTimeout: networkYield } = await import('node:timers/promises');
const { roomCreationPacer } = await import('../uat/wok-coverage.js');
assert.ok(process.env.X29_OUT, 'X29_OUT must name an external output directory');
const output = resolve(process.env.X29_OUT);
const fromRepo = relative(resolve('.'), output);
assert.ok(fromRepo.startsWith('../'), 'X29_OUT must be outside the repository');
await mkdir(output, { recursive: true });
const portLog = await readFile('/tmp/claude-502-X-29-wt.log', 'utf8');
const ports = /web=(\d+) signal=(\d+)/.exec(portLog);
assert.ok(ports, 'Missing assigned worktree ports');
const webPort = ports[1]; const signalPort = ports[2];
assert.ok(webPort && signalPort);
const base = `http://127.0.0.1:${webPort}`;
const log = await open(resolve(output, 'dev.log'), 'w');
const server = spawn(process.execPath, ['tools/dev.mjs'], { env: { ...process.env, KAKI_HOST: '127.0.0.1', KAKI_PORT_WEB: webPort, KAKI_PORT_SIGNAL: signalPort }, stdio: ['ignore', log.fd, log.fd] });
const serverState = { error: /** @type {Error | undefined} */ (undefined) };
server.on('error', error => { serverState.error = error; });
let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    if (serverState.error) throw serverState.error;
    assert.equal(server.exitCode, null, 'Own dev server exited (ports may be occupied)');
    try { ready = (await fetch(base)).ok && (await fetch(`http://127.0.0.1:${signalPort}/`)).status > 0; } catch { ready = false; /* web or pairing server starting */ }
    if (ready) break;
    await new Promise(r => setTimeout(r, 500));
  }
  assert.ok(ready, 'Own dev server failed to start');
  browser = await chromium.launch({ headless: true });
  const pace = roomCreationPacer();
  const captures = [];

  for (const arena of [1,2,3,0]) {
    let delay = 0; while ((delay = pace(performance.now())) > 0) await new Promise(r => setTimeout(r, delay));
    const contexts = browser.contexts().length;
    const unavailable = () => Promise.reject(new Error('Capture owns its dev server; no harness resets'));
    const h = new Harness(browser, base, output, 'X-29', 2, { startSignal: unavailable, stopSignal: unavailable, resetSignal: unavailable });
    try {
      await h.init();
      await h.createRoom();
      const phones=await joinPhones(h,2),leader=phones[0];assert.ok(leader);
      await pickGame(h,leader,'tabao-rush');
      if(arena)await tvAction(h,leader,'Teams');
      await tvAction(h,leader,'Start');
      if(arena){
        await h.host.getByRole('main',{name:'Team setup',exact:true}).waitFor();
        await remotePress(h,leader,'Circle',()=>h.host.getByRole('region',{name:'Pick a level'}).isVisible(),'Start balanced teams',{expect:'group'});
      }
      await chooseLevel(h,leader,arena?'arena-'+String(arena):0);
      await readyPhones(phones,h.host);await enterLevelPlay(phones,h.host);
      await h.host.locator('canvas[aria-label="Wok the Fudge kitchen"]').waitFor();
      for(const [width,height] of /** @type {[number,number][]} */ ([[1920,1080],[1280,720]])){
        await h.host.setViewportSize({width,height});await h.settleAnimations();
        await h.host.evaluate(async()=>{await document.fonts.ready;});
        const path=`${arena?'arena-'+String(arena):'coop'}-${String(width)}.png`;
        await h.host.screenshot({path:resolve(output,path)});
        const entry={arena,width,path};captures.push(entry);
      }
      if(arena===1||arena===2){
        await h.host.setViewportSize({width:1920,height:1080});
        await withClockPaused(h.host,async()=>{
          const snapshot=await view(h.host),cook=snapshot.cooks[0];assert.ok(cook);
          const twist=snapshot.level.twists?.find(t=>t.kind===(arena===1?'shared-pantry':'trade-across'));assert.ok(twist);
          const tile=twist.tiles?.find(t=>floorTagRun(snapshot.level,t)?.first===t);assert.notEqual(tile,undefined);
          assert.ok(tile!==undefined);
          const size=plaqueTypeLayout(kitchenFit(snapshot.level.width,snapshot.level.height,true).scale).size;
          const tag=floorTags(snapshot.level,tile,size).find(t=>t.x<0);assert.ok(tag,'Missing left middle tag');
          const fill=plaqueFillRect(tag,PLAQUE_Y);
          const goal={x:tile%snapshot.level.width+(fill.x+fill.width/2)/TILE,y:Math.floor(tile/snapshot.level.width)+(fill.y+fill.height/2)/(TILE*DEPTH)};
          const goalTile=Math.floor(goal.y)*snapshot.level.width+Math.floor(goal.x);
          const route=floorRoute(snapshot.level,cook,goalTile);
          const points=route.map(t=>({x:t%snapshot.level.width+.5,y:Math.floor(t/snapshot.level.width)+.5}));points.push(goal);
          for(const point of points){
            let arrived=false;
            for(let attempt=0;attempt<160;attempt++){
              const current=(await view(h.host)).cooks.find(c=>c.id===cook.id);assert.ok(current);
              const dx=point.x-current.x,dy=point.y-current.y,distance=Math.hypot(dx,dy);
              if(distance<.15){arrived=true;break;}
              const magnitude=Math.min(1,Math.max(.25,distance));
              await stick(leader,dx/distance*magnitude,dy/distance*magnitude,async()=>{
                await networkYield(30);await h.host.clock.runFor(50);await networkYield(30);
              });
              await networkYield(30);await h.host.clock.runFor(17);
            }
            assert.ok(arrived,`Cook did not reach tag waypoint ${JSON.stringify(point)}`);
          }
          const final=(await view(h.host)).cooks.find(c=>c.id===cook.id);assert.ok(final);
          assert.equal(Math.floor(final.y)*snapshot.level.width+Math.floor(final.x),goalTile);
          const path=`arena-${String(arena)}-cook-on-tag-1920.png`;
          await h.host.screenshot({path:resolve(output,path)});captures.push({arena,width:1920,path});
        });
      }
    } finally {for(const context of browser.contexts().slice(contexts))await context.close();}
  }
  const sheetHeight=110+Math.ceil(captures.length/2)*405;
  const page = await browser.newPage({ viewport: { width: 1440, height: sheetHeight } });
  const images = await Promise.all(captures.map(async entry => ({ ...entry, src: `data:image/png;base64,${(await readFile(resolve(output, entry.path))).toString('base64')}` })));
  await page.setContent(`<canvas width="1440" height="${String(sheetHeight)}"></canvas><style>body{margin:0}</style>`);
  await page.evaluate(async ({ images }) => {
    const canvas = document.querySelector('canvas'); if (!canvas) throw Error('Missing canvas');
    const ctx = canvas.getContext('2d'); if (!ctx) throw Error('Missing context');
    ctx.font = '34px sans-serif';
    ctx.fillText('X-29 D-497: mirrored floor tags; inline stock; one tag per run',13,34);
    ctx.fillText('Prepared before play; stock repainted only on change.',13,89);
    for (const [index, entry] of images.entries()) {
      const image = new Image(); image.src = entry.src; await image.decode();
      ctx.drawImage(image, (index % 2) * 720, 110 + Math.floor(index / 2) * 405, 720, 405);
    }
  }, { images });
  await page.screenshot({ path: resolve(output, 'contact-sheet.png') });
  await page.close();
  await writeFile(resolve(output, 'captures.json'), JSON.stringify(captures, null, 2) + '\n');
} finally {
  await browser?.close();
  server.kill('SIGTERM');
  await new Promise(resolveExit => { if (server.exitCode !== null) resolveExit(undefined); else server.once('exit', () => { resolveExit(undefined); }); });
  await log.close();
}
