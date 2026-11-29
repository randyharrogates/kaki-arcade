import type { JsonValue } from '@kaki/platform';
import type { AnalogInput, PhoneMessage } from '@kaki/protocol';
import { phoneCostume, savePhoneCostume } from './festival-costumes';
import { CLOSED_ROOM_REASON } from './team-setup';
import { describe, expect, it, vi } from 'vitest';
import { createPhoneSeatStore } from '@kaki/platform';
import type { PhoneReconnectDial } from '@kaki/platform';
import { createPhone, phoneCopy, phoneView, phoneController } from './phone';
import type { PhoneDependencies, PhoneState, PhoneView } from './phone';
import { normaliseJoinCode } from './phone';
import { viewChannel } from './view-channel';
import { phoneDemo } from './phone-demo';
import { Clock, MemoryStorage, CODE, SECRET } from './testing.fixture';
function fixture(saved = false) {
  const clock = new Clock(); const storage = new MemoryStorage();
  if (saved) createPhoneSeatStore(storage).write({ code: CODE, nickname: 'Fern', seatToken: SECRET, roomToken: null, droppedAt: null });
  let dial: PhoneReconnectDial | undefined;
  let feedback: Parameters<PhoneDependencies['dial']>[1] | undefined;
  let view = phoneView('entry');
  let canSend = true; let closes = 0;
  const sampled = vi.fn<(buttons: number, analog: AnalogInput) => void>();
  const sent: unknown[] = []; const times: number[] = [];
  const deps: PhoneDependencies = { clock, storage, dial(options, receive) {
    dial = options; feedback = receive; times.push(clock.now());
    const peer = { inputSender: { change: sampled }, sendPhone(message: PhoneMessage) { sent.push(message); return canSend; } };
    options.onPeer(peer);
    return { stop: () => { closes++; } };
  } };
  const phone = createPhone(deps, null, next => { view = next; });
  return { phone, clock, storage, sent, sampled, times, deps, failSend() { canSend = false; },
    get closes() { return closes; }, get view() { return view; }, get dial() { if (!dial) throw new Error('No dial'); return dial; },
    get feedback() { if (!feedback) throw new Error('No feedback'); return feedback; },
    seat(name = 'Fern', replaced = false) { dial?.onControl({ v: 1, t: 'seat', seat: 3, colour: 2, name, nameReplaced: replaced, resumed: saved, seatToken: SECRET }); },
  };
}
describe('C-08 phone view (PLAT-002 to PLAT-009, CTRL-008)', () => {
  it.each(Object.keys(phoneCopy) as PhoneState[])('projects %s with plain copy and a deterministic demo', state => {
    const view = phoneView(state);
    expect(view.title).toBe(phoneCopy[state][0]); expect(view.detail).toBe(phoneCopy[state][1]);
    expect(phoneDemo(state, new URLSearchParams()).state).toBe(state);
    expect(JSON.stringify(view)).not.toContain(SECRET);
  });
  it.each([['h7kq 9mxr', 'H7KQ9MXR'], ['bcdf-2345', CODE], ['O1IL2345', ''], ['BCDF234', ''], ['ＢＣＤＦ２３４５', '']])('normalises only the permitted alphabet: %s', (code, expected) => {
    expect(normaliseJoinCode(code)).toBe(expected);
  });
  it.each([['', 'blank'], ['abcdefghijklmn', 'too-long'], ['A\u202e', 'bad-characters']])('warns about nickname %s using shared rules', (name, state) => {
    const f = fixture(); f.phone.join(CODE, name); expect(f.view.state).toBe(state); expect(f.times).toHaveLength(0); f.phone.stop();
  });
  it('accepts 12 graphemes and keeps secrets outside the view', () => {
    const f = fixture(); const name = 'é'.repeat(12); f.phone.join('bcdf 2345', name); f.dial.onState('control-open');
    expect(f.sent).toContainEqual({ v: 1, t: 'hello', name });
    f.seat(name); f.dial.onControl({ v: 1, t: 'room', phase: 'lobby', players: 1, leader: true, team: null });
    expect(f.view).toMatchObject({ state: 'lobby', name, seat: 3, colour: 'var(--ka-seat-3)', leader: true });
    expect(JSON.stringify(f.view)).not.toContain(SECRET); f.phone.stop();
  });
  it('shows host name refusal, duplicate suffix and blocked-name replacement', () => {
    const f = fixture(); f.phone.join(CODE, 'Fern'); f.dial.onControl({ v: 1, t: 'name-refused', reason: 'too-long' });
    expect(f.view.state).toBe('too-long'); f.phone.join(CODE, 'Fern'); f.seat('Fern 2'); expect(f.view.notice).toContain('Name taken');
    f.seat('Player 3', true); expect(f.view.notice).toContain('changed'); f.phone.stop();
  });
  it.each([['room-full', 'room-full'], ['room-not-found', 'room-not-found'], ['room-expired', 'room-not-found'], ['not-allowed', 'entry'], ['bad-token', 'cannot-connect'], ['bad-message', 'cannot-connect'], ['opening-timeout', 'connecting'], ['bad-version', 'out-of-date'], ['unsupported-version', 'out-of-date']])('maps %s to %s', (error, state) => {
    const f = fixture(); f.phone.join(CODE, 'Fern'); f.dial.onError(error); expect(f.view.state).toBe(state); f.phone.stop();
  });
  it('shows full for the ninth join, then allows another room', () => {
    const f = fixture(); f.phone.join(CODE, 'Fern'); f.dial.onControl({ v: 1, t: 'refused', reason: 'room-full' });
    expect(f.view.title).toBe('This room is full'); expect(f.view.action).toBe('Join another room'); f.phone.edit(); expect(f.view.state).toBe('entry'); f.phone.stop();
  });
  it('automatically resumes after reload, host disconnect and host return', () => {
    const f = fixture(true); f.dial.onState('control-open'); expect(f.sent).toContainEqual({ v: 1, t: 'resume', seatToken: SECRET });
    f.seat(); f.dial.onHost(false); expect(f.view.state).toBe('lobby');
    f.dial.onHost(true); expect(f.view.state).toBe('lobby');
    f.dial.onState('closed'); expect(f.view.state).toBe('host-disconnected');
    f.clock.advance(1000); f.dial.onHost(true); f.dial.onState('control-open'); f.seat();
    expect(f.view).toMatchObject({ state: 'lobby', seat: 3, name: 'Fern' }); f.phone.stop();
  });
  it('restores the festival cook once the same admission returns to the lobby', () => {
    vi.stubGlobal('sessionStorage', new MemoryStorage());
    try {
      const selected = 'b'.repeat(64);
      const session = { roster: { Jun: selected }, selected };
      const room = CODE + '3';
      const action = { v: 1, t: 'action', rev: 0, viewRev: null, data: { control: 'festival-cook', key: selected } };
      savePhoneCostume(room, session);
      const f = fixture(true);
      f.seat();
      const update = { v: 1, t: 'room', players: 1, leader: true, team: null } as const;
      f.dial.onControl({ ...update, phase: 'playing' });
      expect(f.sent).not.toContainEqual(action);
      f.dial.onControl({ ...update, phase: 'lobby' });
      f.dial.onControl({ ...update, phase: 'lobby' });
      expect(f.sent).toEqual([action]);
      f.phone.stop();

      // A different admission can receive the same seat number, even via a claim.
      const next = fixture(true);
      next.dial.onControl({ v: 1, t: 'seat', seat: 3, colour: 2, name: 'Fern', nameReplaced: false, resumed: true, seatToken: 'c'.repeat(32) });
      next.dial.onControl({ ...update, phase: 'lobby' });
      expect(next.sent).not.toContainEqual(action);
      expect(phoneCostume(room).roster).toBeNull();
      next.phone.stop();
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('paces unreachable attempts at 1, 2, 4 seconds and honours Retry-After', () => {
    const f = fixture(); f.phone.join(CODE, 'Fern');
    for (const delay of [1000, 2000, 4000]) {
      f.feedback.unreachable(); f.dial.onError('socket-unavailable'); expect(f.view.state).toBe('unreachable');
      f.clock.advance(delay - 1); expect(f.times.at(-1)).toBe(f.clock.now() - delay + 1); f.clock.advance(1);
    }
    expect(f.times).toEqual([1000, 2000, 4000, 8000]);
    f.feedback.unreachable(); f.feedback.retryAfter(60000); f.dial.onError('socket-unavailable');
    for (let i = 0; i < 29; i++) f.clock.advance(1000);
    expect(f.times).toHaveLength(4); f.clock.advance(9000); expect(f.times).toHaveLength(5); f.phone.stop();
  });
  it('offers rejoin after the hold and waits for a running game to finish', () => {
    const f = fixture(true); f.dial.onHost(false); f.clock.advance(120001); expect(f.view.state).toBe('hold-over');
    expect(f.view.action).toBe('Retry now'); f.phone.rejoin();
    f.dial.onControl({ v: 1, t: 'refused', reason: 'game-running' }); expect(f.view.state).toBe('waiting-for-lobby');
    f.phone.stop();
  });
  it('handles replaced, room closure, leave, invalid code and fresh code over saved seat', () => {
    const f = fixture(true); f.seat(); f.dial.onControl({ v: 1, t: 'close', reason: 'replaced' }); expect(f.view.state).toBe('entry');
    f.phone.edit(); f.phone.join('no', 'Fern'); expect(f.view.state).toBe('invalid-code');
    f.phone.join(CODE, 'Fern'); f.seat(); f.dial.onControl({ v: 1, t: 'close', reason: 'room-closed' }); expect(f.view.state).toBe('room-gone');
    f.phone.edit(); f.phone.join(CODE, 'Fern'); f.seat(); f.phone.leave(); expect(f.view.state).toBe('left');
    f.phone.stop();
    const g = fixture(true); g.phone.stop(); let next: PhoneView | undefined;
    const phone = createPhone(g.deps, 'H7KQ9MXR', view => { next = view; }); expect(next?.state).toBe('entry'); expect(createPhoneSeatStore(g.storage).read()).toBeNull(); phone.stop();
  });
});

it('PLAT-004 changes a seated name, shows a host refusal, and retries the new name on the same seat', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat(); f.phone.changeName();
  expect(f.view.renaming).toBe(true); f.phone.saveName('Pebble');
  expect(f.sent.at(-1)).toEqual({ v: 1, t: 'set-name', name: 'Pebble' });
  f.dial.onControl({ v: 1, t: 'name-refused', reason: 'bad-characters' });
  expect(f.view.state).toBe('bad-characters'); f.phone.saveName('Mango');
  expect(f.sent.at(-1)).toEqual({ v: 1, t: 'set-name', name: 'Mango' }); f.seat('Mango');
  expect(f.view).toMatchObject({ state: 'lobby', seat: 3, name: 'Mango' }); f.phone.stop();
});

it('PLAT-007 sleeps and wakes without retyping or losing the saved token', () => {
  const f = fixture(true); f.phone.stop(); let lifecycle: ((event: 'sleep' | 'wake') => void) | undefined;
  const phone = createPhone({ ...f.deps, lifecycle: { subscribe(receive) { lifecycle = receive; return () => undefined; } } }, null, () => undefined);
  f.dial.onState('control-open'); f.seat(); lifecycle?.('sleep'); f.clock.advance(30000); lifecycle?.('wake'); f.dial.onState('control-open');
  expect(f.sent.at(-1)).toEqual({ v: 1, t: 'resume', seatToken: SECRET });
  expect(createPhoneSeatStore(f.storage).read()?.nickname).toBe('Fern'); phone.stop();
});

it.each([['unsupported-version', 'out-of-date'], ['bad-message', 'cannot-connect'], ['replaced', 'entry'], ['room-closed', 'room-gone']] as const)('maps trusted host close %s to %s and stops retrying', (reason, state) => {
  const f = fixture(true); f.seat(); f.dial.onControl({ v: 1, t: 'close', reason });
  expect(f.view.state).toBe(state); const count = f.times.length; f.clock.advance(180000); expect(f.times).toHaveLength(count); f.phone.stop();
});

it('PLAT-004 accepts twelve joined visible emoji without splitting them', () => {
  const f = fixture(); const name = '👍🏽'.repeat(12); f.phone.join(CODE, name); f.dial.onState('control-open');
  expect(f.sent.at(-1)).toEqual({ v: 1, t: 'hello', name }); f.seat(name);
  expect(f.view.name).toBe(name); f.phone.stop();
});

it('PLAT-007 publishes seat expiry, then lets the authoritative host seat the returning player afresh', () => {
  const f = fixture(true); f.dial.onState('control-open');
  f.dial.onControl({ v: 1, t: 'refused', reason: 'seat-expired' });
  expect(f.view).toMatchObject({ state: 'seat-expired', action: 'Join again' });
  expect(f.sent.at(-1)).toMatchObject({ t: 'resume' });
  f.phone.rejoin(); f.dial.onState('control-open');
  expect(f.sent.at(-1)).toEqual({ v: 1, t: 'hello', name: 'Fern' });
  f.seat(); expect(f.view.state).toBe('lobby'); f.phone.stop();
});

it('PROBE B: rename cannot dial another room, cancel, validation and refusal retain the seat', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat();
  const saved = createPhoneSeatStore(f.storage).read();
  f.phone.changeName(); f.phone.join('BCDF2346', 'Dora');
  f.phone.saveName(''); expect(f.view.renaming).toBe(true);
  f.phone.cancelName(); expect(f.view.name).toBe('Fern');
  f.phone.changeName(); f.phone.saveName('Dora');
  f.dial.onControl({ v: 1, t: 'name-refused', reason: 'too-long' });
  expect(f.view).toMatchObject({ renaming: true, title: 'Your name is too long', seat: 3 });
  expect(f.times).toHaveLength(1); expect(createPhoneSeatStore(f.storage).read()).toEqual(saved);
  expect(f.sent).toEqual([{ v: 1, t: 'set-name', name: 'Dora' }]); f.phone.stop();
});
it('reads a pasted full join URL', () => {
  expect(normaliseJoinCode('https://arcade.example/play?code=bcdf-2345')).toBe(CODE);
});

it.each([false, true])('PLAT-002/006 lobby copy waits for the picker (leader=%s)', leader => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat();
  f.dial.onControl({ v: 1, t: 'room', phase: 'lobby', players: 1, leader, team: null });
  expect(f.view).toMatchObject({ title: 'You’re in.', detail: "Pick a game when everyone’s in.", leader });
  f.phone.stop();
});
it('PLAT-008 accepted mid-game copy follows room phase back to the lobby', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat();
  for (const phase of ['playing', 'paused', 'lobby'] as const) {
    f.dial.onControl({ v: 1, t: 'room', phase, players: 1, leader: false, team: null });
    expect(f.view.detail).toBe(phase === 'lobby' ? 'Pick a game when everyone’s in.' : 'Watch the TV.');
  }
  f.phone.stop();
});
it('PLAT-008 refused mid-game keeps the waiting-for-lobby message', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern');
  f.dial.onControl({ v: 1, t: 'room', phase: 'playing', players: 1, leader: false, team: null });
  f.dial.onControl({ v: 1, t: 'refused', reason: 'game-running' });
  expect(f.view).toMatchObject({ title: 'Waiting for the lobby', detail: 'You can join when the current game ends.', connected: false });
  f.phone.stop();
});

it('PLAT-004/007 closes rename on channel loss and resumes the old name (probe C)', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat(); f.phone.changeName();
  f.dial.onState('closed');
  expect(f.view).toMatchObject({ state: 'host-disconnected', title: 'Host disconnected', renaming: false, connected: false });
  f.phone.saveName('Ghost');
  expect(f.sent).not.toContainEqual({ v: 1, t: 'set-name', name: 'Ghost' });
  f.clock.advance(1000); f.dial.onHost(true); f.dial.onState('control-open'); f.seat();
  expect(f.view).toMatchObject({ state: 'lobby', renaming: false, name: 'Fern' }); f.phone.stop();
});
it('PLAT-004 explains a failed rename send', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat(); f.phone.changeName(); f.failSend(); f.phone.saveName('Ghost');
  expect(f.view).toMatchObject({ title: 'Your name could not be sent', detail: 'Try again when connected.', renaming: true }); f.phone.stop();
});
it.each(['seat-expired', 'room-gone', 'waiting-for-lobby', 'left'] as const)('PLAT-007/008 clears public seat identity for %s including demos', state => {
  expect(phoneView(state, { seat: 3, colour: 'red', leader: true })).toMatchObject({ seat: null, colour: '', leader: false });
  expect(phoneDemo(state, new URLSearchParams()).seat).toBeNull();
});
it.each(['hold-over', 'replaced', 'out-of-date', 'cannot-connect'] as const)('PLAT-007 retains possibly held seat in %s', state => {
  expect(phoneView(state, { seat: 3 }).seat).toBe(3);
});
it('PLAT-009 uses separate unreachable title and detail and typographic apostrophes in phone copy', () => {
  expect(phoneCopy.unreachable).toEqual(['Can’t reach the room', 'We’ll keep trying.']);
  expect(phoneView('lobby', { leader: true }).detail).not.toContain("'");
  expect(Object.values(phoneCopy).flat().join(' ')).not.toContain("'");
  expect(phoneView('removed')).toMatchObject({ title: 'You were removed from this game', detail: "Join again to take a new seat.", action: 'Join again' });
});

it('PLAT-006 gives the lobby leader an invitation and watchers waiting copy', () => {
  expect(phoneView('lobby', { leader: true }).detail).toBe("Pick a game when everyone’s in.");
  expect(phoneView('lobby', { leader: false }).detail).toBe('Pick a game when everyone’s in.');
});
it('NET-004 retains the exact same-Wi-Fi advice through the failed-attempt backoff', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern');
  f.feedback.unreachable('relay-limit-reached'); f.feedback.retryAfter(5000); f.dial.onError('relay-limit-reached');
  expect(f.view.detail).toBe('Connect it to the same Wi-Fi as the big screen and scan again.');
  f.clock.advance(999); expect(f.view.state).toBe('could-not-connect');
  f.clock.advance(1); expect(f.view.detail).toBe('Connect it to the same Wi-Fi as the big screen and scan again.');
  f.phone.stop();
});
it('NET-004 a withheld grant that connects never shows same-Wi-Fi advice on a later retry', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern');
  f.dial.onJoined({ v: 1, t: 'joined', peer: 'p', roomToken: SECRET, hostPresent: true, ice: { servers: [], ttlS: 60, relay: 'limit-reached' } });
  expect(f.view.state).toBe('connecting'); f.dial.onState('control-open'); f.seat();
  expect(f.view.state).toBe('lobby'); f.feedback.grant?.(true); f.dial.onState('closed');
  expect(f.view.state).toBe('host-disconnected'); f.clock.advance(1000);
  expect(f.view.state).not.toBe('could-not-connect'); f.phone.stop();
});
it('NET-004 joined alone never sets limited advice during another connecting transition', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern');
  f.dial.onJoined({ v: 1, t: 'joined', peer: 'p', roomToken: SECRET, hostPresent: true, ice: { servers: [], ttlS: 60, relay: 'limit-reached' } });
  f.dial.onState('closed'); expect(f.view.state).not.toBe('could-not-connect');
  f.clock.advance(1000); expect(f.view.state).not.toBe('could-not-connect'); f.phone.stop();
});

it.each(['grant', 'seat', 'begin', 'joined'])('NET-004 clears stale advice on %s', action => {
  const f = fixture(); f.phone.join(CODE, 'Fern');
  f.feedback.unreachable('relay-limit-reached');
  expect(f.view.state).toBe('could-not-connect');
  if (action === 'joined') f.dial.onJoined({ v: 1, t: 'joined', peer: 'p', roomToken: SECRET, hostPresent: true, ice: { servers: [], ttlS: 60, relay: 'available' } });
  if (action === 'grant') f.feedback.grant?.(false);
  if (action === 'seat') f.seat();
  if (action === 'begin') { f.phone.edit(); f.phone.join(CODE, 'Fern'); }
  f.dial.onState('closed'); f.clock.advance(1000);
  expect(f.view.state).not.toBe('could-not-connect'); f.phone.stop();
});

it.each([true, false])('PLAT-031 / D-210 results retain own Place and Score beside the menu (leader=%s)', leader => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.dial.onState('control-open'); f.seat();
  expect(phoneController(f.view)).toEqual({seat:3,name:'Fern',theme:'console',link:'connected'});
  f.dial.onControl({ v: 1, t: 'layout', rev: 0, layout: { revision: 0, controls: [] } });
  expect(phoneController(f.view)).toEqual({seat:3,name:'Fern',theme:'console',link:'connected'});
  f.dial.onControl({ v: 1, t: 'room', phase: 'playing', players: 1, leader: true, team: null });
  expect(phoneController(f.view)).toEqual({ seat: 3, name: 'Fern', theme: 'console', link: 'connected' });
  f.dial.onState('closed'); expect(phoneController(f.view)?.link).toBe('reconnecting');
  f.clock.advance(1000); f.dial.onState('control-open'); f.seat();
  f.dial.onControl({ v: 1, t: 'view', rev: 1, view: { revision: 1, blocks: [{ kind: 'stat', label: 'Place', value: '=2' }, { kind: 'stat', label: 'Score', value: 42 }] } });
  f.dial.onControl({ v: 1, t: 'room', phase: 'results', players: 1, leader, team: null });
  // Results use a menu controller, but retain this phone's private result summary.
  expect(phoneController(f.view)).not.toBeNull();
  expect(f.view.resultStats).toEqual([{ label: 'Place', value: '=2' }, { label: 'Score', value: 42 }]);
  expect(f.view.gamePrivateView).toBeNull(); f.phone.stop();
});

it('C-16 a late start failure clears a previously delivered controller layout', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat();
  f.dial.onControl({ v: 1, t: 'layout', rev: 0, layout: { revision: 0, controls: [] } });
  f.dial.onControl({ v: 1, t: 'room', phase: 'playing', players: 1, leader: true, team: null });
  expect(phoneController(f.view)).not.toBeNull();
  f.dial.onControl({ v: 1, t: 'picker-state', revision: 1, screen: 'start', game: null, leaderName: 'Fern', reason: null, failed: true });
  expect(phoneController(f.view)).toBeNull(); f.phone.stop();
});

it('PLAT-025 phone sends the authoritative setup view revision and clears setup on game views', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat();
  f.dial.onControl({ v: 1, t: 'view', rev: 12, view: { kind: 'team-setup', revision: 2, screen: 'teams', enabled: true, players: [], error: null } });
  expect(f.view.teamSetup?.revision).toBe(12);
  f.phone.teamInput('teams-switch');
  expect(f.sent.at(-1)).toEqual({ v: 1, t: 'action', rev: 0, viewRev: 12, data: { control: 'teams-switch' } });
  f.dial.onControl({ v: 1, t: 'view', rev: 13, view: null }); expect(f.view.teamSetup).toBeNull(); f.phone.stop();
});

it('PLAT-025 preserves the game layout after teams and sends an answer with wire revisions', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat();
  f.dial.onControl({ v: 1, t: 'view', rev: 12, view: { kind: 'team-setup', revision: 2, screen: 'teams', enabled: true, players: [], error: null } });
  const layout = { revision: 4, controls: [{ kind: 'options', id: 'answer', options: [{ id: '0', label: 'Tokyo' }, { id: '1', label: 'Seoul' }] }] };
  f.dial.onControl({ v: 1, t: 'layout', rev: 4, layout });
  expect(phoneController(f.view)).not.toBeNull();
  f.dial.onControl({ v: 1, t: 'view', rev: 13, view: null });
  expect(f.view.gameLayout).toEqual(layout);
  expect(phoneController(f.view)).toEqual({seat:3,name:'Fern',theme:'console',link:'connected'});
  f.dial.onControl({ v: 1, t: 'room', phase: 'playing', players: 1, leader: true, team: null });
  expect(phoneController(f.view)).not.toBeNull();
  f.phone.controllerInput({ control: 'answer', revision: 4, phase: 'choose', value: '1' });
  expect(f.sent.at(-1)).toEqual({ v: 1, t: 'action', rev: 4, viewRev: 13, data: { control: 'answer', value: '1' } });
  f.phone.stop();
});

it.each([true, false])('D-099 closed-room copy replaces the picker for leader=%s', leader => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat();
  f.dial.onControl({ v: 1, t: 'room', phase: 'lobby', players: 8, leader, team: null });
  f.dial.onControl({ v: 1, t: 'picker-state', revision: 1, screen: 'lobby', game: null, leaderName: 'Fern', reason: CLOSED_ROOM_REASON, failed: false });
  expect(f.view).toMatchObject({ state: 'room-gone', title: 'This room has closed', detail: 'Join the new room on the TV.', picker: null, layout: false, leader: false });
  const before = f.sent.length; f.phone.pickerInput('open'); expect(f.sent).toHaveLength(before); f.phone.stop();
});

it('PLAT-023 paused controls cannot send game inputs and any seated player can resume or return to setup', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat();
  f.dial.onControl({ v: 1, t: 'layout', rev: 1, layout: { revision: 1, controls: [{ kind: 'options', id: 'advance', options: [{ id: 'go', label: 'Advance' }] }] } });
  f.dial.onControl({ v: 1, t: 'view', rev: 1, view: null });
  f.dial.onControl({ v: 1, t: 'room', phase: 'playing', players: 8, leader: false, team: null });
  f.phone.controllerInput({ control: 'advance', revision: 1, phase: 'choose', value: 'go' });
  expect(f.sent.at(-1)).toMatchObject({ t: 'action', data: { control: 'advance' } });
  f.dial.onControl({ v: 1, t: 'room', phase: 'paused', players: 8, leader: false, team: null });
  const before = f.sent.length;
  f.phone.controllerInput({ control: 'advance', revision: 1, phase: 'choose', value: 1 });
  expect(f.sent).toHaveLength(before);
  f.phone.sessionCommand('setup'); expect(f.sent.at(-1)).toMatchObject({ t: 'action', data: { control: 'console-setup' } });
  f.phone.sessionCommand(); expect(f.sent.at(-1)).toMatchObject({ t: 'action', data: { control: 'console-resume' } });
  f.dial.onControl({ v: 1, t: 'room', phase: 'paused', players: 8, leader: true, team: null });
  f.phone.sessionCommand('quit'); expect(f.sent.at(-1)).toMatchObject({ t: 'action', data: { control: 'console-quit' } });
  f.phone.sessionCommand(); expect(f.sent.at(-1)).toMatchObject({ t: 'action', data: { control: 'console-resume' } }); f.phone.stop();
});
describe('REL-006 connecting timeout', () => {
  it('keeps connecting at 14.9 s, offers retry at 15 s and closes the old attempt', () => {
    const f = fixture(); f.phone.join(CODE, 'Fern'); f.dial.onHost(false);
    f.clock.advance(14900); expect(f.view.state).toBe('connecting');
    f.clock.advance(100); expect(f.view.state).toBe('could-not-connect');
    expect(`${f.view.title} ${f.view.detail}`).toBe('This phone could not connect to the big screen. Connect it to the same Wi-Fi as the big screen and scan again.');
    expect(f.view.action).toBe('Try again');
    const old = f.dial; const closes = f.closes;
    f.phone.retry(); expect(f.closes).toBe(closes + 1);
    expect(f.closes).toBeGreaterThan(0); expect(f.times).toHaveLength(2);
    expect(f.dial).not.toBe(old); expect(f.dial.code).toBe(CODE);
    expect(f.view.state).toBe('connecting');
    old.onError('room-full'); expect(f.view.state).toBe('connecting');
    f.dial.onState('control-open'); expect(f.sent.at(-1)).toMatchObject({ t: 'hello', name: 'Fern' });
    f.clock.advance(14900); expect(f.view.state).toBe('connecting');
    f.clock.advance(100); expect(f.view.state).toBe('could-not-connect');
    f.phone.stop(); expect(f.clock.tasks.size).toBe(0);
  });
  it('keeps the advice when the reconnect hold window ends for a never-seated phone', () => {
    const f = fixture(); f.phone.join(CODE, 'Fern');
    f.dial.onHost(false); f.clock.advance(130000);
    expect(f.view.state).toBe('could-not-connect'); expect(f.view.action).toBe('Try again');
    f.phone.retry(); expect(f.view.state).toBe('connecting'); f.phone.stop();
  });
  it('never shows the message after seating at 10 s', () => {
    const f = fixture(); f.phone.join(CODE, 'Fern'); f.clock.advance(10000); f.seat();
    f.clock.advance(20000); expect(f.view.state).toBe('lobby'); f.phone.stop();
  });
  it('continues normally when a late connection seats the phone', () => {
    const f = fixture(); f.phone.join(CODE, 'Fern'); f.clock.advance(16000);
    expect(f.view.state).toBe('could-not-connect'); f.seat();
    expect(f.view.state).toBe('lobby'); f.clock.advance(20000); expect(f.view.action).toBe(null); f.phone.stop();
  });
  it('keeps the timeout visible across signalling presence changes until seated', () => {
    const f = fixture(); f.phone.join(CODE, 'Fern'); f.dial.onHost(false);
    f.clock.advance(15000); f.clock.advance(1000);
    f.dial.onHost(true); expect(f.view.state).toBe('could-not-connect');
    f.dial.onHost(false); expect(f.view.state).toBe('could-not-connect');
    f.seat(); expect(f.view.state).toBe('lobby'); f.phone.stop();
  });
  it.each(['edit', 'leave', 'stop'] as const)('cancels the timer on %s', action => {
    const f = fixture(); f.phone.join(CODE, 'Fern'); f.clock.advance(10000); f.phone[action]();
    f.clock.advance(20000); expect(f.view.state).not.toBe('could-not-connect');
    expect(f.clock.tasks.size).toBe(0); f.phone.stop();
  });
});

it('TR-064 game theme applies from starting through play and pause, then resets in the lobby', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.dial.onState('control-open'); f.seat();
  f.dial.onControl({ v: 1, t: 'picker-state', revision: 1, screen: 'starting', game: { id: 'tabao-rush', name: 'Wok the Fudge', blurb: 'Cook', min: 1, max: 8 }, leaderName: 'Fern', reason: null, failed: false });
  expect(f.view.theme).toBe('tabao-rush');
  for (const phase of ['playing', 'paused', 'lobby'] as const) {
    if (phase === 'lobby') f.dial.onControl({ v: 1, t: 'picker-state', revision: 2, screen: 'lobby', game: null, leaderName: 'Fern', reason: null, failed: false });
    f.dial.onControl({ v: 1, t: 'room', phase, players: 1, leader: true, team: null });
    expect(f.view.theme).toBe(phase === 'lobby' ? 'console' : 'tabao-rush');
  }
  f.phone.stop();
});

it('PLAT-034 name choices are separate from game-private content and send a room claim', () => {
  const f = fixture(); f.phone.join(CODE, 'New'); f.dial.onState('control-open');
  f.dial.onControl({ v: 1, t: 'view', rev: 0, view: { kind: 'rejoin-seats', players: [{ seat: 2, colour: 1, name: 'Randy' }] } });
  expect(f.view.rejoinSeats).toEqual([{ seat: 2, colour: 1, name: 'Randy' }]);
  f.phone.claimSeat(2);
  expect(f.sent.at(-1)).toMatchObject({ t: 'action', viewRev: null, data: { control: 'rejoin-seat', seat: 2 } });
  f.seat('Randy'); expect(f.view.rejoinSeats).toBeUndefined(); f.phone.stop();
});

it('PLAT-034 a claimed phone returns to normal join when the original browser retakes the seat', () => {
  const f = fixture(); f.phone.join(CODE, 'New'); f.dial.onState('control-open');
  f.phone.claimSeat(2); f.seat('Randy');
  f.dial.onControl({ v: 1, t: 'close', reason: 'replaced' });
  expect(f.view).toMatchObject({ state: 'entry', seat: null, leader: false });
  expect(f.view.rejoinSeats).toBeUndefined();
  f.phone.join(CODE, 'New'); f.dial.onState('control-open');
  expect(f.sent.at(-1)).toMatchObject({ t: 'hello', name: 'New' });
  f.dial.onControl({ v: 1, t: 'view', rev: 0, view: { kind: 'rejoin-seats', players: [{ seat: 3, colour: 2, name: 'Cloud' }] } });
  expect(f.view.rejoinSeats).toEqual([{ seat: 3, colour: 2, name: 'Cloud' }]);
  f.phone.stop();
});

describe('TR-020 sampled phone controls', () => {
  function playing() {
    const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat();
    f.dial.onControl({ v: 1, t: 'room', phase: 'playing', players: 2, leader: true, team: null });
    f.dial.onControl({ v: 1, t: 'layout', rev: 4, layout: { revision: 4, controls: [
      { kind: 'stick', id: 'move' },
      { kind: 'button', id: 'cross', button: 'face-bottom', label: 'Pick' },
      { kind: 'button', id: 'circle', button: 'face-right', label: 'Act' },
      { kind: 'options', id: 'ready', options: [{ id: 'yes', label: 'Ready' }] },
    ] } });
    f.dial.onControl({ v: 1, t: 'view', rev: 8, view: null });
    f.sampled.mockClear();
    return f;
  }
  it('CTRL-002 dimming a held control neutralises its previous input', () => {
    const f = playing();
    f.phone.controllerInput({ control: 'move', revision: 4, phase: 'change', value: { x: 1, y: 0 } });
    f.phone.controllerInput({ control: 'circle', revision: 4, phase: 'press', value: true });
    f.sampled.mockClear();
    f.dial.onControl({ v: 1, t: 'layout', rev: 5, layout: { revision: 5, controls: [
      { kind: 'stick', id: 'move', disabled: true },
      { kind: 'button', id: 'circle', button: 'face-right', label: 'Act', disabled: true },
    ] } });
    expect(f.sampled).toHaveBeenCalledExactlyOnceWith(0, { stickX: 0, stickY: 0, tilt: null });
    f.phone.stop();
  });
  it('NET-005 CTRL-005 disconnect clears held stick and buttons at the sender boundary', () => {
    const f = playing();
    f.phone.controllerInput({ control: 'move', revision: 4, phase: 'change', value: { x: -1, y: 0 } });
    f.phone.controllerInput({ control: 'circle', revision: 4, phase: 'press', value: true });
    expect(f.sampled).toHaveBeenLastCalledWith(32, { stickX: -1, stickY: 0, tilt: null });
    f.sampled.mockClear();
    f.dial.onState('closed');
    expect(f.view.connected).toBe(false);
    expect(f.sampled).toHaveBeenLastCalledWith(0, { stickX: 0, stickY: 0, tilt: null });
    f.phone.stop();
  });
  it('sends stick axes and explicit release through the sampled sender only', () => {
    const f = playing();
    f.phone.controllerInput({ control: 'move', revision: 4, phase: 'change', value: { x: 0.75, y: -0.5 } });
    expect(f.sampled).toHaveBeenLastCalledWith(0, { stickX: 0.75, stickY: -0.5, tilt: null });
    f.phone.controllerInput({ control: 'move', revision: 4, phase: 'release', value: { x: 0.75, y: -0.5 } });
    expect(f.sampled).toHaveBeenLastCalledWith(0, { stickX: 0, stickY: 0, tilt: null });
    expect(f.sent).toEqual([]); f.phone.stop();
  });
  it('keeps a tap as exactly one action and ignores its release', () => {
    const f = playing();
    f.phone.controllerInput({ control: 'ready', revision: 4, phase: 'choose', value: 'yes' });
    f.phone.controllerInput({ control: 'ready', revision: 4, phase: 'release', value: 'yes' });
    expect(f.sent).toEqual([{ v: 1, t: 'action', rev: 4, viewRev: 8, data: { control: 'ready', value: 'yes' } }]);
    expect(f.sampled).not.toHaveBeenCalled(); f.phone.stop();
  });
  it('preserves axes and simultaneous held buttons on press and release', () => {
    const f = playing();
    f.phone.controllerInput({ control: 'move', revision: 4, phase: 'change', value: { x: 1, y: 0 } });
    for (const [control, phase] of [['cross', 'press'], ['circle', 'press'], ['cross', 'release'], ['circle', 'release']] as const) {
      f.phone.controllerInput({ control, revision: 4, phase, value: phase === 'press' });
    }
    expect(f.sampled.mock.calls.map(call => call[0])).toEqual([0, 16, 48, 32, 0]);
    expect(f.sampled.mock.calls.every(call => call[1].stickX === 1)).toBe(true);
    expect(f.sent).toEqual([]); f.phone.stop();
  });
});

it('DATA-002 / PERF-002 projects confirmed TV settings and guards each remote command', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat();
  const room = (leader: boolean) => { f.dial.onControl({ v: 1, t: 'room', phase: 'lobby', players: 2, leader, team: null }); };
  f.dial.onControl({ v: 1, t: 'picker-state', revision: 1, screen: 'lobby', game: null, reason: null, leaderName: 'Fern', failed: false });
  room(false); f.sent.length = 0;
  f.phone.consoleSettings('open'); expect(f.sent).toHaveLength(1);
  f.sent.length = 0; room(true);
  f.phone.consoleSettings('raise'); expect(f.sent).toEqual([]);
  f.phone.consoleSettings('open');
  expect(f.sent).toHaveLength(1); expect(f.view.settings).toBeFalsy();
  const confirmed = { kind: 'console-settings', screen: 'settings', selected: 0, detail: 'Auto', music: 55, effects: 70 };
  const send = (value: JsonValue) => { f.dial.onControl({ v: 1, t: 'view', rev: 0, view: value }); };
  f.phone.changeName(); expect(f.view.renaming).toBe(true);
  send(confirmed); expect(f.view.settings).toEqual(confirmed);
  expect(f.view.renaming).toBe(true);
  f.sent.length = 0;
  for (const action of ['previous', 'next', 'lower', 'raise', 'close'] as const) f.phone.consoleSettings(action);
  expect(f.sent).toEqual(['previous', 'next', 'lower', 'raise', 'close'].map(action => ({ v: 1, t: 'action', rev: 0, viewRev: null, data: { control: `console-settings-${action}` } })));
  expect(f.view.settings).toEqual(confirmed);
  for (const detail of ['Full', 'Lower']) { send({ ...confirmed, detail }); expect(f.view.settings?.detail).toBe(detail); }
  send({ ...confirmed, selected: 2, effects: 75 }); expect(f.view.settings).toMatchObject({ selected: 2, effects: 75 });
  send({ ...confirmed, selected: 1, music: 60 });
  expect(f.view.settings).toMatchObject({ selected: 1, music: 60 });
  send({ ...confirmed, selected: 9 }); expect(f.view.settings?.selected).toBe(1);
  send({ ...confirmed, screen: 'lobby' }); expect(f.view.settings).toBeNull();
  send(confirmed); room(false); expect(f.view.settings).toEqual(confirmed);
  f.sent.length = 0; f.phone.consoleSettings('raise'); expect(f.sent).toHaveLength(1);
  f.phone.stop();
});

it.each([['Fern 2', false, 'name-taken'], ['Player 3', true, 'name-replaced']] as const)('PLAT-006 preserves %s welcome through mount and authorisation settings projections', (name, replaced, state) => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat(name, replaced);
  const projection = { kind: 'console-settings', screen: 'lobby', selected: 0, detail: 'Auto', music: 55, effects: 70 };
  const send = (screen: string) => { f.dial.onControl({ v: 1, t: 'view', rev: 0, view: { ...projection, screen } }); };
  const notice = f.view.notice;
  send('lobby');
  f.dial.onControl({ v: 1, t: 'picker-state', revision: 1, screen: 'lobby', game: null, reason: null, leaderName: name, failed: false });
  f.dial.onControl({ v: 1, t: 'room', phase: 'lobby', players: 1, leader: true, team: null });
  for (const screen of ['lobby', 'settings', 'lobby']) { send(screen); expect(f.view.state).toBe(state); expect(f.view.notice).toBe(notice); }
  f.phone.changeName(); send('settings'); expect(f.view.state).toBe('lobby'); expect(f.view.renaming).toBe(true);
  send('lobby'); expect(f.view.renaming).toBe(true);
  f.phone.stop();
});

it('CTRL-003 CTRL-007 routes tilt and shake to sampled wire state and clears removed parts', () => {
  const f = fixture(); f.phone.join(CODE,'Fern'); f.seat();
  f.dial.onControl({ v:1,t:'room',phase:'playing',players:2,leader:true,team:null });
  f.dial.onControl({ v:1,t:'layout',rev:1,layout:{ revision:1,controls:[
    { kind:'tilt',id:'lean' }, { kind:'shake',id:'shake',button:'face-bottom' },
    { kind:'button',id:'alternative',button:'face-bottom',label:'Act' },
  ] } });
  f.dial.onControl({ v:1,t:'view',rev:1,view:null });
  f.phone.controllerInput({ control:'lean',revision:1,phase:'change',value:{ x:0.5,y:-1 } });
  expect(f.sampled).toHaveBeenLastCalledWith(0,{ stickX:0,stickY:0,tilt:{ x:0.5,y:-1 } });
  f.phone.controllerInput({ control:'shake',revision:1,phase:'press',value:true });
  expect(f.sampled.mock.calls.at(-1)?.[0]).toBe(2048);
  f.phone.controllerInput({ control:'alternative',revision:1,phase:'press',value:true });
  f.phone.controllerInput({ control:'shake',revision:1,phase:'release',value:false });
  expect(f.sampled.mock.calls.at(-1)?.[0]).toBe(16);
  f.phone.controllerInput({ control:'lean',revision:1,phase:'release',value:{ x:0,y:0 } });
  expect(f.sampled).toHaveBeenLastCalledWith(16,{ stickX:0,stickY:0,tilt:null });
  f.phone.controllerInput({ control:'lean',revision:1,phase:'change',value:{ x:1,y:1 } });
  f.dial.onControl({ v:1,t:'layout',rev:2,layout:{ revision:2,controls:[] } });
  expect(f.sampled).toHaveBeenLastCalledWith(0,{ stickX:0,stickY:0,tilt:null });
  f.phone.stop();
});


it('PLAT-023 / CTRL-001 sends menu presses from any paused phone without sending game inputs', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.dial.onState('control-open'); f.seat();
  f.dial.onControl({ v: 1, t: 'room', phase: 'paused', players: 2, leader: false, team: null });
  f.sent.length = 0; f.sampled.mockClear();
  f.phone.controllerInput({ control: 'console-menu-pad', revision: 0, phase: 'press', value: 'down' });
  f.phone.controllerInput({ control: 'console-menu-choose', revision: 0, phase: 'press', value: true });
  f.phone.controllerInput({ control: 'console-menu-choose', revision: 0, phase: 'release', value: false });
  expect(f.sent).toEqual(['ArrowDown', 'Enter'].map(key => ({ v: 1, t: 'action', rev: 0, viewRev: null, data: { control: 'console-menu', key } })));
  expect(f.sampled).not.toHaveBeenCalled(); f.phone.stop();
});

it('CTRL-001 menu stick enters a direction once until neutral, like a D-pad press', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.dial.onState('control-open'); f.seat();
  f.dial.onControl({ v: 1, t: 'room', phase: 'paused', players: 1, leader: false, team: null });
  const move = (x: number, y: number) => { f.phone.controllerInput({ control: 'console-menu-stick', revision: 0, phase: 'change', value: { x, y } }); };
  const before = f.sent.length;
  move(1, 0); move(0.49, 0); move(0.36, 0); move(0.7, 0.68); move(0.68, 0.7); move(0.9, 0.1); expect(f.sent).toHaveLength(before + 1);
  move(0, 0); move(1, 0); expect(f.sent).toHaveLength(before + 2);
  expect(f.sent.at(-1)).toMatchObject({ data: { control: 'console-menu', key: 'ArrowRight' } });
  f.phone.stop();
});

 it('PLAT-020 leader sends real menu traffic on picker, start and Settings', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.dial.onState('control-open'); f.seat();
  f.dial.onControl({ v: 1, t: 'room', phase: 'lobby', players: 1, leader: true, team: null });
  for (const screen of ['picker', 'start', 'lobby'] as const) {
    f.dial.onControl({ v: 1, t: 'picker-state', revision: 1, screen, game: null, reason: null, leaderName: null, failed: false });
    if (screen === 'lobby') f.dial.onControl({ v: 1, t: 'view', rev: 0, view: { kind: 'console-settings', screen: 'settings', selected: 0, detail: 'Auto', music: 50, effects: 50 } });
    const before = f.sent.length;
    f.phone.controllerInput({ control: 'console-menu-pad', revision: 0, phase: 'press', value: 'down' });
    expect(f.sent).toHaveLength(before + 1);
    expect(f.sent.at(-1)).toMatchObject({ data: { control: 'console-menu', key: 'ArrowDown' } });
  }
  f.phone.stop();
});

it('CTRL-001 menu stick clears its latch on a sub-threshold axis crossing', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.dial.onState('control-open'); f.seat();
  f.dial.onControl({ v: 1, t: 'room', phase: 'paused', players: 1, leader: false, team: null });
  const move = (x: number, y: number) => { f.phone.controllerInput({ control: 'console-menu-stick', revision: 0, phase: 'change', value: { x, y } }); };
  f.sampled.mockClear();
  const before = f.sent.length;
  move(1, 0);
  expect(f.sent).toHaveLength(before + 1);
  expect(f.sent.at(-1)).toMatchObject({ data: { control: 'console-menu', key: 'ArrowRight' } });
  move(0.05, 0.42);
  expect(f.sent).toHaveLength(before + 1);
  move(0.42, 0);
  expect(f.sent).toHaveLength(before + 1);
  move(0.6, 0);
  expect(f.sent).toHaveLength(before + 2);
  expect(f.sent.at(-1)).toMatchObject({ data: { control: 'console-menu', key: 'ArrowRight' } });
  expect(f.sampled).not.toHaveBeenCalled();
  f.phone.stop();
});

it('RZ-032 D-355 scoreboard Circle preserves current action revisions without phone options', () => {
  const f = fixture(); f.phone.join(CODE, 'Leader'); f.seat();
  f.dial.onControl({v:1,t:'room',phase:'playing',players:2,leader:true,team:null});
  f.dial.onControl({v:1,t:'picker-state',screen:'starting',revision:1,game:{id:'rabakz',name:'Rabakz',blurb:'Trivia',min:2,max:8},leaderName:'Leader',reason:null,failed:false});
  f.dial.onControl({v:1,t:'layout',rev:7,layout:{revision:7,controls:[{kind:'options',id:'continue',audience:'leader',options:[{id:'next',label:'Continue'}]}]}});
  f.dial.onControl({v:1,t:'view',rev:9,view:{revision:9,blocks:[]}});
  f.phone.controllerInput({revision:0,control:'console-menu-choose',phase:'press',value:true});
  expect(f.sent.at(-1)).toMatchObject({t:'action',rev:7,viewRev:9,data:{control:'console-menu',key:'Enter'}});
  f.phone.stop();
});

it('PLAT-025 keeps the stick latch across authoritative marker updates', () => {
  const f = fixture(); f.phone.join(CODE,'Fern'); f.seat();
  const setup = {kind:'team-setup',epoch:42,revision:1,screen:'teams',enabled:true,players:[],error:null};
  f.dial.onControl({v:1,t:'view',rev:1,view:setup});
  const move = () => { f.phone.controllerInput({control:'console-menu-stick',revision:0,phase:'change',value:{x:1,y:0}}); };
  f.sent.length=0; move(); expect(f.sent).toHaveLength(1);
  expect(f.sent[0]).toMatchObject({data:{epoch:42}});
  f.dial.onControl({v:1,t:'view',rev:2,view:{...setup,revision:2}});
  move(); expect(f.sent).toHaveLength(1); f.phone.stop();
});

it.each([true, false])('PLAT-023 scoreboard lets leader=%s pause with the current revisions', leader => {
  const f = fixture(); f.phone.join(CODE, 'Player'); f.seat();
  f.dial.onControl({v:1,t:'room',phase:'playing',players:2,leader,team:null});
  f.dial.onControl({v:1,t:'layout',rev:7,layout:{revision:7,controls:[{kind:'options',id:'continue',audience:'leader',options:[{id:'next',label:'Continue'}]}]}});
  f.dial.onControl({v:1,t:'view',rev:9,view:{revision:9,blocks:[]}});
  f.phone.sessionCommand();
  expect(f.sent.at(-1)).toMatchObject({t:'action',rev:7,viewRev:9,data:{control:'console-pause'}});
  f.phone.stop();
});

it.each(['socket-closed', 'negotiation-failed'])('NET-004 advice stays through automatic %s retries', reason => {
  const f = fixture(); f.phone.join(CODE, 'Fern');
  f.feedback.unreachable('relay-limit-reached');
  f.dial.onError(reason); f.clock.advance(1000);
  f.feedback.unreachable(reason); f.dial.onState('closed'); f.clock.advance(2000);
  expect(f.view.state).toBe('could-not-connect'); f.phone.stop();
});


it('PLAT-011 CTRL-001 D-355 Circle reaches the picker after results and the lobby settings projection', () => {
  const f = fixture(); const channel = viewChannel();
  f.phone.join(CODE, 'Fern'); f.seat();
  const send: Parameters<ReturnType<typeof viewChannel>['send']>[1] = message => { f.dial.onControl(message); return true; };
  f.dial.onControl({ v: 1, t: 'room', phase: 'playing', players: 2, leader: true, team: null });
  channel.send({ v: 1, t: 'view', rev: 8, view: { revision: 8, blocks: [] } }, send);
  channel.send({ v: 1, t: 'view', rev: 9, view: { revision: 9, blocks: [] } }, send);
  f.dial.onControl({ v: 1, t: 'room', phase: 'results', players: 2, leader: true, team: null });
  f.dial.onControl({ v: 1, t: 'room', phase: 'lobby', players: 2, leader: true, team: null });
  const picker = { v: 1 as const, t: 'picker-state' as const, screen: 'lobby' as const, revision: 1, game: null, leaderName: 'Fern', reason: null, failed: false };
  f.dial.onControl(picker);
  channel.send({ v: 1, t: 'view', rev: 0, view: { kind: 'console-settings', screen: 'lobby', selected: 0, detail: 'Auto', music: 55, effects: 70 } }, send);
  f.dial.onControl({ ...picker, screen: 'picker', revision: 2 });
  f.phone.controllerInput({ revision: 0, control: 'console-menu-choose', phase: 'press', value: true });
  expect(f.view.gameViewRevision).toBe(1);
  const action = f.sent.at(-1);
  expect(action).toMatchObject({ t: 'action', viewRev: null, data: { control: 'console-menu', key: 'Enter' } });
  expect(channel.receive(action)).toMatchObject({ viewRev: null, data: { control: 'console-menu', key: 'Enter' } });
  f.phone.stop();
});

it('PLAT-011 NFR-REL C-47 results menu presses after a phone reconnect carry no stale game revision', () => {
  const f = fixture(); const channel = viewChannel();
  f.phone.join(CODE, 'Fern'); f.seat();
  const send: Parameters<ReturnType<typeof viewChannel>['send']>[1] = message => { f.dial.onControl(message); return true; };
  f.dial.onControl({ v: 1, t: 'room', phase: 'playing', players: 2, leader: true, team: null });
  channel.send({ v: 1, t: 'view', rev: 8, view: { revision: 8, blocks: [] } }, send);
  f.dial.onControl({ v: 1, t: 'room', phase: 'results', players: 2, leader: true, team: null });
  const fresh = viewChannel();
  f.phone.controllerInput({ revision: 0, control: 'console-menu-choose', phase: 'press', value: true });
  const action = f.sent.at(-1);
  expect(action).toMatchObject({ t: 'action', viewRev: null, data: { control: 'console-menu', key: 'Enter' } });
  expect(fresh.receive(action)).toMatchObject({ viewRev: null, data: { control: 'console-menu', key: 'Enter' } });
  f.phone.stop();
});

it('PERF-030 records a phone output rejected before sending while disconnected', () => {
  const records: Record<string, unknown>[] = [];
  Reflect.set(globalThis, '__kakiSoakPressReceipt', (r: Record<string, unknown>) => records.push(r));
  const f = fixture();
  try {
    f.phone.controllerInput({ control: 'answer', value: '2', revision: 56, phase: 'choose' });
    expect(records.map(r => r.stage)).toEqual(['phone-output', 'phone-drop']);
    expect(records.at(-1)?.reason).toBe('disconnected'); expect(f.sent).toEqual([]);
  } finally { f.phone.stop(); Reflect.deleteProperty(globalThis, '__kakiSoakPressReceipt'); }
});

it('PERF-030 records a gameplay choice reaching a phone after the menu takes over', () => {
  const records: Record<string, unknown>[] = [];
  Reflect.set(globalThis, '__kakiSoakPressReceipt', (r: Record<string, unknown>) => records.push(r));
  const f = fixture();
  try {
    f.phone.join(CODE, 'Fern'); f.seat();
    f.dial.onControl({ v: 1, t: 'room', phase: 'paused', players: 1, leader: true, team: null });
    const before = f.sent.length;
    f.phone.controllerInput({ control: 'answer', value: '2', revision: 56, phase: 'choose' });
    expect(records.at(-1)).toMatchObject({ stage: 'phone-drop', reason: 'menu-took-over' });
    expect(f.sent).toHaveLength(before);
  } finally { f.phone.stop(); Reflect.deleteProperty(globalThis, '__kakiSoakPressReceipt'); }
});

it('C-99 stores a named receipt without replacing the layout (PERF-030)', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat();
  const layout = f.view.gameLayout;
  const receipt = { v: 1 as const, t: 'action-receipt' as const, rev: 1, control: 'answer', value: '0', reason: 'closed' };
  f.dial.onControl(receipt);
  expect(f.view.actionReceipt).toEqual(receipt);
  expect(f.view.gameLayout).toBe(layout);
  f.phone.stop();
});

it('PERF-030 exposes named phone receipts to the development soak observer', () => {
  const probe = vi.fn(); vi.stubGlobal('__kakiSoakPressReceipt', probe);
  const f = fixture();
  try {
    f.phone.join(CODE, 'Fern');
    f.dial.onControl({ v: 1, t: 'action-receipt', rev: 1, control: 'answer', value: '0', reason: 'closed' });
    expect(probe).toHaveBeenLastCalledWith(expect.objectContaining({ stage: 'phone-receipt', controlId: 'answer', reason: 'closed', accepted: false }));
    f.dial.onControl({ v: 1, t: 'action-receipt', rev: 1, control: 'answer', value: '0', reason: null });
    expect(probe).toHaveBeenLastCalledWith(expect.objectContaining({ accepted: true, reason: null }));
  } finally { f.phone.stop(); vi.unstubAllGlobals(); }
});

it('CTRL-001 D-454 leader stick moves its own team marker while faces retain navigation', () => {
  const f = fixture(); f.phone.join(CODE, 'Leader'); f.seat();
  f.dial.onControl({ v:1,t:'room',phase:'lobby',players:2,leader:true,team:null });
  f.dial.onControl({ v:1,t:'view',rev:1,view:{kind:'team-setup',epoch:42,revision:1,screen:'teams',enabled:true,players:[],error:null} });
  f.phone.controllerInput({ control:'console-menu-stick',revision:0,phase:'change',value:{x:1,y:0} });
  expect(f.sent.at(-1)).toMatchObject({ data:{ key:'ArrowRight', navigation:false, direct:true } });
  f.phone.controllerInput({ control:'console-menu-stick',revision:0,phase:'change',value:{x:0,y:-1} });
  expect(f.sent.at(-1)).toMatchObject({ data:{ key:'ArrowUp', navigation:true } });
  f.phone.controllerInput({ control:'console-menu-choose',revision:0,phase:'press',value:true });
  expect(f.sent.at(-1)).toMatchObject({ data:{ key:'Enter', navigation:true, direct:false } });
  f.phone.stop();
});
it('CTRL-002 D-454 drops disabled stick and face outputs before the game sender', () => {
  const f = fixture(); f.phone.join(CODE, 'Fern'); f.seat();
  f.dial.onControl({ v:1,t:'room',phase:'playing',players:2,leader:true,team:null });
  f.dial.onControl({ v:1,t:'layout',rev:1,layout:{revision:1,controls:[
    {kind:'stick',id:'move',disabled:true}, {kind:'button',id:'act',button:'face-right',label:'Act',disabled:true},
  ]} });
  f.sampled.mockClear(); const sent = f.sent.length;
  f.phone.controllerInput({ control:'move',revision:1,phase:'change',value:{x:1,y:0} });
  f.phone.controllerInput({ control:'act',revision:1,phase:'press',value:true });
  expect(f.sampled).not.toHaveBeenCalled(); expect(f.sent).toHaveLength(sent);
  f.phone.stop();
});
