import type { TeamId } from '@kaki/platform';
import { expect, it } from 'vitest';
import type { State } from '../src/index';
import type { RabakzPublicView } from './view-model';
import { rabakz } from '../src/index';
import { privateView } from '../src/rules/views';
import { advance, answer, scenario } from './scenarios';
import { revealOutcome, screenModel, teamFooterFit, fallbackMeasure, textLines } from './view-model';
import { space } from '@kaki/ui';

it('PLAT-025 RZ-012 supplies each own team badge in every phone phase, absent in free-for-all', () => {
  for (const name of ['reveal-teams', 'reveal-one-winner'] as const) {
    const state = scenario(name);
    for (const phase of ['question', 'reveal', 'final', 'scoreboard', 'over'] as const) for (const player of state.players) {
      const view = privateView({ ...state, phase }, player.info.id);
      expect(view?.headerBadge).toEqual(name === 'reveal-teams' ? {
        text: player.info.team === 0 ? 'Red team' : 'Blue team',
        colour: player.info.team === 0 ? 'team-red' : 'team-blue',
      } : undefined);
    }
  }
});
it('PLAT-025 RZ-012 splits teams red then blue with current totals', () => {
  const state = scenario('reveal-teams');
  const model = screenModel(rabakz.publicView(state));
  expect(model?.teams).toEqual([{ id: 0, total: state.teamScores[0], gained: rabakz.publicView(state).teamAwards?.[0] ?? 0 }, { id: 1, total: state.teamScores[1], gained: rabakz.publicView(state).teamAwards?.[1] ?? 0 }]);
  expect(model?.players.every(p => p.team === 0 || p.team === 1)).toBe(true);
  expect(screenModel(rabakz.publicView(scenario('open')))?.teams).toEqual([]);
});
it('RZ-012 RZ-008 retains streaks and awards 100, 150 and doubled 300 to the winning team', () => {
  const state = scenario('reveal-teams');
  const raw = rabakz.publicView(state);
  const winner = raw.players[0];
  if (!winner) throw new Error('Missing winner');
  for (const [streak, gained, finalRound] of [[1, 100, false], [3, 150, false], [3, 300, true]] as const) {
    const view: RabakzPublicView = { ...raw, finalRound, teamAwards: [gained, 0], winners: [winner], players: raw.players.map(p => ({ ...p, gained: p.id === winner.id ? gained : 0, streak })) };
    expect(revealOutcome(view, 1810)).toBe(`Mei got it${streak >= 3 ? ` · Streak 3 · +${String(finalRound ? 100 : 50)} bonus` : ''} · +${String(gained)} to Red team`);
    const base = `Mei got it · +${String(gained)} to Red team`;
    const chip = 'Red team'.length + 2 * space[13] + space[8];
    const measure = (text: string) => text.length;
    const short = `Mei got it · Streak 3 · +${String(gained)} to Red team`;
    expect(revealOutcome(view, base.length + chip, measure)).toBe(base);
    if (streak >= 3) expect(revealOutcome(view, short.length + chip, measure)).toBe(short);
  }
});

it('RZ-012 awards a tied team once and retains a departed winner’s team award', () => {
  const state = scenario('reveal-teams');
  const view = rabakz.publicView(state);
  const winner = view.winners[0];
  if (!winner) throw new Error('Missing winner');
  const departed = { ...view, players: view.players.filter(p => p.id !== winner.id) };
  expect(revealOutcome(departed, 1810)).toContain(`+${String(view.teamAwards?.[winner.team ?? 0])} to ${winner.team === 0 ? 'Red team' : 'Blue team'}`);
  const tied: RabakzPublicView = { ...view, teamAwards: [150, 0], winners: view.players.filter(p => p.team === 0).slice(0, 2), players: view.players.map(p => ({ ...p, gained: p.team === 0 ? 150 : 0 })) };
  expect(revealOutcome(tied, 1810)).toContain('+150 to Red team');
  expect(revealOutcome(tied, 1810)).not.toContain('+300');
});

it.each([[0, 0, 1, 100], [0, 2, 1, 150], [9, 2, 1, 300], [0, 0, 2, 100]] as const)(
  'RZ-012 published award equals team score change: round %i streak %i winners %i gain %i', (round, streak, count, gain) => {
    const open = scenario('open');
    let state: State = { ...open, round, teams: true, teamScores: [0, 0], teamChanges: [0, 0], players: open.players.map((p, i) => ({ ...p, streak, info: { ...p.info, team: (i % 2) as TeamId } })) };
    const before = state.teamScores;
    state = advance(state, [0, 2].slice(0, count).map(i => answer(state, i, state.questions[round]?.correct ?? 0)));
    while (state.phase === 'question') state = advance(state);
    const view = rabakz.publicView(state);
    expect(view.teamAwards).toEqual([gain, 0]);
    for (const team of [0, 1] as const) expect(view.teamAwards?.[team]).toBe((state.teamScores[team] ?? 0) - (before[team] ?? 0));
  });

it('RZ-012 fits eight tied winners across both teams without a streak', () => {
  const open = scenario('open');
  let state: State = { ...open, teams: true, teamScores: [0, 0], teamChanges: [0, 0], players: open.players.map((p, i) => ({ ...p, info: { ...p.info, team: (i % 2) as TeamId } })) };
  state = advance(state, state.players.map((_, i) => answer(state, i, state.questions[0]?.correct ?? 0)));
  while (state.phase === 'question') state = advance(state);
  const view = rabakz.publicView(state);
  const measure = (text: string) => text.length;
  const chips = 'Red teamBlue team'.length + 4 * space[13] + 2 * space[8];
  const award = ' · +100 to Red team · +100 to Blue team';
  const width = '8 got it'.length + award.length + chips;
  const outcome = revealOutcome(view, width, measure);
  expect(outcome).toBe('8 got it' + award);
  expect(measure(outcome) + chips).toBeLessThanOrEqual(width);
});


it('RZ-012 fits every seven/eight-player split and wide names with four rows at most', () => {
  const base = rabakz.publicView(scenario('reveal-teams'));
  for (const count of [7, 8]) for (let split = 1; split < count; split++) {
    for (const name of ['Mei', 'W'.repeat(12), '麗'.repeat(12), '😀'.repeat(12)]) {
      for (const phase of ['question', 'reveal'] as const) {
        const view = { ...base, phase, players: base.players.slice(0, count).map((p, i) => ({ ...p, name, team: i < split ? 0 as const : 1 as const })) };
        const model = screenModel(view);
        if (!model) throw new Error('Missing screen model');
        expect(model.fit.fits).toBe(true);
        expect(model.teamFooter.halves.every(h => h.rows <= 4)).toBe(true);
        expect(model.teamFooter.halves.flatMap(h => h.names).every(n => n.fontSize === '34px')).toBe(true);
        expect(teamFooterFit(view, 233, 377).fits).toBe(false);
        expect(teamFooterFit(view, 1810, 144).fits).toBe(false);
      }
    }
  }
  const noAwards = { ...base }; delete noAwards.teamAwards;
  expect(screenModel(noAwards)?.fit.fits).toBe(false);
});

it('RZ-012 fits wide-name team winners in one line with count fallback', () => {
  const base = rabakz.publicView(scenario('reveal-teams'));
  for (const count of [0, 1, 2, 3, 4, 5, 6, 7, 8]) for (const name of ['W'.repeat(12), '麗'.repeat(12), '😀'.repeat(12)]) {
    const players = base.players.map(p => ({ ...p, name, streak: 0 }));
    const view = { ...base, players, winners: players.slice(0, count), teamAwards: [100, 100] as [number, number] };
    const outcome = revealOutcome(view, 1810);
    const chipWidth = ['Red team', 'Blue team'].reduce((sum, text) => sum + fallbackMeasure(text, 34, 'body') + 2 * space[13] + space[8], 0);
    expect(textLines(outcome, 1810 - chipWidth, 34).length).toBe(1);
    if (count === 3) expect(outcome).toContain('3 got it');
    expect(outcome).not.toContain('Streak');
  }
});
