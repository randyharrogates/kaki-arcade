import { expect, it } from 'vitest';
import type { PlayerInfo } from './game/types';
import { reconcileTeams, splitTeams, switchTeam, teamsRequired } from './teams';
const players = (count: number): PlayerInfo[] => Array.from({ length: count }, (_, i) => ({ id: `p${String(i + 1)}`, seat: i + 1, colour: 'seat-1', name: `Player ${String(i + 1)}` }));
it.each([2, 3, 4, 7, 8])('PLAT-025 balances %i seats with the leader first, deterministically', count => {
  const input = players(count);
  const result = splitTeams(input, count);
  expect(result.find(p => p.seat === count)?.team).toBe(0);
  expect(Math.abs(result.filter(p => p.team === 0).length - result.filter(p => p.team === 1).length)).toBeLessThanOrEqual(1);
  expect(splitTeams([...input].reverse(), count)).toEqual(result);
  expect(input.every(p => p.team === undefined)).toBe(true);
});
it('PLAT-025 switches without mutation and refuses an empty side, allowing uneven teams', () => {
  const split = splitTeams(players(4), 1);
  const moved = switchTeam(split, 'p1', 1);
  expect(moved.reason).toBeNull(); expect(moved.players.find(p => p.id === 'p1')?.team).toBe(1);
  expect(split[0]?.team).toBe(0);
  expect(switchTeam(moved.players, 'p3', 1).reason).toContain('at least one');
  const eight = switchTeam(splitTeams(players(8), 1), 'p1', 1);
  expect(eight.reason).toBeNull(); expect(eight.players.filter(p => p.team === 1)).toHaveLength(5);
  expect(switchTeam(split, 'p1', 1).reason).toBeNull();
});
it('PLAT-025 joins the smaller side, ties red; leaves preserve choices unless a side empties', () => {
  const split = splitTeams(players(4), 1);
  const joined = reconcileTeams(split, players(5), 1);
  expect(joined.find(p => p.seat === 5)?.team).toBe(0);
  expect(reconcileTeams(joined, players(6), 1).find(p => p.seat === 6)?.team).toBe(1);
  const moved = switchTeam(split, 'p1', 1).players;
  const left = reconcileTeams(moved, players(4).filter(p => p.id !== 'p2'), 1);
  expect(left.find(p => p.id === 'p1')?.team).toBe(1);
  const emptied = reconcileTeams(moved, players(4).filter(p => p.id !== 'p3'), 1);
  expect(emptied.filter(p => p.team === 0)).toHaveLength(2);
});

it.each([2, 3, 4] as const)('PLAT-025 defaults for one to eight players, maximum %i', maxTeams => {
  for (let n = 1; n <= 8; n++) {
    const count = Math.max(2, Math.min(maxTeams, Math.ceil(n / 2)));
    const split = splitTeams(players(n), 1, { maxTeams });
    expect(new Set(split.map(p => p.team)).size).toBe(Math.min(n, count));
    const sizes = Array.from({ length: Math.min(n, count) }, (_, team) => split.filter(p => p.team === team).length);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
    if (maxTeams === 2) expect(split).toEqual(splitTeams(players(n), 1));
  }
});
it('PLAT-025 capacity and empty-team reasons are specific and immutable', () => {
  const split = splitTeams(players(8), 1, { maxTeams: 4 });
  expect(switchTeam(split, 'p1', 2, { maxTeamSize: 2 }).reason).toBe('Teams hold up to 2.');
  const moved = switchTeam(split, 'p1', 2).players;
  expect(switchTeam(moved, 'p5', 3).reason).toBe('Red needs at least one player.');
});
it('PLAT-025 joins and leaves keep every automatic team occupied', () => {
  for (let n = 2; n <= 8; n++) {
    const previous = splitTeams(players(8), 1, { maxTeams: 4 });
    const next = reconcileTeams(previous, players(n), 1, { maxTeams: 4, maxTeamSize: 4 });
    const count = Math.min(4, Math.max(2, Math.ceil(n / 2)));
    for (let team = 0; team < count; team++) expect(next.filter(p => p.team === team).length).toBeGreaterThan(0);
    expect(reconcileTeams(next, players(8), 1, { maxTeams: 4 })).toHaveLength(8);
  }
});
it('PLAT-025 threshold forces teams only at and above the configured count', () => {
  for (let n = 1; n <= 8; n++) {
    expect(teamsRequired(n, { teamsFromPlayers: 5 })).toBe(n >= 5);
    expect(teamsRequired(n)).toBe(false);
  }
});

it('PLAT-025 a removed team alone is redistributed; a lone Blue keeps their side', () => {
  const previous = splitTeams(players(7), 1, { maxTeams: 4 });
  const next = reconcileTeams(previous, players(6), 1, { maxTeams: 4 });
  for (const player of previous.filter(p => p.seat <= 6 && p.team !== 3)) expect(next.find(p => p.id === player.id)?.team).toBe(player.team);
  expect(next.find(p => p.team === 3)).toBeUndefined();
  const lone = players(1)[0]; if (!lone) throw new Error('Missing fixture player');
  expect(reconcileTeams([{ ...lone, team: 1 }], players(1), 1)[0]?.team).toBe(1);
});
it('PLAT-025 repairs an overfull retained team', () => {
  const previous: PlayerInfo[] = players(6).map((p, i) => ({ ...p, team: i < 5 ? 0 : 1 }));
  const next = reconcileTeams(previous, players(6), 1, { maxTeamSize: 3 });
  expect(next.filter(p => p.team === 0)).toHaveLength(3);
  expect(next.filter(p => p.team === 1)).toHaveLength(3);
});

it('PLAT-025 a 3-2-2-1 leave moves only one retained player', () => {
  const before = players(8).map((p, i) => ({ ...p, team: ([0,0,0,1,1,2,2,3] as const)[i] ?? 0 }));
  const remaining = before.slice(0, 7);
  const next = reconcileTeams(before, remaining, 1, { maxTeams: 4 });
  expect(next.filter((p, i) => p.team !== remaining[i]?.team)).toHaveLength(1);
  expect([0,1,2,3].map(team => next.filter(p => p.team === team).length)).toEqual([2,2,2,1]);
});

it('PLAT-025 two-team games permit 3 v 1 and refuse a fifth cook', () => {
  const rules = { maxTeams: 2 as const, maxTeamSize: 4 };
  const four = splitTeams(players(4), 1, rules);
  expect(switchTeam(four, 'p1', 1, rules).players.filter(p => p.team === 1)).toHaveLength(3);
  const eight = splitTeams(players(8), 1, rules);
  expect(switchTeam(eight, 'p1', 1, rules).reason).toBe('Teams hold up to 4.');
});
