#!/usr/bin/env node
// PLAT-006/025: integrator-only rendered board; never invoked by the Node checks.
import '../uat/register.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile, open } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { chromium } from 'playwright';
const { Harness } = await import('../uat/harness.js');
const { pickGame, tvAction, changeSetting } = await import('../uat/tv-select.js');
const { joinPhones, chooseLevel } = await import('../../uat/slices/T-17-one-level.mjs');
const { roomCreationPacer } = await import('../uat/wok-coverage.js');
assert.ok(process.env.X28_OUT, 'X28_OUT must name an external output directory');
const output = resolve(process.env.X28_OUT);
const fromRepo = relative(resolve('.'), output);
assert.ok(fromRepo.startsWith('../'), 'X28_OUT must be outside the repository');
await mkdir(output, { recursive: true });
assert.ok(process.env.X28_PORTS_LOG, 'X28_PORTS_LOG must name the assigned worktree ports log');
const portLog = await readFile(process.env.X28_PORTS_LOG, 'utf8');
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
  for (const [game, count, wide] of /** @type {[string, number, boolean][]} */ ([['rabakz', 8, false], ['rabakz', 8, true], ['tabao-rush', 1, false], ['tabao-rush', 8, false]])) {
    let delay = 0; while ((delay = pace(performance.now())) > 0) await new Promise(r => setTimeout(r, delay));
    const contexts = browser.contexts().length;
    const unavailable = () => Promise.reject(new Error('Capture owns its dev server; no harness resets'));
    const h = /** @type {import('../uat/harness.ts').Harness} */ (new Harness(browser, base, output, 'X-28', 8, { startSignal: unavailable, stopSignal: unavailable, resetSignal: unavailable }));
    try {
      await h.init();
      await h.createRoom();
      const names = ['MOHAMMAD ALI', 'Wan Ting Lim', 'WWWWWWWWWWWW', 'Cloud', 'Player Five', 'Player Six', 'Player Seven'];
      /** @type {import('playwright').Page[]} */
      const phones = game === 'rabakz' ? [] : await joinPhones(h, count);
      if (game === 'rabakz') {
        for (const name of names) {
          const phone = await h.newPhone();
          await h.openJoin(phone, name);
          await phone.getByRole('button', { name: 'Join', exact: true }).click();
          await h.waitSeated(phone, name);
          phones.push(phone);
        }
        await h.host.keyboard.press('j');
        await h.host.getByText('8 of 8 players', { exact: true }).waitFor();
        const heldPhone = phones[6]; assert.ok(heldPhone);
        await heldPhone.context().close();
        await h.host.getByText('Seat held', { exact: true }).waitFor();
      }
      assert.ok(phones[0]);
      await pickGame(h, phones[0], game);
      await h.host.locator('.game-tile[data-expanded="true"] .picker-players').waitFor();
      if (wide) {
        await h.host.addScriptTag({ type: 'module', content: `import { mountWidePicker } from '/@fs${resolve('tools/x28/capture-fixture.tsx')}'; await mountWidePicker();` });
        await h.host.locator('#x28-capture .picker-players').waitFor();
      }
      for (const [width, height] of /** @type {[number, number][]} */ ([[1920, 1080], [1280, 720]])) {
        await h.host.setViewportSize({ width, height });
        await h.settleAnimations();
        await h.host.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(Array.from(document.querySelectorAll('img')).filter(img => img.closest('.game-tile[data-expanded="true"]')).map(img => img.decode()));
        });
        const path = `${game}-${String(count)}-${wide ? 'wide' : 'fixture'}-${String(width)}.png`;
        await h.host.screenshot({ path: resolve(output, path) });
        captures.push({ game, width, path });
        const headerPath = path.replace('.png', '-header.png');
        await h.host.locator('.room-code-chip:visible').waitFor({ state: 'visible' });
        await h.host.screenshot({ path: resolve(output, headerPath), clip: { x: 0, y: 0, width, height: Math.ceil(233 * width / 1920) } });
        captures.push({ game, width, path: headerPath });
      }
      if (game === 'tabao-rush' && count === 8) {
        // Capture co-op: eight real phones, then the real level-selection remote.
        await changeSetting(h, phones[0], 'Teams', 'Off', ['Off', 'On']);
        await tvAction(h, phones[0], 'Start');
        // Start may acknowledge its loading screen before teams or levels mount.
        await h.host.locator('.tr-level-select:not([hidden])').waitFor();
        await chooseLevel(h, phones[0]);
        await h.host.locator('.tr-cook-card').first().waitFor();
        assert.equal(await h.host.locator('.tr-cook-cursor:not([hidden])').count(), 8);
        for (const [width, height] of /** @type {[number, number][]} */ ([[1920, 1080], [1280, 720]])) {
          await h.host.setViewportSize({ width, height });
          await h.settleAnimations();
          const path = `cook-picker-${String(width)}.png`;
          await h.host.screenshot({ path: resolve(output, path) });
          captures.push({ game, width, path });
        }
      }
    } finally { for (const context of browser.contexts().slice(contexts)) await context.close(); }
  }
  const page = await browser.newPage({ viewport: { width: 1440, height: 55 + Math.ceil(captures.length / 2) * 405 } });
  const images = await Promise.all(captures.map(async entry => ({ ...entry, src: `data:image/png;base64,${(await readFile(resolve(output, entry.path))).toString('base64')}` })));
  await page.setContent(`<canvas width="1440" height="${String(55 + Math.ceil(captures.length / 2) * 405)}"></canvas><style>body{margin:0}</style>`);
  await page.evaluate(async ({ images }) => {
    const canvas = document.querySelector('canvas'); if (!canvas) throw Error('Missing canvas');
    const ctx = canvas.getContext('2d'); if (!ctx) throw Error('Missing context');
    ctx.font = '34px sans-serif';
    ctx.fillText(`X-28: settings : metadata 1.618 : 1; same assets, no per-frame work`, 13, 34);
    for (const [index, entry] of images.entries()) {
      const image = new Image(); image.src = entry.src; await image.decode();
      ctx.drawImage(image, (index % 2) * 720, 55 + Math.floor(index / 2) * 405, 720, 405);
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
