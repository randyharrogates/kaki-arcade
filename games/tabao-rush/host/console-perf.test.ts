import { afterEach, expect, it, vi } from 'vitest';
import { createTick, STEP_MS } from '@kaki/platform';
import { encodeInput } from '../../../packages/protocol/src/wire';
import { tabaoRush } from '../src/rules/game';
import { install } from '../dev/console-perf';

const originalStep = tabaoRush.step.bind(tabaoRush);
afterEach(() => { tabaoRush.step = originalStep; vi.unstubAllGlobals(); });
it('PERF-001 attributes receipt to the seated player when channels open out of order', () => {
  class Channel extends EventTarget {
    constructor(readonly label: string) { super(); }
    send(data: string) { return data; }
  }
  class Peer { createDataChannel(label: string) { return new Channel(label); } }
  const record = vi.fn();
  const sample = { player: 'actual-player', sequence: 1 };
  vi.stubGlobal('window', { __trPerfArm: sample, __trPerfRecord: record });
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('RTCPeerConnection', Peer);
  install();
  const unrelated = new Peer(); unrelated.createDataChannel('kaki-input');
  const peer = new Peer(), input = peer.createDataChannel('kaki-input');
  const control = peer.createDataChannel('kaki-control');
  control.send(JSON.stringify({ v: 1, t: 'seat', seat: 4, colour: 3, name: 'Cook', nameReplaced: false, resumed: false, seatToken: 'a'.repeat(32) }));
  const state = tabaoRush.init(17, [{ id: 'actual-player', seat: 4, colour: 'seat-4', name: 'Cook' }], {}, { firstInRoom: false, data: {}, saved: null, teams: false });
  tabaoRush.step(state, createTick(), STEP_MS);
  input.dispatchEvent(new MessageEvent('message', { data: encodeInput({ seq: 7, buttons: 16, stickX: 0, stickY: 0, tilt: null, history: [0,0,0,0,0,0,0,0] }) }));
  expect(record).toHaveBeenCalledWith(expect.objectContaining({ stage: 'receipt', player: 'actual-player', sequence: 1 }));
});
