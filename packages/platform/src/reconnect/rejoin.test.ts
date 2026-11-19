import { expect, it } from 'vitest';
import type { HostMessage } from '@kaki/protocol';
import { createRoom, publicRoom } from '../room/room';
import { createReconnectRoom } from './host-room';
import { Clock } from './testing.fixture';
function setup() {
  const clock = new Clock(); let serial = 0;
  const sent = new Map<string, HostMessage[]>(); const closed: string[] = [];
  const host = createReconnectRoom({ room: createRoom(), clock, mintToken: () => `private-token-${String(++serial).padStart(20, '0')}` });
  function attach(id: string) { sent.set(id, []); host.attach(id, { sendHost(m) { sent.get(id)?.push(m); return true; }, bindIdentity() { /* Host input binding is separate. */ }, close() { closed.push(id); host.dropped(id); } }); }
  for (const [id, name] of [['one', 'Mei'], ['two', 'Randy'], ['three', 'Cloud']]) { if (!id || !name) throw new Error('Missing fixture'); attach(id); host.receive(id, { v: 1, t: 'hello', name, browserId: `private-browser-${id}` }); }
  return { host, clock, sent, closed, attach };
}
it('PLAT-034 offers only disconnected names; fresh-browser choice restores the seat and prevents a racing claim', () => {
  const f = setup(); f.host.dropped('two'); f.attach('fresh');
  f.host.receive('fresh', { v: 1, t: 'hello', name: 'New', browserId: 'fresh-browser-123456' });
  expect(f.sent.get('fresh')?.at(-1)).toMatchObject({ t: 'view', view: { kind: 'rejoin-seats', players: [{ seat: 2, colour: 1, name: 'Randy' }] } });
  const claim = (seat: number | null) => { f.host.receive('fresh', { v: 1, t: 'action', rev: 0, viewRev: null, data: { control: 'rejoin-seat', seat } }); };
  claim(1); expect(f.host.room.players.find(p => p.seat === 1)?.connectionId).toBe('one');
  claim(2); expect(f.host.room.players.find(p => p.seat === 2)).toMatchObject({ connectionId: 'fresh', name: 'Randy', disconnectedAt: null });
  expect(f.host.room.players).toHaveLength(3); f.host.stop();
});
it('PLAT-034 same-browser stale takeover closes the old connection; stale callbacks cannot drop the winner', () => {
  const f = setup(); f.attach('new-tab');
  f.host.receive('new-tab', { v: 1, t: 'hello', name: 'Randy', browserId: 'private-browser-two' });
  expect(f.closed).toEqual(['two']); f.host.dropped('two');
  expect(f.host.room.players.find(p => p.seat === 2)).toMatchObject({ connectionId: 'new-tab', name: 'Randy', disconnectedAt: null });
  f.host.stop();
});
it('PLAT-034 I’m new retains ordinary admission and cannot steal an offline seat', () => {
  const f = setup(); f.host.dropped('two'); f.attach('fresh');
  f.host.receive('fresh', { v: 1, t: 'hello', name: 'New', browserId: 'fresh-browser-123456' });
  f.host.receive('fresh', { v: 1, t: 'action', rev: 0, viewRev: null, data: { control: 'rejoin-seat', seat: null } });
  expect(f.host.room.players.find(p => p.connectionId === 'fresh')).toMatchObject({ seat: 4, name: 'New' });
  expect(f.host.room.players.find(p => p.seat === 2)?.disconnectedAt).not.toBeNull(); f.host.stop();
});
it('PLAT-011 PLAT-034 walks outbound room/admission messages for three phones: only own seat notice contains its token', () => {
  const f = setup(); f.host.dropped('two'); f.attach('fresh');
  f.host.receive('fresh', { v: 1, t: 'hello', name: 'New', browserId: 'fresh-browser-123456' });
  const players = f.host.room.players;
  function walk(value: unknown, forbidden: readonly string[]): void {
    if (typeof value === 'string') { for (const secret of forbidden) if (secret) expect(value).not.toContain(secret); }
    else if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) { expect(key).not.toBe('browserId'); expect(key).not.toBe('seatToken'); walk(child, forbidden); }
  }
  for (const [id, messages] of f.sent) for (const message of messages) {
    const forbidden = players.flatMap(p => [p.browserId ?? '', ...(p.connectionId === id ? [] : [p.seatToken])]);
    if (message.t === 'seat') { const { seatToken, ...safe } = message; expect(seatToken).toBe(players.find(p => p.connectionId === id)?.seatToken); walk(safe, forbidden); }
    else walk(message, forbidden);
  }
  walk(publicRoom(f.host.room), players.flatMap(p => [p.browserId ?? '', p.seatToken])); f.host.stop();
});
