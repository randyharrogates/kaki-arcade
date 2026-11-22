import { expect, it, vi } from 'vitest';
import { applyPhoneEvent, createRoom } from '@kaki/platform';
import type { PhoneReconnectDial } from '@kaki/platform';
import { createPhoneInput } from '@kaki/netcode';
import type { HostInput } from '@kaki/netcode';
import type { PhoneMessage } from '@kaki/protocol';
import type { Layout } from '@kaki/controller-kit';
import type { View } from '../../../games/tabao-rush/host/model';
import { createPhone } from './phone';
import { sessionLinks } from './session-links';
import { createSessionAdapter } from './session-adapter';
import type { LoadedGame, SessionDisplay } from './session-adapter';
import { Clock, MemoryStorage, CODE, SECRET } from './testing.fixture';

it.each([1, 2])('C-87 TR-061 TR-064 CTRL-001 PLAT-030: one Choose survives the real channel hand-off (%i phones)', async count => {
  vi.stubEnv('DEV', false);
  const clock = new Clock();
  const links = sessionLinks();
  let room = createRoom();
  let frame: ((ms: number) => void) | undefined;
  let shown: SessionDisplay | null = null;
  let dial: PhoneReconnectDial | undefined;
  let input: HostInput | undefined;
  let layout: Layout | undefined;
  const sender = createPhoneInput(clock, bytes => input?.receive(bytes));
  const phone = createPhone({ clock, storage: new MemoryStorage(), dial(options) {
    dial = options;
    const peer = { sendPhone: (message: PhoneMessage) => { links.control('c1', message); return true; }, inputSender: sender };
    options.onPeer(peer);
    return { stop() { sender.stop(); } };
  } }, null, view => { layout = view.gameLayout; });
  phone.join(CODE, 'Cook');
  dial?.onControl({ v: 1, t: 'seat', seat: 1, colour: 0, name: 'Cook', nameReplaced: false, resumed: false, seatToken: SECRET });
  for (let seat = 1; seat <= count; seat++) {
    const id = `c${String(seat)}`;
    room = applyPhoneEvent(room, { connectionId: id, deviceId: id }, { type: 'join', name: id, seatToken: String(seat).repeat(32) }, 0).state;
    links.peer(id, { bindInput(next) { if (seat === 1) input = next; }, sendHost(message) { if (seat === 1) dial?.onControl(message); return true; } });
  }
  const { loadGame } = await import('./game-registry');
  const adapter = createSessionAdapter({
    load: async () => ({ game: await loadGame('tabao-rush') as LoadedGame }),
    prepare: () => Promise.resolve({ context: { data: {}, saved: null, teams: false }, settings: {} }),
    assets: () => Promise.resolve(), seed: () => 87,
    display: value => { shown = value; }, event: () => undefined,
    frames: { subscribe(fn) { frame = fn; return () => { frame = undefined; }; } }, transport: links.transport,
  });
  links.setup(room, adapter.buffer);
  const view = () => shown?.view as View;
  const press = (phase: 'press' | 'release') => {
    const circle = layout?.controls.find(c => c.kind === 'button' && c.button === 'face-right');
    if (!circle || !layout) throw new Error('No Choose button');
    phone.controllerInput({ revision: layout.revision, control: circle.id, phase, value: phase === 'press' });
  };
  try {
    dial?.onControl({ v: 1, t: 'room', phase: 'playing', players: count, leader: true, team: null });
    await adapter.start('tabao-rush', room, undefined, { firstInRoom: true });
    press('press'); clock.advance(17); frame?.(17);
    await vi.waitFor(() => { expect(view().levelSelect).toBeUndefined(); });
    // Production can register the picker before the next 60 Hz held packet arrives.
    for (let tick = 0; tick < 4; tick++) {
      clock.advance(17); frame?.(17);
      expect(view().phase).toBe('pick');
      expect(view().picks).toHaveLength(count);
      expect(view().picks?.every(pick => !pick.ready)).toBe(true);
    }
    press('release'); clock.advance(17); frame?.(17);
    press('press'); clock.advance(17); frame?.(17);
    expect(view().picks?.[0]?.ready).toBe(true);
  } finally { phone.stop(); adapter.stop(); links.stop(); vi.unstubAllEnvs(); }
});
