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
  /** @param {import('playwright').Locator} locator */
  const unique = async locator => {
    for (let i = 0; i < 100 && await locator.count() !== 1; i++) await h.host.waitForTimeout(50);
    assert.equal(await locator.count(), 1, 'Crossfade left exactly one control');
  };
  /** @param {import('playwright').Page} page @param {string} name */
  const press = async (page, name) => { const button = page.getByRole('button', { name, exact: true }); await unique(button); await button.click(); };
  /** @param {string} game */
  const start = async game => {
    for (let i = 0; i < 3 && !await h.host.locator(`[data-game="${game}"][data-focused="true"]`).count(); i++) {
      const next = phone.getByRole('button', { name: 'Next', exact: true });
      await unique(next); await next.click();
      await h.host.waitForTimeout(300);
    }
    const focused = h.host.locator(`[data-game="${game}"][data-focused="true"]`);
    await unique(focused); await focused.waitFor();
    await press(phone, 'Select');
    const expanded = h.host.locator(`[data-game="${game}"][data-expanded="true"]`);
    await unique(expanded); await expanded.waitFor();
    if (game === 'rabakz') {
      await phone.getByRole('region', { name: 'Game settings' }).waitFor();
      assert.equal(await phone.getByRole('button', { name: 'Teams', exact: true }).getAttribute('aria-pressed'), 'false');
    }
    await press(phone, 'Start');
  };
  // Use the real clock throughout: Web Animations and audio do not follow a paused
  // Playwright clock. Bounded state polling below also lets transport/render work run.
  const results = async () => {
    const continued = phone.getByRole('button', { name: 'Continue', exact: true });
    await phone.getByRole('heading', { name: 'Results', exact: true }).waitFor();
    if (await continued.count()) await press(phone, 'Continue');
    await phone.getByRole('button', { name: 'Play again', exact: true }).waitFor();
  };
  const quit = async () => {
    await h.host.keyboard.press('Escape');
    await h.host.getByRole('dialog', { name: 'Paused' }).waitFor();
    await press(h.host, 'Quit');
    await results();
    // Quit enters results; the phone leader returns to the picker.
    await press(phone, 'Back to game picker');
    await h.host.getByRole('main', { name: 'Game picker' }).waitFor();
  };
  await h.step('Lobby plays A after TV unlock', () => record('01-lobby-A', 'music-a-kopitiam'));
  await press(phone, 'Pick a game');
  await start('rabakz');
  await h.host.locator('.rz-question').waitFor();
  await h.step('Rabakz plays A', () => record('02-rabakz-A', 'music-a-kopitiam'));
  await h.step('Quit Rabakz returns to menu A', async () => { await quit(); await record('03-picker-A', 'music-a-kopitiam'); });
  await start('peek-poker');
  await h.host.locator('.pp-table[data-phase="memorise"]').waitFor();
  await h.step('Ali Bomb first match plays B', () => record('04-peek-poker-B', 'music-b-arcade'));
  // A real quit ends this match and presents Play again; no game state is injected.
  await h.host.keyboard.press('Escape');
  await press(h.host, 'Quit');
  await results();
  await press(phone, 'Play again');
  await h.host.locator('.pp-table[data-phase="memorise"]').waitFor();
  await h.step('Play again rotates Ali Bomb to C', () => record('05-peek-poker-again-C', 'music-c-gamelan'));
  await quit();
  await start('tabao-rush');
  await chooseLevel(h,phone);
  await h.host.locator('.tr-cook-picker:not([hidden])').waitFor();
  const tutorialUp = h.host.locator('.tr-tutorial[data-step="1"]:not([hidden])');
  await h.readyAll([phone], 'Ready', { pressedLabel: /^Ready(\s*✓)?$/, orWhen: () => tutorialUp.isVisible() });
  await tutorialUp.waitFor();
  await press(phone, 'Skip tutorial');
  await h.host.locator('.tr-tutorial[hidden]').waitFor({ state: 'attached' });
  await h.host.waitForFunction(() => {
    const root = document.querySelector('.tr-tutorial')?.parentElement;
    const view = (/** @type {{ __trView?: { phase?: string } } | undefined} */ (/** @type {unknown} */ (root)))?.__trView;
    return view?.phase === 'play';
  });
  await h.host.locator('canvas').first().waitFor();
  await h.step('Wok Kaki first round plays B', () => record('06-tabao-rush-B', 'music-b-arcade'));
  await writeFile(join(h.evidence, 'music-tracks.json'), JSON.stringify(records, null, 2) + '\n');
}
