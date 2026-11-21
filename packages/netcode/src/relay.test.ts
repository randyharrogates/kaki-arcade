import { expect, it } from 'vitest';
import { connectionError } from './peer';
import type { PeerConnection } from './interfaces';
import type { IceGrant } from '@kaki/protocol';
it.each(['negotiation-timeout', 'negotiation-failed'])('NET-004 maps %s only when relay withheld', code => {
  for (const relay of ['off', 'available', 'limit-reached'] as const) {
    const ice: IceGrant = { servers: [], ttlS: 0, relay };
    expect(connectionError(code, ice)).toBe(relay === 'limit-reached' ? 'relay-limit-reached' : code);
    expect(connectionError('bad-version', ice)).toBe('bad-version');
  }
});

it('reports relay failure before close callbacks can cancel the phone message', async () => {
  const { createPeer } = await import('./peer');
  const { vi } = await import('vitest');
  const events: string[] = [];
  const pc = { connectionState: 'failed', close: vi.fn(), getStats: () => Promise.resolve(new Map()),
    onconnectionstatechange: null as (() => void) | null };
  const peer = createPeer({ role: 'phone', connectionId: 'p', ice: { servers: [], ttlS: 0, relay: 'limit-reached' },
    factory: () => pc as unknown as PeerConnection,
    clock: { now: () => 0, schedule: () => 1, cancel: () => undefined },
    signal: () => undefined, onControl: () => undefined, onLink: () => undefined,
    onState: state => { events.push(state); }, onError: code => { events.push(code); } });
  pc.onconnectionstatechange?.();
  expect(events[0]).toBe('relay-limit-reached'); expect(peer.closed).toBe(true);
});
