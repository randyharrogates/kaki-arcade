import '../../tools/uat/register.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assertControllerMessages, assertPairingOnly, observeHostWire } from './X-23-wire.mjs';
const messages = [JSON.stringify({ v: 1, t: 'layout', rev: 1, layout: {} }), JSON.stringify({ v: 1, t: 'view', rev: 1, view: null })];
await test('NET-001 allows controller envelopes and rejects full-state envelopes', () => {
  assert.doesNotThrow(() => { assertControllerMessages(messages); });
  for (const extra of ['{"v":1,"t":"state","state":{}}', '{"v":1,"t":"view","rev":2,"view":null,"state":{}}', 'not JSON', '{"v":1,"t":"view","rev":2,"view":{"state":{},"grid":[]}}']) {
    assert.throws(() => { assertControllerMessages([...messages, extra]); });
  }
  assert.throws(() => { assertControllerMessages([]); });
  assert.throws(() => { assertControllerMessages(messages.slice(0, 1)); });
});

await test('NET-001 accepts real shell and private controller views', () => {
  const players = [{ seat: 2, name: 'Randy', connected: true }];
  const views = [
    { kind: 'room-players', players },
    { kind: 'team-setup', revision: 0, screen: 'teams', enabled: true, players: [], error: null },
    { kind: 'rejoin-seats', players },
    { revision: 1, blocks: [{ kind: 'text', text: 'Ready' }], headerBadge: { text: 'Cook 1', colour: 'seat-1' } },
  ];
  for (const view of views) assert.doesNotThrow(() => { assertControllerMessages([
    messages[0], JSON.stringify({ v: 1, t: 'view', rev: 1, view }),
  ]); });
});

await test('NET-002 capture counts typed-array input frames, excluding transport pings', async t => {
  const { observePhoneWire } = await import('./X-23-wire.mjs');
  const keys = ['window', 'RTCPeerConnection', 'RTCDataChannel', 'WebSocket', 'x23Wire'];
  const originals = keys.map(key => Object.getOwnPropertyDescriptor(globalThis, key));
  t.after(() => { keys.forEach((key, index) => {
    const descriptor = originals[index];
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else Reflect.deleteProperty(globalThis, key);
  }); });
  class Channel extends EventTarget {
    /** @param {string} label */ constructor(label) { super(); this.label = label; }
    readyState = 'open';
    /** @param {unknown} data */ send(data) { assert.notEqual(data, undefined); }
  }
  class Socket extends EventTarget {
    url = 'ws://127.0.0.1/rooms/ABCDEFGH/phone';
    /** @param {unknown} data */
    send(data) { assert.notEqual(data, undefined); }
  }
  Reflect.set(globalThis, 'window', globalThis);
  Reflect.set(globalThis, 'RTCPeerConnection', class Peer extends EventTarget {});
  Reflect.set(globalThis, 'RTCDataChannel', Channel);
  Reflect.set(globalThis, 'WebSocket', Socket);
  observePhoneWire();
  const channel = new Channel('kaki-input');
  channel.send(new Uint8Array([16, 0, 0, 0, 0, 0, 0]));
  channel.send(new Uint8Array([17, 0, 0, 0, 0, 0, 0, 0, 0]).buffer);
  channel.send(new Uint8Array([18, 0, 0, 0, 0]));
  new Channel('kaki-control').send('{}');
  const phoneSocket = new WebSocket('ws://127.0.0.1/rooms/ABCDEFGH/phone');
  phoneSocket.send('{"v":1,"t":"ping"}');
  phoneSocket.dispatchEvent(new MessageEvent('message', { data: '{"v":1,"t":"pong"}' }));
  const hostSocket = new Socket(); hostSocket.url = 'ws://127.0.0.1/rooms/ABCDEFGH/host';
  hostSocket.send('host message must be excluded');
  const peer = new RTCPeerConnection();
  const control = new Channel('kaki-control');
  for (const value of [channel, control]) {
    const event = new Event('datachannel'); Reflect.set(event, 'channel', value); peer.dispatchEvent(event);
  }
  for (const data of messages) control.dispatchEvent(new MessageEvent('message', { data }));
  channel.dispatchEvent(new MessageEvent('message', { data: 'input channel excluded from control receive' }));
  const raw = /** @type {unknown} */ (Reflect.get(globalThis, 'x23Wire'));
  const capture = /** @type {() => {inputs:number,pairing:string[],pairingReceived:string[],received:unknown[],channels:{label:string,state:string}[]}} */ (raw);
  assert.equal(capture().inputs, 2);
  assert.deepEqual(capture().received, messages);
  assert.deepEqual(capture().channels, [{ label: 'kaki-input', state: 'open' }, { label: 'kaki-control', state: 'open' }]);
  assert.deepEqual(capture().pairing, ['{"v":1,"t":"ping"}']);
  assert.deepEqual(capture().pairingReceived, ['{"v":1,"t":"pong"}']);
  observeHostWire();
  const observedHost = new WebSocket('ws://127.0.0.1/rooms/ABCDEFGH/host');
  Reflect.set(observedHost, 'url', 'ws://127.0.0.1/rooms/ABCDEFGH/host');
  observedHost.send('host payload');
  phoneSocket.send('{"v":1,"t":"ping"}');
  const hostRaw = /** @type {unknown} */ (Reflect.get(globalThis, 'x23HostWire'));
  const hostCapture = /** @type {() => string[]} */ (hostRaw);
  assert.deepEqual(hostCapture(), ['host payload']);
  Reflect.deleteProperty(globalThis, 'x23HostWire');
});

await test('NET-002 pairing classifier rejects gameplay, private and shell views in every direction', () => {
  for (const keepalive of /** @type {const} */ (['ping', 'pong'])) {
    assert.doesNotThrow(() => { assertPairingOnly([JSON.stringify({ v: 1, t: keepalive })], keepalive); });
    for (const message of [...messages, JSON.stringify({ v: 1, t: 'view', rev: 1, view: { kind: 'room-players', players: [] } }), JSON.stringify({ t: 'input' }), '[binary payload]', 'not JSON']) {
      assert.throws(() => { assertPairingOnly([message], keepalive); });
    }
  }
});
