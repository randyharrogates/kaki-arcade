import { afterEach, expect, it, vi } from 'vitest';
import { CONTROL_CHANNEL_LABEL } from '@kaki/protocol';
import { createPeer } from '@kaki/netcode';
import type { Channel, PeerConnection } from '@kaki/netcode';
import type { GameModule, RoomState } from '@kaki/platform';
import { createHost } from './host';
import type { DialCallbacks } from './host';
import { createSessionAdapter } from './session-adapter';
import { viewChannel } from './view-channel';
import { sessionLinks } from './session-links';

afterEach(() => vi.unstubAllGlobals());

// Only the RTC boundary is fake: peer decoding, host admission/routing, wire mapping,
// adapter, session queue and driveStep all run their production implementations.
it.each(['current', 'stale-view', 'allowance', 'both'])('C-80 real host applies eligible current-layout tap: %s (CTRL-001, PLAT-030, PERF-030)', async mode => {
  const channels: Channel[] = [];
  const pc: PeerConnection = {
    connectionState: 'connected', onconnectionstatechange: null, onicecandidate: null, ondatachannel: null,
    createDataChannel(label) {
      const channel: Channel = { label, readyState: 'open', bufferedAmount: 0, binaryType: '', onerror: null, onopen: null, onclose: null, onmessage: null, send() { /* RTC boundary. */ }, close() { /* RTC boundary. */ } };
      channels.push(channel); return channel;
    },
    createOffer: () => Promise.resolve({ type: 'offer', sdp: 'offer' }), createAnswer: () => Promise.resolve({ type: 'answer', sdp: 'answer' }),
    setLocalDescription: () => Promise.resolve(), setRemoteDescription: () => Promise.resolve(), addIceCandidate: () => Promise.resolve(), close() { /* RTC boundary. */ },
  };
  const clock = { now: () => 0, schedule: () => 0, cancel() { /* No scheduled tasks run here. */ } };
  const links = sessionLinks();
  const channel = viewChannel();
  let frame: ((ms: number) => void) | undefined;
  let applied = 0;
  const game: GameModule<number, object, number> = {
    meta: { id: 'test', name: 'Test', blurb: 'Test', players: { min: 1, max: 8 }, teams: 'none', coop: false, solo: true, localSeat: 'play', midGameJoin: true },
    settings: { fields: [] }, init: () => 0, join: s => s, leave: s => s,
    step(s, input) { applied += input.actions.length; return s + input.actions.length; },
    publicView: s => s, privateView: () => null,
    controllerLayout: () => ({ revision: 0, controls: [{ kind: 'options', id: 'answer', options: [{ id: '2', label: 'Eligible' }] }] }),
    assets: () => [], secrets: () => [], isOver: () => false, results: () => ({ mode: 'players', players: [] }),
  };
  const adapter = createSessionAdapter({ transport: links.transport, frames: { subscribe(next) { frame = next; return () => { frame = undefined; }; } },
    load: () => Promise.resolve({ game }), prepare: () => Promise.resolve({ settings: {}, context: { data: {}, saved: null, teams: false, firstInRoom: false } }),
    assets: () => Promise.resolve(), seed: () => 1, display() { /* No DOM. */ }, event() { /* No shell transitions. */ },
  });
  let callbacks: DialCallbacks | undefined;
  let room: RoomState | undefined;
  const host = createHost({ clock, storage: { getItem: () => null, setItem() { /* No persistence. */ }, removeItem() { /* No persistence. */ } }, mintToken: () => 's'.repeat(32),
    dial: (_credentials, next) => { callbacks = next; return Promise.resolve({ credentials: { code: 'H7KQ9MXR', hostToken: 'h'.repeat(32) }, reopened: false, stop() { /* No signalling socket. */ } }); },
    session: { start: () => Promise.resolve(), control: (id, message) => { links.control(id, message); }, updateRoom(next) { links.updateRoom(next); adapter.updateRoom(next); } },
  }, next => { room = next.room; });
  await host.start();
  const peer = createPeer({ role: 'host', connectionId: 'a', clock, factory: () => pc, ice: { servers: [], ttlS: 0, relay: 'off' },
    signal() { /* No negotiation needed. */ }, onState() { /* Channels start open. */ }, onControl(message) { const mapped = channel.receive(message); if (mapped !== null) callbacks?.control('a', mapped); }, onLink() { /* No link polling. */ }, onError(error) { throw new Error(error); },
  });
  const wrapped = { ...peer, sendHost: (message: Parameters<typeof peer.sendHost>[0]) => channel.send(message, (m, revisioned) => peer.sendHost(m, revisioned)) };
  callbacks?.peer('a', wrapped); links.peer('a', wrapped);
  const control = channels.find(c => c.label === CONTROL_CHANNEL_LABEL);
  expect(control).toBeDefined();
  const send = (message: unknown) => control?.onmessage?.({ data: JSON.stringify(message) });
  send({ v: 1, t: 'hello', name: 'Fern' });
  if (!room) throw new Error('No authenticated room');
  links.setup(room, adapter.buffer); await adapter.start('test', room);
  // Exhaust the 200 non-action tokens without advancing the receive clock.
  if (mode === 'allowance' || mode === 'both') for (let i = 0; i < 200; i++) send({ v: 1, t: 'set-name', name: 'Fern' });
  // Advance only the private view: the currently displayed option remains eligible.
  if (mode === 'stale-view' || mode === 'both') links.transport.sendPrivateView('a', null);
  const receipts: Record<string, unknown>[] = [];
  vi.stubGlobal('__kakiSoakPressReceipt', (receipt: Record<string, unknown>) => { receipts.push(receipt); });
  send({ v: 1, t: 'action', rev: 0, viewRev: 0, data: { control: 'answer', value: '2' } });
  frame?.(17);
  expect(applied, JSON.stringify(receipts)).toBe(1);
  expect(receipts.filter(r => r.stage === 'host-drop')).toEqual([]);
  expect(receipts.filter(r => r.stage === 'host-forward')).toHaveLength(1);
  adapter.stop(); links.stop(); peer.close(); host.stop();
});
