import { expect, it, vi } from 'vitest';
import type { SessionTransportEvent } from '@kaki/platform';
import { applyPhoneEvent, createRoom } from '@kaki/platform';
import { createInputBuffer } from '@kaki/sim-core';
import type { HostInput } from '@kaki/netcode';
import type { SessionPeer } from './session-links';
import { sessionLinks } from './session-links';
import { viewChannel } from './view-channel';
it('C-16 uses authenticated links for control output, revisions, taps and binary inputs (NET-001)', () => {
  const links = sessionLinks();
  const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
  const buffer = createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 });
  let input: HostInput | undefined;
  const sendHost = vi.fn<SessionPeer['sendHost']>(() => true); const receive = vi.fn();
  links.peer('a', { sendHost, bindInput(next) { input = next; } }); links.setup(room, buffer);
  const unsubscribe = links.transport.subscribe(receive);
  expect(input?.receiveInput({ seq: 0, stickX: 0, stickY: 0, tilt: null, buttons: 16, history: [] })).toBe(true);
  expect(buffer.sample().get('seat-1')?.pressed).toBe(16);
  links.transport.sendLayout('a', { revision: 2, controls: [] });
  links.transport.sendPrivateView('a', { revision: 3, blocks: [] });
  expect(sendHost.mock.calls.map(([m]) => m)).toEqual([
    { v: 1, t: 'layout', rev: 0, layout: { revision: 0, controls: [] } },
    { v: 1, t: 'view', rev: 0, view: { revision: 0, blocks: [] } },
  ]);
  const action = { v: 1, t: 'action', rev: 0, viewRev: 0, data: { control: 'answer', value: 1 } };
  links.control('stranger', action); links.control('a', { ...action, viewRev: 2 }); expect(receive).not.toHaveBeenCalled();
  links.control('a', action); expect(receive).toHaveBeenLastCalledWith({ type: 'tap', connectionId: 'a', receivedAt: expect.any(Number) as number, action: { revision: 2, control: 'answer', value: 1 } });
  links.dropped('a'); expect(receive).toHaveBeenLastCalledWith({ type: 'connection', connectionId: 'a', connected: false });
  expect(input?.receiveInput({ seq: 1, stickX: 0, stickY: 0, tilt: null, buttons: 16, history: [] })).toBe(false);
  unsubscribe(); links.stop();
});

it('per-phone view counters increment by one across clears, retries and game revisions', () => {
  const links = sessionLinks();
  const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
  const sendHost = vi.fn<SessionPeer['sendHost']>(() => true); const receive = vi.fn();
  links.peer('a', { sendHost, bindInput() { /* No controller in this test. */ } });
  links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
  const unsubscribe = links.transport.subscribe(receive);
  links.transport.sendLayout('a', { revision: 0, controls: [] });
  links.transport.sendPrivateView('a', { revision: 99, blocks: [] });
  links.transport.sendPrivateView('a', null);
  links.control('a', { v: 1, t: 'action', rev: 0, viewRev: 1, data: { control: 'skip' } });
  expect(receive).toHaveBeenCalledOnce();
  sendHost.mockReturnValueOnce(false); links.transport.sendPrivateView('a', { revision: 400, blocks: [] });
  links.transport.sendPrivateView('a', { revision: 400, blocks: [] });
  unsubscribe(); links.transport.subscribe(receive); links.transport.sendPrivateView('a', null);
  expect(sendHost.mock.calls.map(([message]) => message.t === 'view' ? message.rev : -1)).toEqual([-1, 0, 1, 2, 2, 3]);
  links.stop();
});
it('bind rejects disconnected and nonmember peers; control rejects a stranger with a valid viewRev', () => {
  const links = sessionLinks();
  const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
  const buffer = createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 });
  const bind = vi.fn(); const stranger = vi.fn(); const receive = vi.fn(); let bound: HostInput | undefined;
  links.peer('a', { sendHost: () => true, bindInput(next) { bound = next; bind(); } });
  links.peer('stranger', { sendHost: () => true, bindInput: stranger });
  links.setup({ ...room, players: room.players.map(p => ({ ...p, disconnectedAt: 10 })) }, buffer);
  links.transport.subscribe(receive); expect(bind).not.toHaveBeenCalled(); expect(stranger).not.toHaveBeenCalled();
  links.updateRoom(room); expect(bind).toHaveBeenCalledOnce();
  links.transport.sendPrivateView('stranger', null);
  links.control('stranger', { v: 1, t: 'action', rev: 0, viewRev: 0, data: { control: 'answer', value: 1 } });
  expect(receive).not.toHaveBeenCalled();
  links.updateRoom({ ...room, players: [] });
  expect(bound?.receiveInput({ seq: 1, stickX: 0, stickY: 0, tilt: null, buttons: 16, history: [] })).toBe(false);
  links.stop();
});

it('PLAT-022 start, results, picker, start again deliver fresh layout revisions on the same phones', () => {
  const links = sessionLinks();
  let room = createRoom();
  for (const id of ['a', 'b']) room = applyPhoneEvent(room, { deviceId: id, connectionId: id }, { type: 'join', name: id, seatToken: id.repeat(32) }, 0).state;
  const delivered = new Map<string, number[]>();
  for (const id of ['a', 'b']) {
    delivered.set(id, []);
    links.peer(id, { bindInput() { /* No binary inputs in this case. */ }, sendHost(message) {
      if (message.t === 'layout') {
        const revisions = delivered.get(id);
        if (!revisions) throw new Error('Missing phone');
        if (message.rev <= (revisions.at(-1) ?? -1)) return false;
        revisions.push(message.rev);
      }
      return true;
    } });
  }
  links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
  let unsubscribe = links.transport.subscribe(() => undefined);
  for (const id of ['a', 'b']) links.transport.sendLayout(id, { revision: 1, controls: [] });
  links.updateRoom({ ...room, phase: 'results' }); unsubscribe();
  links.updateRoom({ ...room, phase: 'lobby' });
  const receive = vi.fn(); unsubscribe = links.transport.subscribe(receive);
  for (const id of ['a', 'b']) {
    links.transport.sendPrivateView(id, null);
    expect(links.transport.sendLayout(id, { revision: 1, controls: [] })).toBe(true);
    links.control(id, { v: 1, t: 'action', rev: 0, viewRev: 0, data: { control: 'answer' } });
    links.control(id, { v: 1, t: 'action', rev: 1, viewRev: 0, data: { control: 'answer' } });
    expect(delivered.get(id)).toEqual([0, 1]);
  }
  expect(receive).toHaveBeenCalledTimes(2);
  expect(receive).toHaveBeenCalledWith({ type: 'tap', connectionId: 'a', receivedAt: expect.any(Number) as number, action: { control: 'answer', revision: 1 } });
  unsubscribe(); links.stop();
});

it('PLAT-022 failed layout sends do not count and drop restarts the counter', () => {
  const links = sessionLinks(); const sendHost = vi.fn<SessionPeer['sendHost']>(() => true);
  const peer = { sendHost, bindInput() { /* No binary input in this test. */ } }; links.peer('a', peer);
  const layout = { revision: 42, controls: [] };
  sendHost.mockReturnValueOnce(false);
  expect(links.transport.sendLayout('a', layout)).toBe(false);
  expect(links.transport.sendLayout('a', layout)).toBe(true);
  links.transport.sendLayout('a', layout); links.dropped('a'); links.peer('a', peer); links.transport.sendLayout('a', layout);
  expect(sendHost.mock.calls.map(([message]) => message)).toMatchObject([{ rev: 0, layout: { revision: 0 } }, { rev: 0, layout: { revision: 0 } }, { rev: 1, layout: { revision: 1 } }, { rev: 0, layout: { revision: 0 } }]);
  links.stop();
});

it('CTRL-009 local controls use the phone layout, view and scalar validation', () => {
  const links = sessionLinks();
  const room = applyPhoneEvent(createRoom(), { deviceId: 'tv', connectionId: 'tv' }, { type: 'join', name: 'TV', seatToken: '1'.repeat(32) }, 0).state;
  let send: ((message: unknown) => void) | undefined;
  links.peer('tv', { sendHost: () => true, bindInput() { /* No binary inputs. */ }, bindControl(next) { send = message => { next(message as Parameters<typeof next>[0]); }; } });
  links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
  const receive = vi.fn<(event: SessionTransportEvent) => void>(); links.transport.subscribe(receive);
  links.transport.sendLayout('tv', { revision: 7, controls: [] });
  links.transport.sendPrivateView('tv', null);
  const action = { v: 1, t: 'action', rev: 0, viewRev: 0, data: { control: 'ready', value: 'ready' } };
  send?.({ ...action, rev: 7 });
  send?.({ ...action, viewRev: 1 });
  for (const value of [true, null, {}, []]) send?.({ ...action, data: { control: 'ready', value } });
  expect(receive).not.toHaveBeenCalled();
  for (const value of ['ready', 1]) send?.({ ...action, data: { control: 'ready', value } });
  expect(receive.mock.calls.map(([event]) => event.type === 'tap' ? event.action : null)).toEqual([
    { control: 'ready', revision: 7, value: 'ready' }, { control: 'ready', revision: 7, value: 1 },
  ]);
  links.stop(); send?.(action); expect(receive).toHaveBeenCalledTimes(2);
});
it.each(['gold', 'green'] as const)('PLAT-025 pause and resume preserve %s identity', team => {
  const links = sessionLinks();
  const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
  const sendHost = vi.fn<SessionPeer['sendHost']>(() => true);
  links.peer('a', { sendHost, bindInput() { /* no gameplay input needed */ } });
  links.setup({ ...room, players: room.players.map(p => ({ ...p, team })) }, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
  for (const paused of [true, false]) {
    links.transport.status('a', paused, 0);
    expect(sendHost).toHaveBeenLastCalledWith(expect.objectContaining({ phase: paused ? 'paused' : 'playing', team: { id: team === 'gold' ? 2 : 3, name: team === 'gold' ? 'Gold' : 'Green' } }));
  }
  links.stop();
});

it('PERF-030 observes successful sends after both wire revision rewrites', () => {
  const observed = vi.fn<NonNullable<typeof globalThis.__kakiSoak>>(); globalThis.__kakiSoak = observed;
  try {
    const links = sessionLinks();
    const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
    const sendHost = vi.fn<SessionPeer['sendHost']>(() => true);
    links.peer('a', { sendHost, bindInput() { /* No input needed. */ } });
    links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
    links.transport.sendLayout('a', { revision: 900, controls: [] });
    links.transport.sendPrivateView('a', { revision: 123456, blocks: [] });
    sendHost.mockReturnValueOnce(false);
    links.transport.sendPrivateView('a', { revision: 123457, blocks: [] });
    links.transport.sendPrivateView('a', null);
    links.transport.sendPrivateView('a', { revision: 12, blocks: [] });
    expect(observed.mock.calls.map(([event]) => event)).toEqual([
      { kind: 'layout', seat: 1, revision: 0 },
      { kind: 'view', seat: 1, revision: 0 },
      { kind: 'view', seat: 1, revision: 2 },
    ]);
    links.stop();
  } finally { globalThis.__kakiSoak = undefined; }
});

it.each(['unchanged', 'disabled', 'absent', 'label', 'value', 'kind'] as const)('C-49 stale wire/view tap: %s (NFR-REL)', change => {
  const links = sessionLinks();
  const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
  links.peer('a', { sendHost: () => true, bindInput() { /* No binary input. */ } });
  links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
  const receive = vi.fn(); links.transport.subscribe(receive);
  const options = ['0', '1', '2', '3'].map(id => ({ id, label: `Answer ${id}` }));
  links.transport.sendLayout('a', { revision: 10, controls: [{ kind: 'options', id: 'answer', options }] });
  links.transport.sendPrivateView('a', { revision: 10, blocks: [] });
  links.transport.sendLayout('a', { revision: 11, controls: change === 'absent' ? [] : change === 'kind' ? [{ kind: 'swipe', id: 'answer' }] : [{ kind: 'options', id: 'answer', options: options.map(o => o.id !== '3' ? { ...o, state: 'disabled' } : {
    ...o, ...(change === 'disabled' ? { state: 'disabled' } : {}), ...(change === 'label' ? { label: 'New question' } : {}), ...(change === 'value' ? { id: 'other' } : {}),
  }) }] });
  links.transport.sendPrivateView('a', { revision: 11, blocks: [] });
  const receipt = vi.fn<NonNullable<typeof globalThis.__kakiSoakTapReceipt>>(); globalThis.__kakiSoakTapReceipt = receipt;
  links.control('a', { v: 1, t: 'action', rev: 0, viewRev: 0, data: { control: 'answer', value: '3' } });
  globalThis.__kakiSoakTapReceipt = undefined;
  // C-99: a tap on the displayed (previous) layout inside the retired window reaches the game, so the soak sees no superseded drop.
  expect(receipt).not.toHaveBeenCalled();
  if (change === 'unchanged') {
    expect(receive).toHaveBeenCalledExactlyOnceWith({ type: 'tap', connectionId: 'a', receivedAt: expect.any(Number) as number, action: { control: 'answer', value: '3', revision: 10 } });
    expect(links.tapDrops.superseded).toBe(0);
  } else {
    expect(receive).toHaveBeenCalledExactlyOnceWith({ type: 'tap', connectionId: 'a', receivedAt: expect.any(Number) as number, action: { control: 'answer', value: '3', revision: 10 } });
    expect(links.tapDrops.superseded).toBe(0);
  }
  links.stop();
});

it('PERF-030 records pre-validation control drops including unknown players', () => {
  const receipts: Record<string, unknown>[] = [];
  Reflect.set(globalThis, '__kakiSoakPressReceipt', (r: Record<string, unknown>) => receipts.push(r));
  try {
    const links = sessionLinks();
    links.control('a', null);
    links.transport.subscribe(() => undefined);
    links.control('a', null);
    const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
    links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
    links.control('a', null);
    links.control('a', { v: 1, t: 'hello', name: 'Fern' });
    links.control('a', { v: 1, t: 'action', rev: 0, viewRev: null, data: { control: 'answer', value: '2' } });
    expect(receipts.map(r => r.reason)).toEqual(['no-receiver', 'player-not-found', 'invalid-message', 'not-action', 'no-layout']);
    links.updateRoom({ ...room, players: room.players.map(p => ({ ...p, disconnectedAt: 1 })) });
    links.control('a', null);
    expect(receipts.at(-1)?.reason).toBe('player-disconnected');
  } finally { Reflect.deleteProperty(globalThis, '__kakiSoakPressReceipt'); }
});

it.each(['cosmetic', 'next-question', 'disabled', 'removed', 'kind', 'audience', 'changed-back'] as const)('C-60 pruned wire revision: %s (PLAT-030, CTRL-001)', change => {
  const links = sessionLinks();
  const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
  links.peer('a', { sendHost: () => true, bindInput() { /* No binary input. */ } });
  links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
  const receive = vi.fn(); links.transport.subscribe(receive);
  links.transport.sendPrivateView('a', { revision: 0, blocks: [] });
  for (let revision = 0; revision < 10; revision++) {
    links.transport.sendLayout('a', { revision, controls: revision > 0 && change === 'removed' ? [] : revision > 0 && change === 'kind' ? [{ kind: 'swipe', id: 'answer' }] : [{
      kind: 'options', id: 'answer', ...(revision > 0 && change === 'audience' ? { audience: 'leader' as const } : {}),
      options: [{ id: change === 'changed-back' && revision === 1 ? 'other' : 'yes', label: `Yes ${String(revision)}`,
        ...(revision > 0 && change === 'disabled' ? { state: 'disabled' as const } : {}) }],
    }] });
    if (change === 'next-question') links.transport.sendPrivateView('a', { revision, blocks: [] });
  }
  links.control('a', { v: 1, t: 'action', rev: 0, viewRev: 0, data: { control: 'answer', value: 'yes' } });
  expect(receive).toHaveBeenCalledTimes(change === 'cosmetic' ? 1 : 0);
  expect(links.tapDrops.superseded).toBe(change === 'cosmetic' ? 0 : 1);
  links.stop();
});


it('C-80 records one named receipt for every entry refusal (CTRL-001, PLAT-030)', () => {
  const receipts: Record<string, unknown>[] = [];
  vi.stubGlobal('__kakiSoakPressReceipt', (receipt: Record<string, unknown>) => { receipts.push(receipt); });
  try {
    const links = sessionLinks();
    const action = { v: 1, t: 'action', rev: 0, viewRev: null, data: { control: 'answer', value: 'yes' } };
    links.control('a', action);
    const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
    links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
    links.peer('a', { sendHost: () => true, bindInput() { /* No binary input. */ } }); links.transport.subscribe(() => { /* Refusals never forward. */ });
    links.control('stranger', action); links.control('a', { ...action, v: 2 }); links.control('a', action);
    links.transport.sendLayout('a', { revision: 0, controls: [] });
    links.control('a', { ...action, data: {} }); links.control('a', { ...action, data: { control: 'answer', value: true } });
    links.control('a', { ...action, rev: 999 });
    links.updateRoom({ ...room, players: room.players.map(p => ({ ...p, disconnectedAt: 0 })) }); links.control('a', action);
    expect(receipts.find(r => r.reason === 'superseded')).toMatchObject({ currentView: null, sendingView: null, viewKnown: true, currentWire: 0, previousWire: null, currentLayout: { revision: 0, controls: [] } });
    expect(receipts.map(r => r.reason)).toEqual(['no-receiver', 'player-not-found', 'invalid-message', 'no-layout', 'invalid-data', 'invalid-value', 'superseded', 'player-disconnected']);
    links.stop();
  } finally { vi.unstubAllGlobals(); }
});


it.each(['newest', 'previous-question', 'disabled', 'cosmetic'] as const)('C-93 sent-view delivery window: %s (PLAT-030, PERF-030)', mode => {
  const links = sessionLinks();
  const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
  const receive = vi.fn();
  let respond = false;
  const channel = viewChannel('a');
  let queueTap: (() => void) | undefined;
  const deliver = () => { const tap = queueTap; queueTap = undefined; tap?.(); return true; };
  // Earlier shell/session traffic accounts for the phone/source counter offset.
  for (let rev = 0; rev < 126; rev++) channel.send({ v: 1, t: 'view', rev, view: null }, () => true);
  links.peer('a', { bindInput() { /* No binary input. */ }, sendHost(message) {
    return channel.send(message, wire => {
      if (respond && wire.t === 'view') {
        // Receive after the wire mapper records the successful send, but before
        // the session bridge's sendHost call returns to record its source view.
        queueTap = () => { links.control('a', channel.receive({ v: 1, t: 'action', rev: mode === 'previous-question' || mode === 'cosmetic' ? 0 : 1,
          viewRev: mode === 'previous-question' ? 126 : wire.rev, data: { control: 'answer', value: '2' } })); };
      }
      return true;
    }) && deliver();
  } });
  links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
  links.transport.subscribe(receive);
  const answer = { kind: 'options' as const, id: 'answer', options: [{ id: '2', label: 'First question' }] };
  const controls = [answer];
  links.transport.sendLayout('a', { revision: 0, controls });
  links.transport.sendPrivateView('a', { revision: 0, blocks: [] });
  links.transport.sendPrivateView('a', { revision: 0, blocks: [] });
  links.transport.sendLayout('a', { revision: 1, controls: [{ ...answer, options: [{ id: '2', label: mode === 'previous-question' ? 'Next question' : 'First question',
    ...(mode === 'disabled' ? { state: 'disabled' as const } : {}) }] }] });
  respond = true;
  links.transport.sendPrivateView('a', { revision: 1, blocks: [] });
  expect(receive).toHaveBeenCalledTimes(mode === 'newest' || mode === 'cosmetic' || mode === 'previous-question' ? 1 : 0);
  expect(links.tapDrops.superseded).toBe(mode === 'newest' || mode === 'cosmetic' || mode === 'previous-question' ? 0 : 1);
  links.stop();
});

it.each(['inside', 'boundary', 'outside', 'missing', 'disabled', 'older'] as const)('C-99 retained layout %s (RZ-006, PLAT-030)', scenario => {
  let now = 0;
  const links = sessionLinks(() => now);
  const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
  const sendHost = vi.fn<SessionPeer['sendHost']>(() => true);
  links.peer('a', { sendHost, bindInput() { /* Tap-only. */ } });
  links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
  const receive = vi.fn(); links.transport.subscribe(receive);
  links.transport.sendPrivateView('a', null);
  links.transport.sendLayout('a', { revision: 7, controls: [{ kind: 'options', id: 'answer', options: [{ id: '0', label: 'Right', ...(scenario === 'disabled' ? { state: 'disabled' as const } : {}) }] }] });
  now = 100;
  // The host has sent N+1, but the phone is still displaying N.
  links.transport.sendLayout('a', { revision: 8, controls: [] });
  if (scenario === 'older') links.transport.sendLayout('a', { revision: 9, controls: [] });
  now += scenario === 'outside' ? 501 : scenario === 'boundary' ? 500 : 100;
  links.control('a', { v: 1, t: 'action', rev: 0, viewRev: 0, data: { control: scenario === 'missing' ? 'missing' : 'answer', value: '0' } });
  if (scenario === 'inside' || scenario === 'boundary') expect(receive).toHaveBeenCalledExactlyOnceWith({ type: 'tap', connectionId: 'a', receivedAt: now, action: { revision: 7, control: 'answer', value: '0' } });
  else {
    expect(receive).not.toHaveBeenCalled();
    expect(sendHost).toHaveBeenLastCalledWith(expect.objectContaining({ t: 'action-receipt', reason: 'superseded' }));
  }
  links.stop();
});

it('C-99 malformed control ids still get validating private receipts', async () => {
  const { validateHostMessage } = await import('@kaki/protocol');
  const links = sessionLinks();
  const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
  const sendHost = vi.fn<SessionPeer['sendHost']>(() => true);
  links.peer('a', { sendHost, bindInput() { /* No binary inputs. */ } });
  links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
  links.transport.subscribe(() => { /* Receipt validation only. */ });
  for (const control of ['', '\u0000'.repeat(200), 'x'.repeat(200)]) {
    links.control('a', { v: 1, t: 'action', rev: 0, viewRev: 0, data: { control } });
    const receipt = sendHost.mock.lastCall?.[0];
    expect(receipt).toMatchObject({ t: 'action-receipt', reason: 'no-layout' });
    expect(validateHostMessage(receipt).ok).toBe(true);
  }
  links.stop();
});


it('C-99 shell-owned taps never receive session refusal receipts (PERF-030)', () => {
  const links = sessionLinks();
  const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
  const sendHost = vi.fn<SessionPeer['sendHost']>(() => true);
  const receive = vi.fn();
  for (const id of ['a', 'new']) links.peer(id, { sendHost, bindInput() { /* Tap-only. */ } });
  links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
  const tap = (id: string, control: string) => { links.control(id, { v: 1, t: 'action', rev: 0, viewRev: null, data: { control } }); };
  // Lobby team setup has no session subscriber.
  tap('a', 'teams-toggle');
  expect(sendHost).not.toHaveBeenCalled();
  links.transport.subscribe(receive);
  // Room handling owns the claim even before the new connection has a seat.
  tap('new', 'rejoin-seat');
  expect(sendHost).not.toHaveBeenCalled();
  // A successful claim or team start can synchronously install a session. Its
  // missing/stale game layout must not turn the shell outcome into a refusal.
  for (const control of ['setting', 'teams-focus', 'teams-dismiss', 'teams-toggle', 'teams-back', 'teams-start', 'teams-switch', 'teams-move', 'rejoin-seat']) tap('a', control);
  expect(sendHost).not.toHaveBeenCalled();
  links.transport.sendLayout('a', { revision: 1, controls: [] });
  sendHost.mockClear();
  tap('a', 'teams-start');
  expect(sendHost).not.toHaveBeenCalled();
  links.control('a', { v: 1, t: 'action', rev: 999, viewRev: null, data: { control: 'teams-start' } });
  expect(sendHost).not.toHaveBeenCalled();
  expect(receive).not.toHaveBeenCalled();
  // An actual game refusal still has a named private receipt.
  links.control('a', { v: 1, t: 'action', rev: 999, viewRev: null, data: { control: 'answer', value: '0' } });
  expect(sendHost).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ t: 'action-receipt', reason: 'superseded', control: 'answer' }));
  links.stop();
});

it('PERF-030 throwing layout/view observer preserves delivery and continuity updates', () => {
  globalThis.__kakiSoak = () => { throw new Error('observer'); };
  const links = sessionLinks();
  try {
    const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
    const sendHost = vi.fn<SessionPeer['sendHost']>(() => true);
    links.peer('a', { sendHost, bindInput() { /* No input needed. */ } });
    links.setup(room, createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }));
    expect(links.transport.sendLayout('a', { revision: 900, controls: [] })).toBe(true);
    expect(links.transport.sendPrivateView('a', { revision: 123, blocks: [] })).toBe(true);
    expect(links.transport.sendPrivateView('a', { revision: 124, blocks: [] })).toBe(true);
    expect(sendHost).toHaveBeenCalledTimes(3);
  } finally { links.stop(); globalThis.__kakiSoak = undefined; }
});

it('PERF-030 records accepted host control frames and isolates a throwing DEV observer', () => {
  const links = sessionLinks();
  const room = applyPhoneEvent(createRoom(), { deviceId: 'd', connectionId: 'a' }, { type: 'join', name: 'Fern', seatToken: '1'.repeat(32) }, 0).state;
  const buffer = createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 });
  let input: HostInput | undefined;
  links.peer('a', { sendHost: () => true, bindInput(next) { input = next; } });
  links.setup(room, buffer);
  links.transport.subscribe(() => undefined);
  links.transport.sendLayout('a', { revision: 0, controls: [{ kind: 'stick', id: 'move' }] });
  const observer = vi.fn();
  vi.stubGlobal('__kakiSoakControlReceipt', observer);
  try {
    const frame = { seq: 1, stickX: 0, stickY: 0, tilt: null, buttons: 0, history: [] };
    expect(input?.receiveInput(frame)).toBe(true);
    expect(observer).toHaveBeenCalledWith({ at: expect.any(Number) as number, seat: 1, control: 'move', seq: 1, held: false });
    observer.mockImplementation(() => { throw Error('diagnostic'); });
    expect(input?.receiveInput({ ...frame, seq: 2, stickX: 127 })).toBe(true);
    expect(buffer.sample().get('seat-1')?.axes[0]).toBe(1);
    input?.pause();
    observer.mockClear();
    expect(input?.receiveInput({ ...frame, seq: 3 })).toBe(false);
    expect(observer).not.toHaveBeenCalled();
  } finally { vi.unstubAllGlobals(); links.stop(); }
});
