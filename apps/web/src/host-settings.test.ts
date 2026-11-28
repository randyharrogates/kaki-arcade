import { expect, it, vi } from 'vitest';
import { hostSettings } from './host-settings';
import { createHost } from './host';
import { CODE, SECRET, Clock, MemoryStorage } from './testing.fixture';
import type { DialCallbacks } from './host';
import { readFileSync } from 'node:fs';
it('DATA-002 inventories and restores only the existing host preferences through a versioned codec', () => {
  const storage = new MemoryStorage(), settings = hostSettings(storage);
  expect(settings.read()).toEqual({ detailMode: 'auto', measurement: null, music: 55, effects: 70 });
  expect(settings.save({ detailMode: 'lower', measurement: null, music: 0, effects: 25 }).saved).toBe(true);
  expect(hostSettings(storage).read()).toEqual({ detailMode: 'lower', measurement: null, music: 0, effects: 25 });
  expect(settings.save({ ...settings.read(), music: 101 }).saved).toBe(false);
  const otherTV = hostSettings(new MemoryStorage());
  expect(otherTV.read().detailMode).toBe('auto');
});
it('DATA-002 migrates detail-only v1, tolerates blocked storage and protects future records', () => {
  const storage = new MemoryStorage();
  storage.setItem('kaki.host-device.platform.settings', JSON.stringify({ schemaVersion: 1, data: { detailMode: 'lower', measurement: null } }));
  expect(hostSettings(storage).read().detailMode).toBe('lower');
  storage.setItem('kaki.host-device.platform.settings', '{"schemaVersion":99,"data":{}}');
  expect(hostSettings(storage).save({ detailMode: 'full', measurement: null, music: 55, effects: 70 })).toMatchObject({ saved: false, reason: 'newer-version' });
  const blocked = hostSettings({ getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } });
  expect(blocked.read().detailMode).toBe('auto');
  expect(blocked.save(blocked.read()).saved).toBe(false);
});
it('PLAT-006/DATA-002 accepts only the connected current leader, with only display settings in outbound messages', async () => {
  const clock = new Clock(); let callbacks: DialCallbacks | undefined;
  let serial = 0;
  const command = vi.fn(); const sent: unknown[] = [];
  const host = createHost({ clock, storage: new MemoryStorage(), mintToken: () => String(++serial).padStart(32, '0'),
    consoleSettings: command,
    dial: (_credentials, cb) => { callbacks = cb; return Promise.resolve({ credentials: { code: CODE, hostToken: SECRET }, reopened: false, stop() { /* Fixture. */ } }); },
  }, () => undefined);
  await host.start();
  for (const id of ['leader', 'other']) {
    callbacks?.peer(id, { sendHost(message) { sent.push(message); return true; }, bindIdentity() { /* Fixture. */ }, close() { /* Fixture. */ } });
    callbacks?.control(id, { v: 1, t: 'hello', name: id });
  }
  expect(host.room.players).toHaveLength(2);
  const send = (id: string, control = 'open') => callbacks?.control(id, { v: 1, t: 'action', rev: 0, viewRev: 0, data: { control: `console-settings-${control}` } });
  send('unknown'); expect(command).not.toHaveBeenCalled();
  send('other'); expect(command).toHaveBeenCalledExactlyOnceWith('open'); command.mockClear();
  send('leader'); expect(command).toHaveBeenLastCalledWith('open');
  sent.length = 0;
  host.settingsView({ kind: 'console-settings', screen: 'settings', selected: 2, detail: 'Lower', music: 55, effects: 70 });
  expect(sent).toEqual(['leader', 'other'].map(() => ({ v: 1, t: 'view', rev: 0, view: { kind: 'console-settings', screen: 'settings', selected: 2, detail: 'Lower', music: 55, effects: 70 } })));
  sent.length = 0;
  send('leader', 'unrecognised'); expect(command).toHaveBeenCalledTimes(1);
  callbacks?.control('leader', { v: 1, t: 'leave' });
  send('leader'); expect(command).toHaveBeenCalledTimes(1);
  send('other', 'raise'); expect(command).toHaveBeenLastCalledWith('raise');
  host.leaderInput('other', 'open');
  send('other'); expect(command).toHaveBeenCalledTimes(2);
  for (const message of sent) {
    if ((message as { view?: { kind?: string } }).view?.kind === 'console-settings') {
      expect(message).toEqual({ v: 1, t: 'view', rev: 0, view: { kind: 'console-settings', screen: 'settings', selected: 2, detail: 'Lower', music: 55, effects: 70 } });
      expect(JSON.stringify(message)).not.toMatch(/detailMode|measurement|userAgentHash|refreshRate/);
      continue;
    }
    expect(JSON.stringify(message)).not.toMatch(/detailMode|measurement|userAgentHash|refreshRate|"music"|"effects"/);
  }
  host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
  callbacks?.state('expired');
  host.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } });
  host.returnToPicker();
  expect(host.picker.screen).toBe('lobby');
  expect(host.room.players.some(p => p.connectionId === 'other' && p.disconnectedAt === null)).toBe(true);
  const beforeClosed = command.mock.calls.length;
  send('other'); expect(command).toHaveBeenCalledTimes(beforeClosed);
  host.stop();
});
it('DATA-002 phone code never imports or opens the host settings store', () => {
  for (const name of ['phone.ts', 'phone-route.tsx', 'phone-browser.ts']) {
    const code = readFileSync(new URL(name, import.meta.url), 'utf8');
    expect(code).not.toMatch(/hostSettings|host-settings|browserDetailStorage|kaki.host-device|kaki.sound.levels/);
  }
});
it('PLAT-006 ships the chosen Settings screen and leader phone remote without a layout query', () => {
  const host = readFileSync(new URL('./host-route.tsx', import.meta.url), 'utf8');
  const phone = readFileSync(new URL('./phone-route.tsx', import.meta.url), 'utf8');
  expect(host).toContain('<SettingsScreen');
  expect(host).toContain('dependencies.consoleSettings =');
  expect(phone).toContain('view.connected && picker?.screen === \'lobby\' && <div class="phone-actions phone-lobby-actions"');
  expect(host + phone).not.toMatch(/settingsLayout|settings-options/);
});
