import { afterEach, expect, it, vi } from 'vitest';
import type { PhoneReconnectDial, RoomState } from '@kaki/platform';
import { CONTROL_CHANNEL_LABEL } from '@kaki/protocol';
import type { HostMessage, PhoneMessage } from '@kaki/protocol';
import { createPeer } from '@kaki/netcode';
import type { Channel, PeerConnection } from '@kaki/netcode';
import { createHost } from './host';
import type { DialCallbacks } from './host';
import { createPhone, phoneView } from './phone';
import { createSessionAdapter } from './session-adapter';
import type { LoadedGame } from './session-adapter';
import { sessionLinks } from './session-links';
import { viewChannel } from './view-channel';
import { Clock, MemoryStorage, CODE, SECRET, settle } from './testing.fixture';
import { rabakz, DEFAULT_SETTINGS, QUESTION_DATA } from '../../../games/rabakz/src';
import { peekPoker } from '../../../games/peek-poker/src';
import { createRound } from '../../../games/tabao-rush/src';

afterEach(() => vi.unstubAllGlobals());

it.each(['rabakz', 'tabao-rush', 'peek-poker', 'rabakz-clock-rollback', 'rabakz-held'])('C-85 real phone Menu pauses %s after an earlier match (PLAT-020, CTRL-001, RZ-012)', async scenario => {
  const rollback = scenario === 'rabakz-clock-rollback';
  const held = scenario === 'rabakz-held';
  const gameId = scenario.startsWith('rabakz') ? 'rabakz' : scenario;
  const clock = new Clock();
  const links = sessionLinks();
  let callbacks: DialCallbacks | undefined;
  let room: RoomState | undefined;
  let publicView: unknown;
  let paused = false;
  let frame: ((ms: number) => void) | undefined;
  const game = (gameId === 'rabakz' ? rabakz : gameId === 'peek-poker' ? peekPoker : createRound()) as LoadedGame;
  const adapter = createSessionAdapter({ transport: links.transport, frames: { subscribe(next) { frame = next; return () => { frame = undefined; }; } },
    load: () => Promise.resolve({ game }),
    prepare: (_game, _seed, teams) => Promise.resolve({
      settings: gameId === 'rabakz' ? { length: DEFAULT_SETTINGS.length, timePerQuestion: 20, difficulty: 'mixed' }
        : gameId === 'peek-poker' ? { rounds: 3, difficulty: 'steady' } : {},
      context: { teams: teams ?? false, firstInRoom: false, saved: null,
        data: gameId === 'rabakz' ? {
          'categories.json': { budgetBytes: 10000, categories: [{ id: 'test', title: 'Test', region: 'general',
            plain: { easy: 10, medium: 0, hard: 0 }, pictures: { easy: 0, medium: 0, hard: 0 }, bytes: 1, largestPicture: 0 }] },
          [QUESTION_DATA]: Array.from({ length: 10 }, (_, i) => ({ id: String(i), category: 'test', text: 'Question?',
            options: ['A', 'B', 'C', 'D'], correct: 0, difficulty: 'easy' })),
        } : {},
      },
    }),
    assets: () => Promise.resolve(), seed: () => 1, display(value) { publicView = value?.view; paused = value?.paused ?? false; }, event(event) { host.sessionEvent(event); },
  });
  const host = createHost({ clock, storage: new MemoryStorage(), mintToken: (() => { let serial = 0; return () => String(++serial).padStart(32, '0'); })(),
    dial: (_credentials, next) => { callbacks = next; return Promise.resolve({ credentials: { code: CODE, hostToken: SECRET }, reopened: false, stop() { /* No signalling socket. */ } }); },
    session: { start: async (id, next, _settings, options) => { links.setup(next, adapter.buffer); await adapter.start(id, next, undefined, options); }, command: (action, id) => { adapter.command(action, id); }, allowsRunningJoin: teams => !held && adapter.allowsRunningJoin(teams), updateRoom(next) { links.updateRoom(next); adapter.updateRoom(next); }, control: (id, message) => { links.control(id, message); } },
  }, next => { room = next.room; });
  await host.start();
  function connect(id: string, name: string) {
    const sent: { at: number; message: PhoneMessage }[] = [];
    let dial: PhoneReconnectDial | undefined;
    let view = phoneView('entry');
    const mapper = viewChannel(id);
    const delivered: HostMessage[] = [];
    const channels: Channel[] = [];
    const pc: PeerConnection = {
      connectionState: 'connected', onconnectionstatechange: null, onicecandidate: null, ondatachannel: null,
      createDataChannel(label) {
        const channel: Channel = { label, readyState: 'open', bufferedAmount: 0, binaryType: '', onerror: null, onopen: null, onclose: null, onmessage: null,
          send(data) { if (label === CONTROL_CHANNEL_LABEL && typeof data === 'string') { const message = JSON.parse(data) as HostMessage; delivered.push(message); dial?.onControl(message); } }, close() { /* RTC boundary. */ } };
        channels.push(channel); return channel;
      },
      createOffer: () => Promise.resolve({ type: 'offer', sdp: 'offer' }), createAnswer: () => Promise.resolve({ type: 'answer', sdp: 'answer' }),
      setLocalDescription: () => Promise.resolve(), setRemoteDescription: () => Promise.resolve(), addIceCandidate: () => Promise.resolve(), close() { /* RTC boundary. */ },
    };
    const peer = createPeer({ role: 'host', connectionId: id, clock, factory: () => pc, ice: { servers: [], ttlS: 0, relay: 'off' },
      signal() { /* No negotiation. */ }, onState() { /* Channels start open. */ }, onControl(message) { const mapped = mapper.receive(message); if (mapped !== null) callbacks?.control(id, mapped); }, onLink() { /* No link polling. */ }, onError(error) { throw new Error(error); },
    });
    const wrapped = { ...peer, sendHost: (message: HostMessage) => mapper.send(message, (wire, revisioned) => peer.sendHost(wire, revisioned)) };
    const send = (message: unknown) => channels.find(channel => channel.label === CONTROL_CHANNEL_LABEL)?.onmessage?.({ data: JSON.stringify(message) });
    const phone = createPhone({ clock, storage: new MemoryStorage(), dial(options) { dial = options; options.onPeer({ sendPhone(message) { sent.push({ at: clock.now(), message }); send(message); return true; } }); return { stop() { /* No signalling socket. */ } }; } }, null, next => { view = next; });
    callbacks?.peer(id, wrapped);
    links.peer(id, wrapped);
    phone.join(CODE, name);
    dial?.onState('control-open');
    return { phone, peer, send, sent, delivered, get view() { return view; } };
  }
  const primary = connect('one', 'Fern');
  const second = connect('two', 'Moss');
  const { phone, peer, send, delivered } = primary;
  for (const action of ['open', ...Array.from({ length: gameId === 'rabakz' ? 2 : gameId === 'peek-poker' ? 1 : 0 }, () => 'next' as const), 'select'] as const) { clock.advance(250); host.leaderInput('one', action); }
  clock.advance(250); host.leaderInput('one', 'start'); await settle(clock);
  expect(room?.phase).toBe('playing');
  phone.sessionCommand(); expect(paused).toBe(true); phone.sessionCommand('quit'); await settle(clock);
  clock.advance(250); host.leaderInput('one', 'select');
  host.teamInput('one', 'teams-toggle'); clock.advance(250); host.leaderInput('one', 'start');
  if (gameId !== 'peek-poker') expect(host.teamSetup?.screen).toBe('teams');
  host.teamInput('one', 'teams-start'); await settle(clock);
  expect(room?.phase).toBe('playing'); expect(primary.view.leader).toBe(true);
  expect(primary.view.gameViewRevision).toBeDefined();
  const third = connect('three', 'Cloud');
  for (let i = 0; i < 2400; i++) { clock.advance(1000 / 60); frame?.(1000 / 60); }
  if (held) {
    expect(third.view.state).toBe('waiting-for-lobby');
    expect(third.view.seat).toBeNull();
    expect(room?.players).toHaveLength(2);
  } else if (gameId === 'rabakz') {
    expect(publicView).toMatchObject({ phase: 'question', round: 2, players: [
      { id: 'seat-1', team: 0 }, { id: 'seat-2', team: 1 }, { id: 'seat-3', team: 0, waiting: false, score: 0 },
    ] });
  }
  // Ten seconds of question updates through every real phone, with one answer.
  const phones = [primary, second, third];
  const counts = phones.map(p => p.sent.length);
  if (gameId === 'rabakz') {
    for (const p of phones) p.phone.controllerInput({ revision: p.view.gameLayout?.revision ?? 0, control: 'answer', phase: 'choose', value: '0' });
    for (let i = 0; i < 600; i++) { clock.advance(1000 / 60); frame?.(1000 / 60); }
    for (const [index, p] of phones.entries()) {
      const traffic = p.sent.slice(counts[index]);
      expect(traffic).toHaveLength(held && p === third ? 0 : 1);
      for (let second = 0; second < 10; second++) {
        const start = traffic[0]?.at ?? clock.now();
        expect(traffic.filter(entry => entry.at >= start + second * 1000 && entry.at < start + (second + 1) * 1000).length).toBeLessThanOrEqual(1);
      }
      // 0.1 messages/s average, at most one in any second; non-actions zero.
      expect(traffic.filter(entry => entry.message.t !== 'action')).toHaveLength(0);
    }
  }
  const receipts: Record<string, unknown>[] = [];
  vi.stubGlobal('__kakiSoakPressReceipt', (receipt: Record<string, unknown>) => { receipts.push(receipt); });
  // A genuinely superseded console revision must still be refused.
  const latest = delivered.filter(message => message.t === 'view' && (message.view === null || typeof message.view === 'object' && !Array.isArray(message.view) && !('kind' in message.view))).at(-1);
  expect(latest?.t === 'view' ? latest.rev : undefined).toBe(primary.view.gameViewRevision);
  send({ v: 1, t: 'action', rev: primary.view.gameLayout?.revision ?? 0, viewRev: (primary.view.gameViewRevision ?? 0) - 1, data: { control: 'console-pause' } });
  expect(paused).toBe(false);
  expect(receipts).toContainEqual(expect.objectContaining({ reason: 'view-revision-unmapped' }));
  receipts.length = 0;
  if (rollback) {
    // A clock rollback must not remove tokens from a sparse sender.
    clock.time -= 9000;
    const reasons: unknown[] = [];
    for (let i = 0; i < 5; i++) {
      if (i) clock.time += 1850;
      receipts.length = 0;
      phone.sessionCommand();
      reasons.push(receipts.find(receipt => receipt.stage === 'host-drop')?.reason ?? 'accepted');
    }
    expect(reasons).toEqual(Array.from({ length: 5 }, () => 'accepted'));

    receipts.length = 0;
  } else phone.sessionCommand();
  expect(receipts.filter(receipt => receipt.stage === 'host-drop')).toEqual([]);
  expect(room?.phase).toBe('paused');
  expect(paused, JSON.stringify({ viewRev: primary.view.gameViewRevision, views: delivered.filter(m => m.t === 'view') })).toBe(true);
  if (held) {
    phone.sessionCommand('quit'); await settle(clock);
    expect(room?.phase).toBe('lobby');
    expect(room?.players).toHaveLength(3);
    expect(third.view.connected).toBe(true);
    expect(third.view.seat).toBe(3);
    expect(third.view.picker?.screen).toBe('picker');
    expect(third.view.state).toBe('lobby');
  }
  for (const p of [second, third]) { p.phone.stop(); p.peer.close(); }
  phone.stop(); adapter.stop(); links.stop(); peer.close(); host.stop();
});
