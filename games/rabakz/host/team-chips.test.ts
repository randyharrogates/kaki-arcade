import { expect, it } from 'vitest';
import { rabakz } from '../src/index';
import { privateView } from '../src/rules/views';
import { scenario } from './scenarios';
import { revealOutcome, screenModel } from './view-model';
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
  expect(model?.teams).toEqual([{ id: 0, total: state.teamScores[0] }, { id: 1, total: state.teamScores[1] }]);
  expect(model?.players.every(p => p.team === 0 || p.team === 1)).toBe(true);
  expect(screenModel(rabakz.publicView(scenario('open')))?.teams).toEqual([]);
});
it('RZ-012 RZ-008 retains streaks and awards 100, 150 and doubled 300 to the winning team', () => {
  const state = scenario('reveal-teams');
  const raw = rabakz.publicView(state);
  const winner = raw.players[0];
  if (!winner) throw new Error('Missing winner');
  for (const [streak, gained, finalRound] of [[1, 100, false], [3, 150, false], [3, 300, true]] as const) {
    const view = { ...raw, finalRound, teamAwards: [gained, 0], winners: [winner], players: raw.players.map(p => ({ ...p, gained: p.id === winner.id ? gained : 0, streak })) };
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
  const tied = { ...view, teamAwards: [150, 0], winners: view.players.filter(p => p.team === 0).slice(0, 2), players: view.players.map(p => ({ ...p, gained: p.team === 0 ? 150 : 0 })) };
  expect(revealOutcome(tied, 1810)).toContain('+150 to Red team');
  expect(revealOutcome(tied, 1810)).not.toContain('+300');
});
