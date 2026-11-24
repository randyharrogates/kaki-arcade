import assert from 'node:assert/strict';
import '../../tools/uat/register.mjs';
const { checkPrivateView } = await import('../../packages/platform/src/game/layout');
const { decodeHostMessage } = await import('../../packages/protocol/src/channel');

/** Install before navigation; observe the actual phone transport, before application decoding. */
export function observePhoneWire() {
  /** @type {RTCDataChannel[]} */ const channels = [];
  /** @type {unknown[]} */ const received = [];
  /** @type {string[]} */ const pairing = [];
  /** @type {string[]} */ const pairingReceived = [];
  const Socket = WebSocket;
  window.WebSocket = class extends Socket {
    /** @param {string | URL} url @param {string | string[]} [protocols] */
    constructor(url, protocols) {
      super(url, protocols);
      if (/^\/rooms\/[A-Z0-9]+\/phone$/.test(new URL(this.url).pathname)) this.addEventListener('message', event => { pairingReceived.push(typeof event.data === 'string' ? event.data : '[binary payload]'); });
    }
  };
  let inputs = 0;
  const Original = RTCPeerConnection;
  window.RTCPeerConnection = class extends Original {
    /** @param {RTCConfiguration} [configuration] */
    constructor(configuration) {
      super(configuration);
      this.addEventListener('datachannel', ({ channel }) => {
        channels.push(channel);
        if (channel.label === 'kaki-control') channel.addEventListener('message', event => { received.push(event.data); });
      });
    }
  };
  // eslint-disable-next-line @typescript-eslint/unbound-method -- preserve the native receiver.
  const send = /** @type {(this: RTCDataChannel, data: string | Blob | ArrayBuffer | ArrayBufferView<ArrayBuffer>) => void} */ (/** @type {unknown} */ (RTCDataChannel.prototype.send));
  /** @param {string | Blob | ArrayBuffer | ArrayBufferView<ArrayBuffer>} data */
  RTCDataChannel.prototype.send = function(data) {
    // wire.ts: input kinds 0 and 1; ping frames must not count as gameplay.
    const bytes = data instanceof ArrayBuffer ? new Uint8Array(data)
      : ArrayBuffer.isView(data) ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : null;
    if (this.label === 'kaki-input' && bytes && bytes.byteLength >= 7 && ((bytes[0] ?? 255) & 15) <= 1) inputs++;
    send.call(this, data);
  };
  // eslint-disable-next-line @typescript-eslint/unbound-method -- preserve the native receiver.
  const socketSend = WebSocket.prototype.send;
  /** @param {string | ArrayBuffer | Blob | ArrayBufferView<ArrayBuffer>} data */
  WebSocket.prototype.send = function(data) {
    if (/^\/rooms\/[A-Z0-9]+\/phone$/.test(new URL(this.url).pathname)) pairing.push(typeof data === 'string' ? data : '[binary payload]');
    socketSend.call(this, data);
  };
  Reflect.set(window, 'x23Wire', () => ({
    channels: channels.map(channel => ({ label: channel.label, state: channel.readyState })),
    received: [...received], pairing: [...pairing], pairingReceived: [...pairingReceived], inputs,
  }));
}
/** @param {import('playwright').Page} phone */
export async function phoneWire(phone) {
  return /** @type {{channels:{label:string,state:string}[],received:unknown[],pairing:string[],pairingReceived:string[],inputs:number}} */ (
    await phone.evaluate(() => { const raw = /** @type {unknown} */ (Reflect.get(window, 'x23Wire')); const capture = /** @type {() => unknown} */ (raw); return capture(); }));
}
/** NET-001: strict protocol envelopes exclude full simulation state; game privacy remains slice-specific.
 * @param {unknown[]} messages */
export function assertControllerMessages(messages) {
  assert.ok(messages.length > 0, 'Phone must receive real control-channel messages');
  const types = new Set();
  for (const message of messages) {
    const decoded = decodeHostMessage(message);
    assert.ok(decoded.ok, `Unexpected host payload: ${String(message).slice(0, 600)}`);
    assert.equal(typeof message, 'string');
    /** @type {unknown} */ const parsed = JSON.parse(/** @type {string} */ (message));
    const raw = /** @type {Record<string, unknown>} */ (parsed);
    assert.deepEqual(Object.keys(raw).sort(), Object.keys(decoded.value).sort(), 'No full-state fields outside controller envelope');
    if (decoded.value.t === 'view') {
      const view = decoded.value.view;
      if (view && typeof view === 'object' && !Array.isArray(view) && 'kind' in view) {
        assert.ok(typeof view.kind === 'string' && ['room-players', 'team-setup', 'console-settings', 'rejoin-seats', 'rejoin-waiting'].includes(view.kind), 'Only known shell views accompany game private views');
        assert.ok(!['state', 'grid', 'answers', 'deck', 'hands', 'winners'].some(key => key in view), 'Shell view cannot carry simulation state');
      } else assert.deepEqual(checkPrivateView(view), [], 'Game wire payload is a controller private view, never full state');
    }
    types.add(decoded.value.t);
  }
  for (const type of ['layout', 'view']) assert.ok(types.has(type), `Phone received ${type}`);
}

/** Install on the host context before navigation, including reopened host pages. */
export function observeHostWire() {
  /** @type {string[]} */ const pairing = [];
  // eslint-disable-next-line @typescript-eslint/unbound-method -- preserve the native receiver.
  const send = WebSocket.prototype.send;
  /** @param {string | ArrayBuffer | Blob | ArrayBufferView<ArrayBuffer>} data */
  WebSocket.prototype.send = function(data) {
    if (/^\/rooms\/[A-Z0-9]+\/host$/.test(new URL(this.url).pathname)) pairing.push(typeof data === 'string' ? data : '[binary payload]');
    send.call(this, data);
  };
  Reflect.set(window, 'x23HostWire', () => [...pairing]);
}
/** @param {import('playwright').Page} host */
export async function hostWire(host) {
  return /** @type {string[]} */ (await host.evaluate(() => {
    const raw = /** @type {unknown} */ (Reflect.get(window, 'x23HostWire'));
    const capture = /** @type {() => unknown} */ (raw); return capture();
  }));
}
/** Strict pairing classifier: rejects inputs, layouts, private/shell views and unknown payloads.
 * @param {string[]} messages @param {'ping' | 'pong'} keepalive */
export function assertPairingOnly(messages, keepalive) {
  assert.deepEqual(messages.filter(message => message !== JSON.stringify({ v: 1, t: keepalive })), [], 'Only pairing keepalive is allowed');
}
