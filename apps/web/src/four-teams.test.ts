import type { GameMeta, RoomState } from '@kaki/platform';
import { expect, it, vi } from 'vitest';
import { createHost } from './host';
import type { DialCallbacks } from './host';
import { Clock, MemoryStorage, CODE, SECRET } from './testing.fixture';
vi.mock('./game-registry', async original => {
  const actual = await original<object>();
  return { ...actual, gameMetas: [{ id: 'four-fixture', name: 'Teams', blurb: 'Test', players: { min: 1, max: 8 }, teams: 'optional', maxTeams: 4, maxTeamSize: 4, teamsFromPlayers: 5, coop: false, solo: true, localSeat: 'play', midGameJoin: false } satisfies GameMeta] };
});
async function fixture(count: number) {
  const clock = new Clock(); let cb: DialCallbacks | undefined; let serial = 0;
  const start = vi.fn<(id: string, room: RoomState) => Promise<void>>(() => Promise.resolve());
  const host = createHost({ clock, storage: new MemoryStorage(), session: { start }, mintToken: () => String(++serial).padStart(32, '0'), dial: (_credentials, callbacks) => { cb = callbacks; return Promise.resolve({ credentials: { code: CODE, hostToken: SECRET }, reopened: false, stop() { /* fixture */ } }); } }, () => undefined);
  await host.start();
  function join(n: number) { const id = `p${String(n)}`; cb?.peer(id, { sendHost: () => true, close() { /* fixture */ }, bindIdentity() { /* fixture */ } }); cb?.control(id, { v: 1, t: 'hello', name: id }); }
  for (let n = 1; n <= count; n++) join(n);
  const input = (action: 'open' | 'select' | 'start') => { clock.advance(150); host.leaderInput('p1', action); };
  input('open'); input('select');
  return { host, start, join, input, leave(n: number) { cb?.control(`p${String(n)}`, { v: 1, t: 'leave' }); } };
}
it('PLAT-025 threshold locks on and restores the leader choice below five', async () => {
  const f = await fixture(4);
  expect(f.host.teamSetup?.enabled).toBe(false);
  f.join(5); expect(f.host.teamSetup).toMatchObject({ enabled: true, teamsLocked: true });
  f.host.teamInput('p1', 'teams-toggle'); expect(f.host.teamSetup?.enabled).toBe(true);
  f.leave(5); expect(f.host.teamSetup).toMatchObject({ enabled: false, teamsLocked: false });
  f.host.teamInput('p1', 'teams-toggle'); f.join(5); f.leave(5);
  expect(f.host.teamSetup?.enabled).toBe(true); f.host.stop();
});
it('PLAT-025 leader changes team count and four teams reach the room intact', async () => {
  const f = await fixture(8); f.input('start');
  expect(f.host.teamSetup?.teamCount).toBe(4);
  f.host.teamInput('p2', 'teams-remove'); expect(f.host.teamSetup?.teamCount).toBe(4);
  f.host.teamInput('p1', 'teams-remove'); expect(f.host.teamSetup?.teamCount).toBe(3);
  f.host.teamInput('p1', 'teams-add'); expect(f.host.teamSetup?.teamCount).toBe(4);
  f.host.teamInput('p1', 'teams-switch', '3'); expect(f.host.teamSetup?.players[0]?.team).toBe(3);
  f.host.teamInput('p1', 'teams-start');
  expect(new Set(f.start.mock.calls[0]?.[1].players.map(p => p.team))).toEqual(new Set(['red', 'blue', 'gold', 'green']));
  f.host.stop();
});
it('PLAT-025 automatic counts follow joins and leaves without empty teams', async () => {
  const f = await fixture(5); f.input('start'); expect(f.host.teamSetup?.teamCount).toBe(3);
  f.join(6); f.join(7); expect(f.host.teamSetup?.teamCount).toBe(4);
  f.leave(7); expect(f.host.teamSetup?.teamCount).toBe(3);
  expect(new Set(f.host.teamSetup?.players.map(p => p.team)).size).toBe(3); f.host.stop();
});
