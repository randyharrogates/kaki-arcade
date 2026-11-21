import { teamSetupView } from './team-setup';
import type * as GameRegistry from './game-registry';
import type { RoomState } from '@kaki/platform';
import { expect, it, vi } from 'vitest';
import type { HostMessage } from '@kaki/protocol';
import { createHost } from './host';
import type { DialCallbacks } from './host';
import { Clock, MemoryStorage, CODE, SECRET } from './testing.fixture';
// Platform regressions use a fixed contract, independently of Rabakz's rules.
const selection = vi.hoisted(() => ({ realRabakz: false }));
vi.mock('./game-registry', async original => {
  const actual = await original<typeof GameRegistry>();
  const twoTeamMeta = { id: 'rabakz', name: 'Two-team fixture', blurb: 'Platform test',
    players: { min: 1, max: 8 }, teams: 'optional' as const, maxTeams: 2 as const,
    coop: false, solo: true, localSeat: 'watch' as const, midGameJoin: true };
  return { ...actual, get gameMetas() {
    return actual.gameMetas.map(meta => meta.id === 'rabakz' && !selection.realRabakz ? twoTeamMeta : meta);
  } };
});
async function fixture(count = 4, realRabakz = false) {
  selection.realRabakz = realRabakz;
  const clock = new Clock(); let callbacks: DialCallbacks | undefined; let serial = 0;
  const messages: HostMessage[] = [];
  const privateMessages = new Map<string, HostMessage[]>();
  const session = { start: vi.fn<(id: string, room: RoomState) => Promise<void>>(() => Promise.resolve()) };
  const host = createHost({ clock, storage: new MemoryStorage(), session, mintToken: () => String(++serial).padStart(32, '0'), dial: (_c, cb) => { callbacks = cb; return Promise.resolve({ credentials: { code: CODE, hostToken: SECRET }, reopened: false, stop() { /* Fixture. */ } }); } }, () => undefined);
  await host.start();
  function join(id: string) {
    callbacks?.peer(id, { sendHost(m) { messages.push(m); const own = privateMessages.get(id) ?? []; own.push(m); privateMessages.set(id, own); return true; }, bindIdentity() { /* Fixture. */ }, close() { /* Fixture. */ } });
    callbacks?.control(id, { v: 1, t: 'hello', name: id });
  }
  for (let i = 1; i <= count; i++) join(`p${String(i)}`);
  function input(action: 'open' | 'next' | 'select' | 'start' | 'back') { clock.advance(150); host.leaderInput('p1', action); }
  input('open'); input('next'); input('next'); input('select');
  return { host, session, callbacks, clock, messages, privateMessages, input, join };
}
it('PLAT-025 optional defaults off, skips setup and clears a previous split', async () => {
  const f = await fixture(); expect(f.host.teamSetup).toMatchObject({ screen: 'choice', enabled: false });
  f.input('start'); expect(f.session.start).toHaveBeenCalledOnce(); expect(f.host.teamSetup).toBeNull();
  expect(f.session.start.mock.calls[0]).toBeDefined(); f.host.stop();
});
it('PLAT-025 host authenticates switches and leader moves, fences stale actions, and starts with teams', async () => {
  const f = await fixture();
  f.host.teamInput('p2', 'teams-toggle'); expect(f.host.teamSetup?.enabled).toBe(false);
  f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  expect(f.session.start).not.toHaveBeenCalled(); expect(f.host.teamSetup?.players.map(p => p.team)).toEqual([0, 1, 0, 1]);
  f.host.teamInput('stranger', 'teams-switch');
  f.host.teamInput('p2', 'teams-move', 'seat-1'); expect(f.host.teamSetup?.players[0]?.team).toBe(0);
  const stale = f.host.teamSetup?.revision;
  f.host.teamInput('p1', 'teams-switch'); expect(f.host.teamSetup?.players[0]?.team).toBe(1);
  f.callbacks?.control('p3', { v: 1, t: 'action', rev: 0, viewRev: stale, data: { control: 'teams-switch' } });
  expect(f.host.teamSetup?.players[2]?.team).toBe(0);
  f.host.teamInput('p3', 'teams-switch'); expect(f.host.teamSetup?.error).toContain('at least one');
  f.host.teamInput('p1', 'teams-move', 'seat-2'); expect(f.host.teamSetup?.players[1]?.team).toBe(0);
  f.join('p5'); expect(f.host.teamSetup?.players[4]?.team).toBe(0);
  f.callbacks?.control('p5', { v: 1, t: 'leave' }); expect(f.host.teamSetup?.players).toHaveLength(4);
  f.host.teamInput('p2', 'teams-start'); expect(f.session.start).not.toHaveBeenCalled();
  f.host.teamInput('p1', 'teams-start'); expect(f.session.start).toHaveBeenCalledOnce();
  expect(f.session.start.mock.calls[0]?.[0]).toBe('rabakz');
  expect(f.session.start.mock.calls[0]?.[1].players.map(p => ({ seat: p.seat, team: p.team }))).toEqual([{ seat: 1, team: 'blue' }, { seat: 2, team: 'red' }, { seat: 3, team: 'red' }, { seat: 4, team: 'blue' }]);
  expect(JSON.stringify(f.messages.filter(m => m.t === 'view'))).not.toContain('seatToken');
  f.host.stop();
});
it('PLAT-025 eight-player switches and leader moves succeed, returning to picker discards the split', async () => {
  const f = await fixture(8); f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  f.host.teamInput('p2', 'teams-switch'); expect(f.host.teamSetup?.players[1]?.team).toBe(0);
  f.host.teamInput('p1', 'teams-move', 'seat-4'); expect(f.host.teamSetup?.players[3]?.team).toBe(0);
  expect(f.host.teamSetup?.players).toHaveLength(8); expect(f.host.teamSetup?.error).toBeNull();
  f.host.teamInput('p1', 'teams-back'); expect(f.host.teamSetup).toBeNull(); expect(f.host.picker.screen).toBe('picker');
  f.input('select'); expect(f.host.teamSetup?.enabled).toBe(false); f.host.stop();
});
it('PLAT-025 none metadata skips team choice and setup', async () => {
  const f = await fixture(); f.input('back'); f.input('back');
  f.host.leaderInput('p1', 'open'); f.clock.advance(150);
  // Reopen retains Rabakz focus; move back once to Ali Bomb.
  f.host.leaderInput('p1', 'previous'); f.clock.advance(150);
  f.host.leaderInput('p1', 'select'); f.clock.advance(150);
  expect(f.host.teamSetup).toBeNull(); f.host.leaderInput('p1', 'start');
  expect(f.session.start).toHaveBeenCalledOnce(); f.host.stop();
});

it('PLAT-025 refusals are private and attributed on TV; leader moves notify the target until their next action', async () => {
  const f = await fixture(); f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  f.host.teamInput('p1', 'teams-switch'); f.host.teamInput('p3', 'teams-switch');
  const view = (id: string) => f.privateMessages.get(id)?.filter(m => m.t === 'view').at(-1);
  expect(view('p3')).toMatchObject({ view: { notice: 'Red needs at least one player.', refused: true, error: null } });
  expect(view('p2')).toMatchObject({ view: { error: null } });
  expect(JSON.stringify(view('p2'))).not.toContain('needs at least');
  expect(f.host.teamSetup?.error).toBe("p3 can't leave Red: it needs at least one player.");
  f.host.teamInput('p3', 'teams-dismiss'); expect(f.host.teamSetup?.error).toBeNull();
  f.host.teamInput('p3', 'teams-switch'); expect(f.host.teamSetup?.error).toBe("p3 can't leave Red: it needs at least one player.");
  f.host.teamInput('p1', 'teams-move', 'seat-2');
  expect(view('p2')).toMatchObject({ view: { notice: 'p1 moved you to Red.', refused: false } });
  expect(f.host.teamSetup?.error).toBeNull();
  f.host.teamInput('p2', 'teams-switch'); expect(JSON.stringify(view('p2'))).not.toContain('moved you');
  f.host.stop();
});
it.each(['again', 'continue'] as const)('PLAT-025 retains team choice and reconciles last split after results: %s', async path => {
  const f = await fixture(); f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  f.host.teamInput('p1', 'teams-switch'); f.host.teamInput('p1', 'teams-start'); await Promise.resolve();
  f.host.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } });
  f.callbacks?.control('p4', { v: 1, t: 'leave' }); f.join('p5');
  if (path === 'continue') {
    f.host.continueResults(); expect(f.host.teamSetup).toMatchObject({ screen: 'choice', enabled: true });
    f.input('start');
  } else f.host.playAgain();
  expect(f.host.teamSetup).toMatchObject({ screen: 'teams', enabled: true });
  expect(f.host.teamSetup?.players.find(p => p.seat === 1)?.team).toBe(1);
  expect(f.host.teamSetup?.players).toHaveLength(4);
  f.host.teamInput('p1', 'teams-start');
  expect(f.session.start).toHaveBeenCalledTimes(2);
  expect(f.session.start.mock.calls[1]?.[1].players.every(p => p.team !== null)).toBe(true);
  f.host.stop();
});

it('PLAT-025 the retained results toggle can turn teams off for the rematch', async () => {
  const f = await fixture(); f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  f.host.teamInput('p1', 'teams-start'); await Promise.resolve();
  f.host.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } });
  f.host.continueResults(); f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  expect(f.session.start).toHaveBeenCalledTimes(2);
  expect(f.host.teamSetup).toBeNull();
  expect(f.session.start.mock.calls[1]?.[1].players.every(p => p.team === null)).toBe(true);
  f.host.stop();
});

it.each([4, -1, 1.5, 'purple'])('PLAT-025 phone refuses invalid team %s', team => {
  expect(teamSetupView({ kind: 'team-setup', revision: 1, screen: 'teams', enabled: true, players: [{ team }], teamCount: 4, maxTeams: 4, teamsLocked: true, error: null })).toBeNull();
});
it.each([{teamCount: 5}, {teamCount: 1}, {teamCount: 2.5}, {maxTeams: 5}, {maxTeams: '4'}, {teamsLocked: 1}])('PLAT-025 phone refuses invalid fields %j', fields => {
  expect(teamSetupView({ kind: 'team-setup', revision: 1, screen: 'teams', enabled: true, players: [], error: null, ...fields })).toBeNull();
});

it('PLAT-025 phone accepts Green in four teams', () => {
  expect(teamSetupView({ kind: 'team-setup', revision: 1, screen: 'teams', enabled: true, players: [{ team: 3 }], teamCount: 4, maxTeams: 4, error: null })).not.toBeNull();
});

it('PLAT-025 the TV header counts teams and players in plain English', async () => {
  const { teamHeader } = await import('./team-setup-route');
  expect(teamHeader('Rabakz', 4, 8)).toBe('Rabakz · 4 teams · 8 players');
  expect(teamHeader('Rabakz', 2, 1)).toBe('Rabakz · 2 teams · 1 player');
});

it('PLAT-025 D-359 authenticates personal marker movement and leader pickup, drop and start', async () => {
  const f = await fixture(4); f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  const key = (who: string, key: string, navigation = false, player = 'seat-1') => f.callbacks?.control(who, { v: 1, t: 'action', rev: 0, viewRev: f.host.teamSetup?.revision, data: { control: 'console-menu', key, navigation, player, epoch: f.host.teamSetup?.epoch } });
  const before = f.host.teamSetup?.players.find(p => p.seat === 1)?.team;
  key('p2', 'ArrowLeft');
  expect(f.host.teamSetup?.players.find(p => p.seat === 1)?.team).toBe(before);
  expect(f.host.teamSetup?.players.find(p => p.seat === 2)?.team).toBe(0);
  key('p2', 'Enter'); key('p2', 'Escape'); expect(f.session.start).not.toHaveBeenCalled();
  // Leader's D-pad focuses a marker; Circle picks up, stick moves, Circle drops.
  key('p1', 'ArrowUp', true); key('p1', 'ArrowUp', true);
  expect(f.host.teamSetup?.markerFocus).toBe('seat-2');
  key('p1', 'Enter'); expect(f.host.teamSetup?.markerHeld).toBe(true);
  key('p1', 'ArrowRight'); expect(f.host.teamSetup?.players.find(p => p.seat === 2)?.team).toBe(1);
  key('p1', 'Enter'); expect(f.host.teamSetup?.markerHeld).toBe(false);
  key('p1', 'ArrowDown', true); key('p1', 'ArrowDown', true);
  expect(f.host.teamSetup?.markerFocus).toBeNull();
  key('p1', 'Enter'); expect(f.session.start).toHaveBeenCalledOnce(); f.host.stop();
});

function menuPress(f: Awaited<ReturnType<typeof fixture>>, who: string, key: string, navigation = false, revision = f.host.teamSetup?.revision, epoch = f.host.teamSetup?.epoch) {
  f.callbacks?.control(who, { v: 1, t: 'action', rev: 0, viewRev: revision, data: { control: 'console-menu', key, navigation, epoch } });
}
it('PLAT-025 accepts two personal moves from the same stale view within a team-screen epoch', async () => {
  const f = await fixture(8); f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  const revision = f.host.teamSetup?.revision, epoch = f.host.teamSetup?.epoch;
  menuPress(f, 'p2', 'ArrowLeft', false, revision, epoch);
  menuPress(f, 'p4', 'ArrowLeft', false, revision, epoch);
  expect(f.host.teamSetup?.players.filter(p => p.seat === 2 || p.seat === 4).map(p => p.team)).toEqual([0, 0]);
  menuPress(f, 'p1', 'Enter', false, revision, epoch);
  expect(f.session.start).not.toHaveBeenCalled();
  f.host.teamInput('p1', 'teams-back'); f.input('select'); f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  expect(f.host.teamSetup?.epoch).not.toBe(epoch);
  menuPress(f, 'p2', 'ArrowLeft', false, revision, epoch);
  expect(f.host.teamSetup?.players.find(p => p.seat === 2)?.team).toBe(1);
  f.host.stop();
});
it.each(['focused player', 'leader'])('PLAT-006 PLAT-025 clears held focus when the %s leaves', async departing => {
  const f = await fixture(); f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  f.host.teamInput('p1', 'teams-focus', 'seat-2');
  expect(f.host.teamSetup?.markerHeld).toBe(true);
  f.callbacks?.control(departing === 'leader' ? 'p1' : 'p2', { v: 1, t: 'leave' });
  expect(f.host.teamSetup).toMatchObject({ markerFocus: null, markerHeld: false });
  f.host.stop();
});
it('PLAT-025 Cross drops before backing out; personal refusals and forced moves reach phone notices', async () => {
  const f = await fixture(); f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  f.host.teamInput('p1', 'teams-focus', 'seat-2');
  menuPress(f, 'p1', 'Escape');
  expect(f.host.teamSetup).toMatchObject({ screen: 'teams', markerHeld: false });
  f.host.teamInput('p1', 'teams-focus', 'seat-2'); menuPress(f, 'p1', 'ArrowLeft');
  const own = (id: string) => f.privateMessages.get(id)?.filter(m => m.t === 'view').at(-1);
  expect(own('p2')).toMatchObject({ view: { notice: 'p1 moved you to Red.', refused: false } });
  menuPress(f, 'p4', 'ArrowLeft');
  expect(own('p4')).toMatchObject({ view: { notice: "p4 can't leave Blue: it needs at least one player.", refused: true } });
  menuPress(f, 'p1', 'Escape'); menuPress(f, 'p1', 'Escape'); expect(f.host.teamSetup).toBeNull();
  f.host.stop();
});

it('PLAT-025 held moves survive concurrent and consecutive revisions but reject previous holds', async () => {
  const f = await fixture(8); f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  menuPress(f, 'p1', 'ArrowUp', true);
  menuPress(f, 'p1', 'Enter');
  const revision = f.host.teamSetup?.revision, epoch = f.host.teamSetup?.epoch;
  const target = f.host.teamSetup?.markerFocus;
  expect(f.host.teamSetup?.holdRevision).toBe(revision);
  menuPress(f, 'p2', 'ArrowLeft');
  menuPress(f, 'p1', 'ArrowRight', false, revision, epoch);
  expect(f.host.teamSetup?.players.find(p => p.id === target)?.team).toBe(1);
  menuPress(f, 'p1', 'ArrowLeft', false, revision, epoch);
  expect(f.host.teamSetup?.players.find(p => p.id === target)?.team).toBe(0);
  menuPress(f, 'p1', 'Enter'); menuPress(f, 'p1', 'Enter');
  menuPress(f, 'p1', 'ArrowRight', false, revision, epoch);
  expect(f.host.teamSetup?.players.find(p => p.id === target)?.team).toBe(0);
  f.host.stop();
});
it('PLAT-025 leader focus uses the epoch; strict refusals expire and no-op arrows preserve notices', async () => {
  const f = await fixture(8); f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  const revision = f.host.teamSetup?.revision, epoch = f.host.teamSetup?.epoch;
  menuPress(f, 'p2', 'ArrowLeft');
  menuPress(f, 'p1', 'ArrowUp', true, revision, epoch);
  expect(f.host.teamSetup?.markerFocus).toBeTruthy();
  menuPress(f, 'p1', 'Enter', false, revision, epoch);
  expect(f.host.teamSetup?.markerHeld).not.toBe(true);
  const own = () => f.privateMessages.get('p1')?.filter(m => m.t === 'view').at(-1);
  expect(own()).toMatchObject({view:{notice:'Press again',refused:true}});
  menuPress(f, 'p1', 'ArrowLeft'); // Own marker is already on the left edge.
  menuPress(f, 'p2', 'ArrowRight'); // Resend every phone's current notice.
  expect(own()).toMatchObject({view:{notice:'Press again'}});
  f.clock.advance(3000);
  expect(own()).not.toMatchObject({view:{notice:'Press again'}});
  const focus = f.host.teamSetup?.markerFocus;
  menuPress(f, 'p1', 'ArrowDown', true, revision, (epoch ?? 0) - 1);
  expect(f.host.teamSetup?.markerFocus).toBe(focus);
  f.host.stop();
});

it.each([5, 6, 7, 8])('RZ-012 PLAT-025 Rabakz forces pairs for %i players and retains forced teams on return', async count => {
  const f = await fixture(count, true);
  expect(f.host.teamSetup).toMatchObject({ enabled: true, teamsLocked: true });
  f.host.teamInput('p1', 'teams-toggle'); expect(f.host.teamSetup?.enabled).toBe(true);
  f.input('start');
  expect(f.host.teamSetup?.teamCount).toBe(Math.ceil(count / 2));
  expect(f.host.teamSetup?.players.map(p => p.team)).toEqual(Array.from({ length: count }, (_, i) => i % Math.ceil(count / 2)));
  f.host.teamInput('p1', 'teams-back'); expect(f.host.teamSetup).toBeNull();
  f.input('select'); expect(f.host.teamSetup).toMatchObject({ enabled: true, teamsLocked: true });
  f.host.stop();
});
it('RZ-012 Rabakz fifth player joins team 2 and eight-player switches cycle through four teams', async () => {
  const f = await fixture(4, true);
  expect(f.host.teamSetup?.enabled).toBe(false);
  f.host.teamInput('p1', 'teams-toggle'); f.input('start');
  f.join('p5'); expect(f.host.teamSetup?.players[4]?.team).toBe(2);
  expect(f.host.teamSetup).toMatchObject({ enabled: true, teamCount: 3 });
  f.host.stop();
  const eight = await fixture(8, true); eight.input('start');
  eight.host.teamInput('p2', 'teams-switch'); expect(eight.host.teamSetup?.players[1]?.team).toBe(2);
  eight.host.teamInput('p1', 'teams-move', 'seat-4'); expect(eight.host.teamSetup?.players[3]?.team).toBe(0);
  expect(eight.host.teamSetup?.error).toBeNull(); eight.host.stop();
});
