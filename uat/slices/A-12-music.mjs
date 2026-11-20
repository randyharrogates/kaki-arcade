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
  await h.host.keyboard.press('KeyA'); // C-24: trusted TV gesture, independent of phone input.
  const { page: phone } = await h.joinPhone('Music');
  /** @type {{label: string, track: string | null, requested: string | null, paused: boolean, unlocked: boolean}[]} */
  const records = [];
  const read = () => h.host.evaluate(() => {
    const hook = /** @type {(() => {track: string | null, requested: string | null, paused: boolean, unlocked: boolean}) | undefined} */ (Reflect.get(window, '__kakiMusic'));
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
  /** @param {string} game */
  const start = async game => {
    for (let i = 0; i < 3 && !await h.host.locator(`[data-game="${game}"][data-focused="true"]`).count(); i++) {
      await phone.getByRole('button', { name: 'Next', exact: true }).click();
      await h.host.waitForTimeout(300);
    }
    await h.host.locator(`[data-game="${game}"][data-focused="true"]`).waitFor();
    await phone.getByRole('button', { name: 'Select', exact: true }).click();
    await h.host.locator(`[data-game="${game}"][data-expanded="true"]`).waitFor();
    await phone.getByRole('button', { name: 'Start', exact: true }).click();
  };
  const quit = async () => {
    await h.host.keyboard.press('Escape');
    await h.host.getByRole('dialog', { name: 'Paused' }).waitFor();
    await h.host.getByRole('button', { name: 'Quit', exact: true }).click();
    // Quit enters results. Return to the picker using the TV's results control.
    await phone.getByRole('button', { name: 'Back to games', exact: true }).click();
    await h.host.getByRole('main', { name: 'Game picker' }).waitFor();
  };
  await record('01-lobby-A', 'music-a-kopitiam');
  await phone.getByRole('button', { name: 'Pick a game', exact: true }).click();
  await start('rabakz');
  await h.host.locator('.rz-host').waitFor();
  await record('02-rabakz-A', 'music-a-kopitiam');
  await quit(); await record('03-picker-A', 'music-a-kopitiam');
  await start('peek-poker');
  await h.host.locator('.pp-table').waitFor();
  await record('04-peek-poker-B', 'music-b-arcade');
  // A real quit ends this match and presents Play again; no game state is injected.
  await h.host.keyboard.press('Escape');
  await h.host.getByRole('button', { name: 'Quit', exact: true }).click();
  await phone.getByRole('button', { name: 'Play again', exact: true }).click();
  await record('05-peek-poker-again-C', 'music-c-gamelan');
  await quit();
  await start('tabao-rush');
  const ready = phone.getByRole('button', { name: 'Ready', exact: true });
  await ready.waitFor();
  for (let i = 0; i < 10 && await ready.count() && await ready.getAttribute('aria-pressed') !== 'true'; i++) {
    await ready.click(); await h.host.waitForTimeout(150);
  }
  assert.ok(!await ready.count() || await ready.getAttribute('aria-pressed') === 'true', 'Phone acknowledged its own Ready');
  const skip = phone.getByRole('button', { name: 'Skip tutorial', exact: true });
  if (await skip.count()) await skip.click();
  await record('06-tabao-rush-B', 'music-b-arcade');
  await writeFile(join(h.evidence, 'music-tracks.json'), JSON.stringify(records, null, 2) + '\n');
}
