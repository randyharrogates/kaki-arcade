import { conformanceTimeout } from './kit';
import { rank, nullPrivateDots, redealDots } from '../test-fixtures/dots.fixture';
import { describe, expect, it } from 'vitest';
import {
  keep,
  DOTS_SOURCES,
  PICKS_SOURCES,
  DOTS_SCENARIOS,
  PICKS_SCENARIOS,
  dots,
  PICKS_DATA,
  picks,
  CONFORMANCE_CHECKS,
  assertConformance,
  checkResults,
  formatReport,
  makePlayers,
  settingsSchema,
  runConformance,
  brisk,
} from './conformance-support.test';
describe('the conformance kit on the fixture games', () => {
  it('passes Dots (real time, returns-new, optional teams)', { timeout: conformanceTimeout(2680) }, () => {
    const report = keep(
      'Dots, as written',
      runConformance(dots, DOTS_SCENARIOS, { sources: DOTS_SOURCES, allowImports: ['vitest'] }),
    );
    expect(formatReport(report)).toMatch(/PASSES/);
    expect(report.ok, formatReport(report)).toBe(true);
    expect(report.stepMode).toBe('returns-new');
    expect(report.checks.map((check) => check.id)).toEqual(CONFORMANCE_CHECKS.map(([id]) => id));
    expect(report.checks.every((check) => check.applied > 0 || check.status === 'not-applicable')).toBe(true);
    expect(
      report.scenarios.every((scenario) => scenario.steps >= 2000 && scenario.overAtStep > 0),
    ).toBe(true);
  });
  it(
    'passes Picks (turn-phased, in-place, secrets, data and a saved best)',
    { timeout: conformanceTimeout(2641) },
    () => {
      const report = keep(
        'Picks, as written',
        assertConformance(picks, PICKS_SCENARIOS, {
          sources: PICKS_SOURCES,
          allowImports: ['vitest'],
          data: PICKS_DATA,
        }),
      );
      expect(report.stepMode).toBe('in-place');
      expect(report.scenarios.map((scenario) => scenario.overAtStep > 0)).toEqual([
        true,
        true,
        true,
      ]);
    },
  );
  it('gives the same report twice (the kit itself is deterministic)', { timeout: conformanceTimeout(1749) }, () => {
    const run = (): string =>
      formatReport(
        runConformance(dots, DOTS_SCENARIOS.slice(1, 2), {
          sources: DOTS_SOURCES,
          allowImports: ['vitest'],
        }),
      );
    const stable = (report: string): string =>
      report
        .split('\n')
        .filter((line) => !line.includes('step ms:'))
        .join('\n');
    expect(stable(run())).toBe(stable(run()));
  });
  it('assertConformance throws the whole report', { timeout: conformanceTimeout(484) }, () => {
    expect(() => assertConformance(dots, DOTS_SCENARIOS.slice(2), { sources: [] })).toThrow(
      /FAIL {2}purity[\s\S]*no source files were given/,
    );
  });
  it('refuses a scenario the game cannot play, and a run with no scenarios', { timeout: conformanceTimeout(51) }, () => {
    const nine = runConformance(dots, [{ name: 'nine', players: 9 }], {
      sources: DOTS_SOURCES,
      allowImports: ['vitest'],
    });
    expect(formatReport(nine)).toMatch(/asks for 9 players; the game takes 1 to 8/);
    const teams = runConformance(
      picks,
      [{ name: 'teams', players: 4, teams: true, data: PICKS_DATA }],
      { sources: PICKS_SOURCES, allowImports: ['vitest'], data: PICKS_DATA },
    );
    expect(formatReport(teams)).toMatch(/asks for teams/);
    const none = runConformance(dots, [], { sources: DOTS_SOURCES, allowImports: ['vitest'] });
    expect(formatReport(none)).toMatch(/no scenarios were given/);
    const noData = runConformance(picks, [{ name: 'no data', players: 2 }], {
      sources: PICKS_SOURCES,
      allowImports: ['vitest'],
    });
    expect(formatReport(noData)).toMatch(
      /preload\(null\) names "picks\/numbers.json" but the kit was given no such data/,
    );
    const badSettings = runConformance(
      dots,
      [{ name: 'bad', players: 2, settings: { seconds: 15 } }],
      { sources: DOTS_SOURCES, allowImports: ['vitest'] },
    );
    expect(formatReport(badSettings)).toMatch(
      /the scenario's settings do not validate: Match length/,
    );
  });
});
describe('checkResults', () => {
  const four = makePlayers(4, false);
  const row = (id: string, place: number, score: number) => ({
    id,
    place,
    score,
    joinedMidGame: false,
  });
  it('accepts ties that share a place and skip the next', () => {
    expect(
      checkResults(
        {
          mode: 'players',
          players: [row('p1', 1, 9), row('p2', 1, 9), row('p3', 3, 4), row('p4', 4, 0)],
        },
        four,
      ),
    ).toEqual([]);
  });
  it('accepts coop with a shared score and everyone first', () => {
    expect(
      checkResults(
        {
          mode: 'coop',
          score: 310,
          players: four.map((player) => row(player.id, 1, 310)),
          extras: { stars: 2 },
        },
        four,
      ),
    ).toEqual([]);
    expect(
      checkResults({ mode: 'coop', players: four.map((player) => row(player.id, 1, 0)) }, four),
    ).toEqual(['in coop, results.score must be the shared score']);
  });
  it('accepts teams, with the players still listed', () => {
    const teams = makePlayers(4, true);
    const players = [row('p1', 1, 5), row('p2', 2, 3), row('p3', 3, 1), row('p4', 4, 0)];
    expect(
      checkResults(
        {
          mode: 'teams',
          players,
          teams: [
            { team: 0, place: 1, score: 6 },
            { team: 1, place: 2, score: 3 },
          ],
        },
        teams,
      ),
    ).toEqual([]);
    expect(checkResults({ mode: 'teams', players }, teams)[0]).toMatch(
      /must list team 0 and team 1/,
    );
    expect(checkResults({ mode: 'players', players }, teams)[0]).toMatch(/played in teams/);
    expect(checkResults({ mode: 'teams', players, teams: [] }, four)[0]).toMatch(
      /not played in teams/,
    );
  });
  it('says what is wrong with a list that is not total or not in order', () => {
    const problems = (
      players: {
        id: string;
        place: number;
        score: number;
      }[],
    ): string => checkResults({ mode: 'players', players }, four).join('\n');
    expect(problems([row('p1', 1, 9), row('p2', 2, 4), row('p3', 3, 1)])).toMatch(
      /p4 is in the match but missing/,
    );
    expect(problems([row('p1', 1, 9), row('p1', 2, 4), row('p3', 3, 1), row('p4', 4, 0)])).toMatch(
      /p1 is listed twice/,
    );
    expect(
      problems([
        row('p1', 1, 9),
        row('p2', 2, 4),
        row('p3', 3, 1),
        row('p4', 4, 0),
        row('p9', 5, 0),
      ]),
    ).toMatch(/p9 is listed but is not in the match/);
    expect(problems([row('p1', 1, 2), row('p2', 2, 4), row('p3', 3, 1), row('p4', 4, 0)])).toMatch(
      /p2 is placed below the row above but has a higher score/,
    );
    expect(problems([row('p1', 1, 9), row('p2', 1, 4), row('p3', 3, 1), row('p4', 4, 0)])).toMatch(
      /shares place 1 with the row above but has a different score/,
    );
    expect(problems([row('p1', 1, 9), row('p2', 2, 9), row('p3', 2, 9), row('p4', 5, 0)])).toMatch(
      /p4 has place 5; after 3 better rows it must be 4/,
    );
    expect(problems([row('p1', 2, 9), row('p2', 2, 9), row('p3', 3, 1), row('p4', 4, 0)])).toMatch(
      /listed first with place 2/,
    );
    expect(
      problems([row('p1', 1, Number.NaN), row('p2', 2, 4), row('p3', 3, 1), row('p4', 4, 0)]),
    ).toMatch(/NaN/);
    expect(checkResults({ mode: 'ladder', players: [] }, four)[0]).toMatch(
      /must be players, teams or coop/,
    );
    expect(checkResults(null, four)[0]).toMatch(/players list/);
  });
});
// ---------------------------------------------------------------------------------------------

// Adapted from the review skeletons: a no-secrets kitchen and a full new deal.
for (const [name, game, measuredLoadedMs] of [
  ['always-null private view', nullPrivateDots, 2051],
  ['full round re-deal', redealDots, 2018],
] as const) it(`round 3 passes ${name}`, { timeout: conformanceTimeout(measuredLoadedMs) }, () => {
  const report = keep(`Dots ${name}`, runConformance(game,
    DOTS_SCENARIOS.filter((_, i) => i !== 1), { sources: DOTS_SOURCES, allowImports: ['vitest'] }));
  expect(report.ok, formatReport(report)).toBe(true);
  if (name === 'always-null private view') {
    expect(report.checks.find((c) => c.id === 'private-revision')?.status).toBe('not-applicable');
    expect(formatReport(report)).toContain('N/A  private-revision');
  }
});
it('round 3 lets a lone waiting joiner finish auto-skips beyond the scenario length', { timeout: conformanceTimeout(2885) }, () => {
  const report = keep('Picks solo waiting joiner auto-skips', runConformance(picks, [
    { name: 'solo short match', players: 1, data: PICKS_DATA, script: brisk },
    { name: 'full short match', players: 8, data: PICKS_DATA, script: brisk },
    { name: 'solo slow auto-skips', players: 1, data: PICKS_DATA,
      settings: { rounds: 3, pickSeconds: 20 }, script: () => ({}) },
  ], { sources: PICKS_SOURCES, allowImports: ['vitest'], data: PICKS_DATA }));
  expect(report.ok, formatReport(report)).toBe(true);
  expect(report.scenarios.some((s) => (s.membershipReplay?.steps ?? 0) > 2000 && (s.membershipReplay?.overAtStep ?? 0) > 2000)).toBe(true);
});

it('CTRL-009 requires an explicit localSeat declaration', () => {
  const invalid = { ...dots, meta: { ...dots.meta, localSeat: undefined } } as unknown as typeof dots;
  const report = runConformance(invalid, [], { sources: DOTS_SOURCES });
  expect(report.ok).toBe(false);
  expect(formatReport(report)).toContain('localSeat must be play or watch');
});

it('PLAT-025 results must include all four teams exactly once', () => {
  const players = makePlayers(8, true).map((p, i) => ({ ...p, team: (i % 4) as 0 | 1 | 2 | 3 }));
  const result = { mode: 'teams' as const, players: players.map(p => ({ id: p.id, score: 10, place: 1, joinedMidGame: false })), teams: [0, 1, 2, 3].map(team => ({ team: team as 0 | 1 | 2 | 3, place: 1, score: 20 })) };
  expect(checkResults(result, players)).toEqual([]);
  expect(checkResults({ ...result, teams: result.teams.slice(0, 3) }, players)).not.toEqual([]);
  expect(checkResults({ ...result, teams: result.teams.map(() => (result.teams[0] ?? { team: 0 as const, place: 1, score: 20 })) }, players)).not.toEqual([]);
});
it('PLAT-025 plays a complete four-team game through conformance', { timeout: conformanceTimeout(2680) }, () => {
  const game: typeof dots = { ...dots, meta: { ...dots.meta, players: { min: 7, max: 8 }, solo: false, teams: 'required', maxTeams: 4 },
    results(state) {
      return { ...dots.results(state), teams: rank(([0, 1, 2, 3] as const).map(team => ({ team, score: state.dots.filter(dot => dot.team === team).reduce((sum, dot) => sum + dot.score, 0) }))) };
    } };
  const report = runConformance(game, [{ name: 'four teams with seven', players: 7, teams: true, settings: { seconds: 20 } }, { name: 'four pairs', players: 8, teams: true, settings: { seconds: 20 } }], { sources: DOTS_SOURCES });
  expect(report.ok, formatReport(report)).toBe(true);
});

it.each([42, 'x'.repeat(90), null])('PLAT-025 results refuse invalid extras.detail %s', detail => {
  const players = makePlayers(2, true);
  expect(checkResults({ mode: 'teams', players: players.map(p => ({id:p.id, score:0, place:1, joinedMidGame:false})), teams: [0,1].map(team => ({team, place:1, score:0, extras:{detail}})) }, players)).toContain('team extras.detail must be a string of at most 89 characters');
});

it('PLAT-025 no-team init is skipped at the forced threshold and automatic counts cover two to four', { timeout: conformanceTimeout(2680) }, () => {
  const seen = new Set<number>();
  const game: typeof dots = { ...dots, meta: { ...dots.meta, maxTeams: 4, teamsFromPlayers: 5 },
    results(state) {
      const result = dots.results(state);
      return !state.teams ? result : { ...result, teams: rank((state as typeof state & { fixtureTeams: (0 | 1 | 2 | 3)[] }).fixtureTeams.map(team => ({team, score: state.dots.filter(dot => dot.team === team).reduce((sum, dot) => sum + dot.score, 0)}))) };
    },
    init(seed, players, settings, context) {
      if (players.length >= 5 && !context.teams) throw new Error('teams required');
      if (context.teams) seen.add(new Set(players.map(p => p.team)).size);
      return { ...dots.init(seed, players, settings, context), fixtureTeams: [...new Set(players.flatMap(p => p.team === undefined ? [] : [p.team]))] };
    },
  };
  const report = runConformance(game, [{name: "solo", players: 1, teams: false, settings: {seconds: 20}}, {name: "threshold teams", players: 8, teams: true, settings: {seconds: 20}}], { sources: DOTS_SOURCES });
  expect(report.ok, formatReport(report)).toBe(true);
  expect([...seen].sort()).toEqual([2, 3, 4]);
});
it.each([{ maxTeams: 4 as const }, { teamsFromPlayers: 5 }])('PLAT-025 meta refuses team limits with no teams: %j', fields => {
  const game = { ...dots, meta: { ...dots.meta, teams: 'none' as const, ...fields } };
  const report = runConformance(game, [], { sources: DOTS_SOURCES });
  expect(report.checks.find(check => check.id === 'meta')?.failures.join(' ')).toContain('team limits require team play');
});
it('PLAT-025 settings omit the teams-off variant when every supported count forces teams', () => {
  const variants: boolean[] = [];
  const game: typeof dots = { ...dots, meta: { ...dots.meta, players: { min: 5, max: 8 }, solo: false, maxTeams: 4, teamsFromPlayers: 5 },
    init(seed, players, settings, context) { return dots.init(seed, players, settings, context); },
    settings: context => { variants.push(context.teams); return settingsSchema(dots, context); },
  };
  runConformance(game, [], { sources: DOTS_SOURCES });
  expect(variants.length).toBeGreaterThan(0);
  expect(variants.every(Boolean)).toBe(true);
});

it('PLAT-025 accepts an 89-character result detail', () => {
  const players = makePlayers(2, true);
  expect(checkResults({ mode: 'teams', players: players.map(p => ({id:p.id,score:0,place:1,joinedMidGame:false})), teams: [0,1].map(team => ({team,place:1,score:0,extras:{detail:'x'.repeat(89)}})) }, players)).toEqual([]);
});
