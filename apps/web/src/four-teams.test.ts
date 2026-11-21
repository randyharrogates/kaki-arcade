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
it('PLAT-025 automatic four teams reach the room intact', async () => {
  const f = await fixture(8); f.input('start');
  expect(f.host.teamSetup?.teamCount).toBe(4);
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

it('PLAT-025 restores the leader choice after forced teams reach results and a player leaves', async () => {
  const f = await fixture(5); f.input('start');
  f.host.teamInput('p1', 'teams-start'); await Promise.resolve();
  f.host.sessionEvent({ type: 'results', results: { mode: 'teams', players: [], teams: [] } });
  f.leave(5);
  expect(f.host.teamSetup).toMatchObject({ enabled: false, teamsLocked: false });
  f.host.stop();
});

it('PLAT-025 leader cycling skips a full next team', async () => {
  const f = await fixture(8); f.input('start');
  // Blue starts with two; fill it with Gold and Green players, retaining one on each.
  f.host.teamInput('p3', 'teams-switch', '1');
  f.host.teamInput('p4', 'teams-switch', '1');
  f.host.teamInput('p1', 'teams-move', 'seat-1');
  expect(f.host.teamSetup?.players.find(p => p.seat === 1)?.team).toBe(2);
  f.host.stop();
});

it('PLAT-025 invalid retained teams refuse Start with a reason', async () => {
  const f = await fixture(5); f.input('start');
  const players = f.host.teamSetup?.players;
  players?.splice(0, players.length, ...players.map(p => ({ ...p, team: 0 as const })));
  f.host.teamInput('p1', 'teams-start');
  expect(f.start).not.toHaveBeenCalled();
  expect(f.host.teamSetup?.error).toContain('Teams hold up to 4.');
  f.host.stop();
});

it('PLAT-025 failed load retains the saved leader choice below the threshold', async () => {
  const f = await fixture(5); f.input('start');
  f.start.mockRejectedValueOnce(new Error('fixture load failed'));
  f.host.teamInput('p1', 'teams-start');
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  f.leave(5);
  expect(f.host.teamSetup).toMatchObject({ enabled: false, teamsLocked: false });
  f.host.stop();
});
it.each([
  { teams: [0,0,1,1,1], reason: 'Every team needs at least one player.' },
  { teams: [0,0,0,0,0,1,2], reason: 'Teams hold up to 4.' },
])('PLAT-025 Start gives only the applicable reason: $reason', async ({teams, reason}) => {
  const f = await fixture(teams.length); f.input('start');
  const setup = f.host.teamSetup;
  if (!setup) throw new Error('Missing setup');
  setup.teamCount = 3;
  setup.players.splice(0, setup.players.length, ...setup.players.map((p,i) => ({...p,team: teams[i] as 0 | 1 | 2})));
  f.host.teamInput('p1', 'teams-start');
  expect(f.host.teamSetup?.error).toBe(reason); f.host.stop();
});

it('PLAT-025 quadrant frames start at the previous position and end at the destination', async () => {
  const { teamMoveFrames } = await import('./team-setup-route');
  const frames = teamMoveFrames(100, 200, true);
  expect(frames[0]?.transform).toContain('translate(100px, 200px)');
  expect(frames.at(-1)?.transform).toContain('translate(100px, 200px)');
  expect(frames.at(-1)?.transform).toContain('-100');
  expect(frames.at(-1)?.transform).toContain('-200');
});
