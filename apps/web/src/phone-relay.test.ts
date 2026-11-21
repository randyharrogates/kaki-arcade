import { expect, it } from 'vitest';
import { createPhoneTransport } from '@kaki/netcode';
import type { Channel, Description, PeerConnection } from '@kaki/netcode';
import { createPhone, phoneView } from './phone';
import { Clock, MemoryStorage, SimSocket, CODE, SECRET, settle } from './testing.fixture';

class NeverConnectingPC implements PeerConnection {
  connectionState = 'new';
  onconnectionstatechange: PeerConnection['onconnectionstatechange'] = null;
  onicecandidate: PeerConnection['onicecandidate'] = null;
  ondatachannel: PeerConnection['ondatachannel'] = null;
  control: Channel = { label: 'kaki-control', readyState: 'connecting', binaryType: '', bufferedAmount: 0,
    onerror: null, onopen: null, onclose: null, onmessage: null, send: () => undefined, close: () => undefined };
  createDataChannel(): Channel { return this.control; }
  createOffer(): Promise<Description> { return Promise.resolve({ type: 'offer', sdp: 'offer' }); }
  createAnswer(): Promise<Description> { return Promise.resolve({ type: 'answer', sdp: 'answer' }); }
  setLocalDescription(): Promise<void> { return Promise.resolve(); }
  setRemoteDescription(): Promise<void> { return Promise.resolve(); }
  addIceCandidate(): Promise<void> { return Promise.resolve(); }
  close(): void { this.connectionState = 'closed'; }
}
it.each([false, true])('NET-004 integrated limited attempt deadline shows advice and Try again (previously seated=%s)', async seated => {
  const clock = new Clock(); const storage = new MemoryStorage(); const pcs: NeverConnectingPC[] = [];
  let view = phoneView('entry');
  const phone = createPhone({ clock, storage, dial(options, feedback) {
    return createPhoneTransport({ ...options, clock, baseUrl: 'https://signal.example', externalRetry: true,
      socket: () => {
        const socket = new SimSocket(() => undefined, () => undefined);
        clock.schedule(() => {
          socket.readyState = 1; socket.onopen?.();
          socket.onmessage?.({ data: JSON.stringify({ v: 1, t: 'joined', peer: 'p', roomToken: SECRET,
            hostPresent: true, ice: { servers: [], ttlS: 60, relay: 'limit-reached' } }) });
          // Delay the offer so the driver's deadline precedes the peer deadline.
          clock.schedule(() => socket.onmessage?.({ data: JSON.stringify({ v: 1, t: 'from-host', step: { kind: 'offer', sdp: 'offer' } }) }), 100);
        }, 0);
        return socket;
      }, factory: () => { const pc = new NeverConnectingPC(); pcs.push(pc); return pc; },
      onSignal: message => { if (message.t === 'joined' || message.t === 'ice') feedback.grant?.(message.ice.relay === 'limit-reached'); },
      onLink: () => undefined,
    });
  } }, null, next => { view = next; });
  phone.join(CODE, 'Fern'); await settle(clock);
  if (seated) {
    const pc = pcs[0]; if (!pc) throw new Error('Missing peer');
    pc.ondatachannel?.({ channel: pc.control }); pc.control.onopen?.();
    pc.control.onmessage?.({ data: JSON.stringify({ v: 1, t: 'seat', seat: 1, colour: 0, name: 'Fern', nameReplaced: false, resumed: false, seatToken: SECRET }) });
    expect(view.state).toBe('lobby');
    pc.connectionState = 'failed'; pc.onconnectionstatechange?.();
    expect(view.state).toBe('host-disconnected'); clock.advance(1000); await settle(clock);
  }
  expect(view.state).not.toBe('could-not-connect');
  clock.advance(100); await settle(clock);
  clock.advance(14900); await settle(clock);
  expect(view).toMatchObject({ state: 'could-not-connect', action: 'Try again',
    detail: 'Connect it to the same Wi-Fi as the big screen and scan again.' });
  expect(pcs.at(-1)?.connectionState).toBe('closed');
  clock.advance(61000); await settle(clock);
  expect(view.state).toBe('could-not-connect'); phone.stop();
});

it.each([[false, false], [true, false], [false, true], [true, true]])('NET-004 host absent with limited grant (seated=%s, presence event=%s)', async (seated, presenceEvent) => {
  const clock = new Clock(); const storage = new MemoryStorage(); const pcs: NeverConnectingPC[] = [];
  let latestSocket: SimSocket | undefined;
  let view = phoneView('entry'); const seen: string[] = []; let dials = 0;
  const phone = createPhone({ clock, storage, dial(options, feedback) {
    const n = dials++;
    return createPhoneTransport({ ...options, clock, baseUrl: 'https://signal.example', externalRetry: true,
      socket: () => {
        const socket = new SimSocket(() => undefined, () => undefined); latestSocket = socket;
        clock.schedule(() => {
          socket.readyState = 1; socket.onopen?.();
          socket.onmessage?.({ data: JSON.stringify({ v: 1, t: 'joined', peer: 'p', roomToken: SECRET,
            hostPresent: n === 0 || presenceEvent, ice: { servers: [], ttlS: 60, relay: n === 0 ? 'available' : 'limit-reached' } }) });
          if (n === 0) clock.schedule(() => socket.onmessage?.({ data: JSON.stringify({ v: 1, t: 'from-host', step: { kind: 'offer', sdp: 'offer' } }) }), 100);
        }, 0);
        return socket;
      }, factory: () => { const pc = new NeverConnectingPC(); pcs.push(pc); return pc; },
      onSignal: message => { if (message.t === 'joined' || message.t === 'ice') feedback.grant?.(message.ice.relay === 'limit-reached'); if (message.t === 'host') options.onHost(message.present); },
      onLink: () => undefined,
    });
  } }, null, next => { view = next; seen.push(next.state); });
  phone.join(CODE, 'Fern'); await settle(clock); clock.advance(200); await settle(clock);
  const pc = pcs[0]; if (!pc) throw new Error('Missing peer');
  if (seated) {
    pc.ondatachannel?.({ channel: pc.control }); pc.control.onopen?.();
    pc.control.onmessage?.({ data: JSON.stringify({ v: 1, t: 'seat', seat: 1, colour: 0, name: 'Fern', nameReplaced: false, resumed: false, seatToken: SECRET }) });
    expect(view.state).toBe('lobby');
  }
  pc.connectionState = 'failed'; pc.onconnectionstatechange?.();
  clock.advance(1500); await settle(clock);
  if (presenceEvent) latestSocket?.onmessage?.({ data: JSON.stringify({ v: 1, t: 'host', present: false }) });
  expect(view.state).toBe(seated ? 'host-disconnected' : 'connecting');
  expect(seen).not.toContain('could-not-connect');
  clock.advance(13299); await settle(clock);
  expect(view.state).toBe(seated ? 'host-disconnected' : 'connecting');
  clock.advance(1); await settle(clock);
  expect(view.state).toBe(seated ? 'host-disconnected' : 'could-not-connect');
  latestSocket?.onmessage?.({ data: JSON.stringify({ v: 1, t: 'host', present: true }) });
  expect(view.state).toBe(seated ? 'host-disconnected' : 'could-not-connect');
  clock.advance(15000); await settle(clock);
  expect(view.state).toBe('could-not-connect');
  phone.stop();
});


it('NET-004 REL-006 plain advice survives a non-limited automatic retry and Try again dials', () => {
  const clock = new Clock(); const storage = new MemoryStorage();
  let view = phoneView('entry'); let dials = 0;
  const seen: string[] = [];
  const phone = createPhone({ clock, storage, dial(options, feedback) {
    dials++;
    const timer = clock.schedule(() => {
      feedback.grant?.(false);
      options.onJoined({ v: 1, t: 'joined', peer: 'p', roomToken: SECRET,
        hostPresent: true, ice: { servers: [], ttlS: 0, relay: 'available' } });
    }, 0);
    return { stop() { clock.cancel(timer); } };
  } }, null, next => { view = next; seen.push(next.state); });
  phone.join(CODE, 'Fern');
  clock.advance(15000);
  expect(view).toMatchObject({ state: 'could-not-connect', action: 'Try again' });
  const adviceAt = seen.length; const firstDials = dials;
  clock.advance(17000);
  expect(dials).toBeGreaterThan(firstDials);
  expect(seen.slice(adviceAt)).not.toContain('connecting');
  expect(view).toMatchObject({ state: 'could-not-connect', action: 'Try again' });
  const beforeRetry = dials;
  phone.retry();
  expect(dials).toBe(beforeRetry + 1);
  expect(view.state).toBe('connecting');
  phone.stop();
});
