import { readyPhones } from '../../tools/uat/cook-picker.js';
import { tvAction, pickGame, settingRow, waitSettingsSettled } from '../../tools/uat/tv-select.js';
import { chooseLevel } from './T-17-one-level.mjs';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
/** PLAT-036, RZ-035, PP-034, TR-063. Real room and inputs; inspect audio state, not fake-clock audio time. */
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function music(h) {
  assert.equal(h.maxPhones, 1, 'Run with --phones 1');
  await h.host.addInitScript(() => {
    sessionStorage.clear();
    localStorage.setItem('kaki.sound.levels', JSON.stringify({ effects: 70, music: 55 }));
  });
  await h.createRoom();
  const locked = await h.host.evaluate(() => {
    const hook = (/** @type {{ __kakiMusic: () => {track: string | null, unlocked: boolean} }} */ (/** @type {unknown} */ (window))).__kakiMusic;
    return hook();
  });
  assert.equal(locked.track, null, 'No music before the TV sound unlock');
  assert.equal(locked.unlocked, false);
  await h.host.keyboard.press('KeyA'); // C-24: trusted TV gesture, independent of phone input.
  const { page: phone } = await h.joinPhone('Music');
  /** @type {{label: string, track: string | null, requested: string | null, paused: boolean, unlocked: boolean}[]} */
  const records = [];
  const read = () => h.host.evaluate(() => {
    const hook = (/** @type {{ __kakiMusic?: () => {track: string | null, requested: string | null, paused: boolean, unlocked: boolean} }} */ (/** @type {unknown} */ (window))).__kakiMusic;
    if (!hook) throw Error('Missing development music hook');
    return hook();
  });
  /** @param {string} label @param {string} track */
  const record = async (label, track) => {
    for (let attempt = 0; attempt < 200; attempt++) {
      const state = await read();
      if (state.track === track && state.unlocked) {
        records.push({ label, ...state }); await h.shot(label); return;
      }
      await h.host.waitForTimeout(50);
    }
    assert.fail(`${label}: ${JSON.stringify(await read())}`);
  };
  /** @param {import('playwright').Page} page @param {string} name */
  const press = async (page, name) => { await tvAction(h, page, name); };
  /** @param {string} game */
  const start = async game => {
    await pickGame(h, phone, game);
    if (game === 'rabakz') {
      // D-355: game settings live on the TV; the phone supplies the remote.
      await waitSettingsSettled(h);
      // D-355: Teams state is shown on the TV.
      assert.match(await settingRow(h, 'Teams').innerText(), /Off/);
    }
    await press(phone, 'Start');
  };
  // Use the real clock throughout: Web Animations and audio do not follow a paused
  // Playwright clock. Bounded state polling below also lets transport/render work run.
  const quit = async () => {
    await press(phone, 'Menu');
    await press(phone, 'Quit to picker');
    await h.host.getByRole('main', { name: 'Game picker' }).waitFor();
  };
  await h.step('Lobby plays A after TV unlock', () => record('01-lobby-A', 'music-a-kopitiam'));
  // PLAT-036 / D-355: start opens the one-phone leader's lobby picker once.
  await start('rabakz');
  await h.host.locator('.rz-question').waitFor();
  await h.step('Rabakz plays A', () => record('02-rabakz-A', 'music-a-kopitiam'));
  await h.step('Quit Rabakz returns to menu A', async () => { await quit(); await record('03-picker-A', 'music-a-kopitiam'); });
  await start('peek-poker');
  await h.host.locator('.pp-table[data-phase="memorise"]').waitFor();
  await h.step('Ali Bomb first match plays B', () => record('04-peek-poker-B', 'music-b-arcade'));
  // PLAT-023 quit returns to the picker. Complete a real idle match to retain
  // the Play again/music-rotation assertion, without injecting game state or audio time.
  await h.step('Ali Bomb reaches final standings and console Results', async () => {
    await h.until(async () => await h.host.locator('.game-final-hint').count() === 1,
      { label: 'Ali Bomb completed naturally', timeoutMs: 300000 });
    await press(phone, 'Continue');
    await h.host.getByRole('main', { name: 'Results', exact: true }).waitFor();
  }, 330000);
  await press(phone, 'Play again');
  await h.host.locator('.pp-table[data-phase="memorise"]').waitFor();
  await h.step('Play again rotates Ali Bomb to C', () => record('05-peek-poker-again-C', 'music-c-gamelan'));
  await quit();
  await start('tabao-rush');
  await chooseLevel(h,phone);
  await h.host.locator('.tr-cook-picker:not([hidden])').waitFor();
  const tutorialUp = h.host.locator('.tr-tutorial[data-step="1"]:not([hidden])');
  await readyPhones([phone],h.host);
  await tutorialUp.waitFor();
  await press(phone, 'Skip tutorial');
  await h.host.locator('.tr-tutorial[hidden]').waitFor({ state: 'attached' });
  await h.host.waitForFunction(() => {
    const root = document.querySelector('.tr-tutorial')?.parentElement;
    const view = (/** @type {{ __trView?: { phase?: string } } | undefined} */ (/** @type {unknown} */ (root)))?.__trView;
    return view?.phase === 'play';
  });
  await h.host.locator('canvas').first().waitFor();
  await h.step('Wok the Fudge first round plays B', () => record('06-tabao-rush-B', 'music-b-arcade'));
  await writeFile(join(h.evidence, 'music-tracks.json'), JSON.stringify(records, null, 2) + '\n');
}
