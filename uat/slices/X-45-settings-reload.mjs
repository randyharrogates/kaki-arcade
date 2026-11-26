import assert from 'node:assert/strict';
import { prepareLobbyUtility } from '../../tools/uat/controller';
import { remotePress } from '../../tools/uat/tv-select';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function settingsReload(h) {
  const code = await h.createRoom();
  const { page: phone } = await h.joinPhone('Cloud Noodle');
  const settings = h.host.locator('.settings-screen:not([inert])');
  const detail = settings.getByLabel('Detail level', { exact: true });
  const music = settings.getByRole('meter', { name: 'Music', exact: true });
  const effects = settings.getByRole('meter', { name: 'Effects', exact: true });
  const selected = settings.locator('.settings-row[data-selected="true"] label');
  async function openSettings() {
    await phone.locator('.phone-game-page[data-lobby-home="true"] .phone-menu-actions button[aria-expanded]').waitFor();
    await prepareLobbyUtility(phone);
    await phone.getByRole('button', { name: 'Settings', exact: true }).click();
    await settings.waitFor();
  }
  const values = async () => ({
    detailMode: await detail.inputValue(),
    music: await music.getAttribute('aria-valuenow'),
    effects: await effects.getAttribute('aria-valuenow'),
  });
  const changed = { detailMode: 'full', music: '60', effects: '65' };

  const phoneStorageDigest = () => phone.evaluate(async () => {
    const entries = [localStorage, sessionStorage].map(store => Object.keys(store).sort().map(key => [key, store.getItem(key)]));
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(entries)));
    return Array.from(new Uint8Array(digest)).join(',');
  });
  async function assertPhoneStorage() {
    const found = await phone.evaluate(() => [localStorage, sessionStorage].flatMap(store =>
      Object.keys(store).filter(key => key.startsWith('kaki.host-device.') || key === 'kaki.sound.levels')));
    assert.deepEqual(found, [], 'The leader phone must never keep host records or the legacy sound preference');
  }

  /** @param {'changed' | 'restored'} phase */
  async function checkPreferences(phase) {
    await h.check(`${phase} TV controls show the saved edits`, async () => { assert.deepEqual(await values(), changed); });
    await h.check(`${phase} host localStorage contains the three saved edits`, async () => {
      const raw = await h.host.evaluate(() => localStorage.getItem('kaki.host-device.platform.settings'));
      assert.ok(raw, 'Host localStorage contains its settings record');
      const record = /** @type {unknown} */ (JSON.parse(raw));
      assert.deepEqual(record, { schemaVersion: 2, data: { detailMode: 'full', music: 60, effects: 65, measurement: null } });
    });
    await h.check(`${phase} phone storage has no host preferences`, assertPhoneStorage);
    await h.check(`${phase} TV evidence`, () => h.shot(`${phase}-host-preferences`));
  }

  await h.step('Edit all three TV preferences using the leader phone', async () => {
    await openSettings();
    assert.deepEqual(await values(), { detailMode: 'auto', music: '55', effects: '70' });
    const beforeEdits = await phoneStorageDigest();
    await remotePress(h, phone, 'Right', async () => await detail.inputValue() === changed.detailMode, 'Choose Full detail', { expect: 'value', delta: 1 });
    await remotePress(h, phone, 'Down', async () => await selected.innerText() === 'Music', 'Select Music', { expect: 'move', delta: 1 });
    await remotePress(h, phone, 'Right', async () => await music.getAttribute('aria-valuenow') === changed.music, 'Raise Music to 60%', { expect: 'value', delta: 1 });
    await remotePress(h, phone, 'Down', async () => await selected.innerText() === 'Effects', 'Select Effects', { expect: 'move', delta: 1 });
    await remotePress(h, phone, 'Left', async () => await effects.getAttribute('aria-valuenow') === changed.effects, 'Lower Effects to 65%', { expect: 'value', delta: -1 });
    await h.check('Phone storage contents stayed unchanged during edits', async () => {
      assert.ok(await phoneStorageDigest() === beforeEdits, 'Changing TV preferences altered phone storage');
    });
    await checkPreferences('changed');
  });

  await h.step('Restore the same room and all three preferences from host storage', async () => {
    await h.host.reload();
    await h.host.getByLabel('Room code ' + code.slice(0, 4) + ' ' + code.slice(4)).waitFor();
    await h.waitSeated(phone, 'Cloud Noodle');
    await openSettings();
    await checkPreferences('restored');
  });
}
