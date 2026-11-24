#!/usr/bin/env node
// NFR-A11Y / D-483: run against an already running development host. Starts no services.
import '../uat/register.mjs';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
const { Harness } = await import('../uat/harness.js');
const { resizeViewport } = await import('../uat/viewport.js');
const { prepareLobbyUtility } = await import('../uat/controller.js');
const { joinKeyboard, focusKeyboardStart } = await import('../uat/keyboard.js');
const { tvAction, pickGame, focusSetting, remotePress } = await import('../uat/tv-select.js');
const { readyPhones, enterLevelPlay } = await import('../uat/cook-picker.js');
const { joinPhones, chooseLevel } = await import('../../uat/slices/T-17-one-level.mjs');
const { roomCreationPacer } = await import('../uat/wok-coverage.js');
const paceCreation = roomCreationPacer();

const base = new URL(process.argv[2] ?? '');
assert.ok(['http:', 'https:'].includes(base.protocol), 'Usage: node tools/x25/capture.mjs <running-base-url>');
const output = resolve('uat/evidence/X-25/board2');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const screens = ['cook','setup','refusal','choices','settings','removal','address','coop','versus'];
/** @type {{screen:string,option:string,width:number,path:string}[]} */
const captures = [];
/** @param {import('../uat/harness.js').Harness} h @param {string} screen */
async function reach(h, screen) {
  // DATA-005: stay under the signal server's room-creation limit, as T-19 does.
  let wait = 0; while ((wait = paceCreation(performance.now())) > 0) await new Promise(r => setTimeout(r, wait));
  await h.createRoom();
  if (screen === 'refusal') {
    // C-27: Ali Bomb explicitly refuses the local-only keyboard player.
    await joinKeyboard(h.host);
    await h.host.keyboard.press('Enter');
    await h.host.locator('.game-tile[data-focused="true"]').waitFor();
    await h.host.keyboard.press('ArrowRight');
    await h.host.locator('[data-game="peek-poker"][data-focused="true"]').waitFor();
    await h.host.keyboard.press('Enter');
    await focusKeyboardStart(h.host);
    await h.host.keyboard.press('Enter');
    await h.host.locator('.setup-mirror-problem [role="status"]').filter({hasText:'Ali Bomb needs a phone.'}).waitFor();
    return;
  }
  const phones = await joinPhones(h, 8), leader = phones[0]; assert.ok(leader);
  if (screen === 'settings') {
    await prepareLobbyUtility(leader);
    await leader.getByRole('button',{name:'Settings',exact:true}).click();
    await h.host.locator('.settings-screen:not([inert])').waitFor(); return;
  }
  if (screen === 'removal') {
    // C-23's real host Remove action; capture the confirmation without confirming removal.
    const card = h.host.getByRole('listitem').filter({has:h.host.getByText('Cook 8',{exact:true})});
    await card.getByRole('button',{name:'Remove',exact:true}).click();
    await card.getByRole('group',{name:'Remove Cook 8?',exact:true}).waitFor(); return;
  }
  await pickGame(h,leader,screen === 'choices' ? 'rabakz' : 'tabao-rush');
  if (screen === 'setup') { await h.host.locator('.game-tile[data-expanded="true"] .picker-players').waitFor(); return; }
  if (screen === 'choices') {
    await focusSetting(h,leader,'Categories');
    await remotePress(h,leader,'Circle',()=>h.host.locator('.tv-setting-choices').isVisible(),'Open choices',{expect:'group'});
    return;
  }
  if (screen === 'versus') await tvAction(h,leader,'Teams');
  await tvAction(h,leader,'Start');
  if(screen === 'versus') {
    await h.host.getByRole('main',{name:'Team setup',exact:true}).waitFor();
    await remotePress(h,leader,'Circle',()=>h.host.getByRole('region',{name:'Pick a level'}).isVisible(),'Start balanced teams',{expect:'group'});
  }
  await chooseLevel(h,leader);
  if (screen === 'cook') { await h.host.locator('.tr-cook-picker:not([hidden])').waitFor(); return; }
  await readyPhones(phones,h.host);
  await enterLevelPlay(phones,h.host);
  await h.host.locator('canvas[aria-label="Wok Kaki kitchen"]').waitFor();
  if (screen === 'address') await h.host.locator('.room-code-chip[data-compact="true"]').waitFor();
}
try {
  for (const screen of screens) {
    const options = ['coop','versus'].includes(screen) ? ['K1','K2','K-phi'] : ['A','B','A-phi'];
    for (const option of options) {
      // Resumable: an option captured by an earlier run (a fresh signal server per screen keeps
      // room creation under the DATA-005 limit) is reused as captured, never redrawn.
      const done = [1920,1280].map(width => ({screen,option,width,path:`${screen}-${option}-${String(width)}.png`}));
      if ((await Promise.all(done.map(entry => readFile(resolve(output,entry.path)).then(()=>true,()=>false)))).every(Boolean)) { captures.push(...done); continue; }
      if (process.env.X25_SCREEN && process.env.X25_SCREEN !== screen) continue;
      const start = browser.contexts().length;
      const unavailable = () => Promise.reject(new Error('Capture must never start or stop services'));
      const h = new Harness(browser,base.origin,output,'X-25',8,{startSignal:unavailable,stopSignal:unavailable,resetSignal:unavailable});
      h.maxBytes = 96 * 1024 * 1024; // 54 full-screen PNGs plus the board, as UAT runs pass --max-mb.
      try {
        await h.init();
        // Install the actual URL flag before the host entry executes. No DOM or state fixtures.
        await h.host.addInitScript(value => {
          const url = new URL(location.href); url.searchParams.set('type',value); history.replaceState(null,'',url);
        },`${screen}-${option}`);
        await reach(h,screen);
        assert.equal(await h.host.locator('html').getAttribute('data-type'),`${screen}-${option}`,'A development build is required');
        for (const viewport of [{width:1920,height:1080},{width:1280,height:720}]) {
          await resizeViewport(h.host,viewport); await h.settleAnimations();
          await h.host.evaluate(async () => {
            await document.fonts.ready;
            const portraits = Array.from(document.querySelectorAll('.tr-cook-art img'));
            await Promise.all(portraits.map(async portrait => {
              if (!(portrait instanceof HTMLImageElement)) throw Error('Invalid portrait');
              await portrait.decode();
              if (!portrait.complete || portrait.naturalWidth <= 0) throw Error('Portrait did not load: ' + portrait.alt);
            }));
          });
          const path = `${screen}-${option}-${String(viewport.width)}.png`;
          await h.host.screenshot({path:resolve(output,path)});
          captures.push({screen,option,width:viewport.width,path});
        }
      } finally {
        for (const context of browser.contexts().slice(start)) await context.close();
      }
    }
  }
  // The board consists exclusively of the captured pixels: nine rows, three options,
  // two viewport captures per option. No stills, synthetic type, or substituted screens.
  const page = await browser.newPage({viewport:{width:1440,height:890},deviceScaleFactor:1});
  const images = await Promise.all(captures.map(async entry => ({...entry,src:`data:image/png;base64,${(await readFile(resolve(output,entry.path))).toString('base64')}`})));
  await page.setContent('<html><body style="margin:0"><canvas width="1440" height="890"></canvas></body></html>');
  await page.evaluate(async entries => {
    const canvas = document.querySelector('canvas'); if (!canvas) throw Error('Missing board canvas');
    const ctx = canvas.getContext('2d'); if (!ctx) throw Error('Missing board context');
    for (const [index,entry] of entries.entries()) {
      const img = new Image(); img.src = entry.src; await img.decode();
      const row=Math.floor(index/6),column=index%6;
      const height=890/9,width=height*16/9;
      ctx.drawImage(img,column*240+(240-width)/2,row*height,width,height);
    }
  },images);
  await page.screenshot({path:resolve(output,'board.png')});
  await writeFile(resolve(output,'captures.json'),JSON.stringify(captures,null,2)+'\n');
} finally { await browser.close(); }
