import type { createHostInput } from '../../../packages/netcode/src/index';
import type { PhoneMessage } from '@kaki/protocol';
import { createPhoneInput } from '../../../packages/netcode/src/index';
import { BUTTON, applyPhoneEvent, createRoom } from '@kaki/platform';
import type { PhoneReconnectDial } from '@kaki/platform';
import { tabaoRush } from '../../../games/tabao-rush/src/rules/game';
import { createSessionAdapter } from './session-adapter';
import type { LoadedGame } from './session-adapter';
import { sessionLinks } from './session-links';
import { viewChannel } from './view-channel';
import { createPhone, phoneView } from './phone';
import type { PhoneView } from './phone';
import { Clock, MemoryStorage, CODE, SECRET } from './testing.fixture';

/** Real startup ordering: initial output precedes host assets, then room playing. */
export async function readyStartFixture(changed: (view: PhoneView) => void = () => undefined) {
  const clock = new Clock();
  const links = sessionLinks();
  const channel = viewChannel();
  let room = createRoom();
  for (let seat = 1; seat <= 3; seat++) room = applyPhoneEvent(room,
    { connectionId: `c${String(seat)}`, deviceId: `d${String(seat)}` },
    { type: 'join', name: `Cook ${String(seat)}`, seatToken: String(seat).repeat(32) }, 0).state;
  let dial: PhoneReconnectDial | undefined;
  let view = phoneView('entry');
  let hostInput: ReturnType<typeof createHostInput> | undefined;
  const inputSender = createPhoneInput(clock, bytes => { sent++; hostInput?.receive(bytes); });
  let sent = 0;
  let accepted = 0;
  const phone = createPhone({ clock, storage: new MemoryStorage(), dial(options) {
    dial = options;
    const peer = { inputSender, sendPhone(message: PhoneMessage) {
      links.control('c1', channel.receive(message)); return true;
    } };
    options.onPeer(peer);
    return { stop() { /* In-memory link. */ } };
  } }, null, next => { view = next; changed(next); });
  phone.join(CODE, 'Cook 1');
  if (!dial) throw Error('Missing dial');
  const receive = dial.onControl;
  receive({ v: 1, t: 'seat', seat: 1, colour: 0, name: 'Cook 1', nameReplaced: false, resumed: false, seatToken: SECRET });
  receive({ v: 1, t: 'room', phase: 'lobby', players: 3, leader: true, team: null });
  const { id, name, blurb, players } = tabaoRush.meta;
  receive({ v: 1, t: 'picker-state', revision: 1, screen: 'starting', leaderName: 'Cook 1', game: { id, name, blurb, min: players.min, max: players.max }, reason: null, failed: false });
  links.peer('c1', { bindInput(input) { hostInput = input; }, sendHost(message) {
    return channel.send(message, wire => { receive(wire); return true; });
  } });
  let releaseAssets: () => void = () => undefined;
  const assets = new Promise<void>(resolve => { releaseAssets = resolve; });
  let initialOutput: () => void = () => undefined;
  const output = new Promise<void>(resolve => { initialOutput = resolve; });
  let frame: ((ms: number) => void) | undefined;
  const game: typeof tabaoRush = { ...tabaoRush, step(state, input, dt) {
    if ((input.frames.get('seat-1')?.pressed ?? 0) & (1 << BUTTON.FACE_RIGHT)) accepted++;
    return tabaoRush.step(state, input, dt);
  } };
  const adapter = createSessionAdapter({
    load: () => Promise.resolve({ game: game as LoadedGame }),
    prepare: () => Promise.resolve({ settings: {}, context: { firstInRoom: true, teams: false, data: {}, saved: null } }),
    assets: () => { initialOutput(); return assets; }, seed: () => 42,
    display() { /* Host rendering is represented by the deferred asset gate. */ }, event() { /* No results in picker. */ },
    transport: links.transport, frames: { subscribe(next) { frame = next; return () => { frame = undefined; }; } },
  });
  links.setup(room, adapter.buffer);
  const starting = adapter.start('tabao-rush', room);
  await output;
  return {
    phone, get view() { return view; }, get sent() { return sent; }, get accepted() { return accepted; },
    // Copies apps/web/src/host.ts: the room becomes `playing` only after the session start resolves.
    async finish() { releaseAssets(); await starting; receive({ v: 1, t: 'room', phase: 'playing', players: 3, leader: true, team: null }); },
    step() { frame?.(1000 / 60); },
    stop() { phone.stop(); inputSender.stop(); adapter.stop(); links.stop(); },
  };
}
