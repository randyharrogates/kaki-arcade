import { appendRecent, emptyRecord, validRecord } from './records';
import { meta } from './meta';
import type { GameModule, JsonValue, SettingsSchema, TeamId } from '@kaki/platform';
import { teamsInUse } from '@kaki/platform';
import { createRng, shuffled } from '@kaki/sim-core';
import { step, actionReason } from './rules/flow';
import { readSetupTable, setupProblem } from './rules/setup';
import { CATEGORY_DATA, QUESTION_DATA, seat } from './rules/model';
import type { Question, Settings, State } from './rules/model';
import { scrambleSecrets, secrets } from './rules/secrets';
import { controllerLayout, privateView, publicView, results } from './rules/views';

export type { Question, Settings, State } from './rules/model';
export { CATEGORY_DATA, QUESTION_DATA, DEFAULT_SETTINGS } from './rules/model';

export const rabakz: GameModule<State, Settings, ReturnType<typeof publicView>> = {
  meta,
  retiredTaps: true,
  actionReason: (state, action) => actionReason(state, action, true),
  actionOutcome(before, after, action) {
    if (action.control !== 'answer') return null;
    const old = before.players.find(player => player.info.id === action.player);
    const player = after.players.find(player => player.info.id === action.player);
    return player && old && player.answers.length > old.answers.length ? null : actionReason(after, action) ?? 'closed';
  },
  settings(context): SettingsSchema<Settings> {
    const table = readSetupTable(context.data[CATEGORY_DATA]);
    const values = [...table.categories.filter(category => category.region !== 'singapore'),
      ...table.categories.filter(category => category.region === 'singapore')].map(category => {
      const short = category.region === 'singapore' ? category.title.replace(/^Singapore /, '') :
        category.title.replace('Games, comics and anime', 'Games and anime').replace('Technology and vehicles', 'Tech and vehicles');
      return { value: category.id, label: short.charAt(0).toUpperCase() + short.slice(1),
        group: category.region === 'singapore' ? 'Singapore' : 'Around the world' };
    });
    return { fields: [
      { kind: 'choice', id: 'length', label: 'Questions', default: 10,
        options: ([10, 30, 50] as const).map((value) => ({ value, label: String(value) })) },
      ...(values.length >= 2 ? [{ kind: 'multi' as const, id: 'categories' as const, label: 'Categories', default: [],
        noneLabel: 'Mixed', options: values }] : []),
      { kind: 'choice', id: 'timePerQuestion', label: 'Time per question', default: 20,
        options: ([15, 20, 30] as const).map(value => ({ value, label: `${String(value)} s` })) },
      { kind: 'choice', id: 'difficulty', label: 'Difficulty', default: 'mixed', help: 'Easy suits children',
        options: (['easy', 'mixed', 'hard'] as const).map((value) => ({ value, label: value.slice(0, 1).toUpperCase() + value.slice(1) })) },
    ], check: settings => setupProblem(table, settings) };
  },
  preload: (settings) => [{ key: settings === null ? CATEGORY_DATA : QUESTION_DATA,
    kind: 'data' }],
  init(seed, players, settings, context) {
    const source = context.data[QUESTION_DATA] as unknown as readonly Question[] | undefined;
    if (!source || source.length < settings.length) throw new Error('bank-too-small');
    if (source.length > settings.length) throw new Error('bank-too-large');
    if (new Set(source.map((q) => q.id)).size !== source.length) throw new Error('duplicate-question-id');
    settings = { ...settings, categories: settings.categories ?? [] };
    const rng = createRng(seed);
    const questions = source.map((q) => {
      if (q.options.length !== 4 || !Number.isInteger(q.correct) ||
          q.correct < 0 || q.correct > 3) throw new Error('Invalid question');
      const order = shuffled(rng, [0, 1, 2, 3]);
      return { ...q, options: order.map((index) => q.options[index]) as
        [string, string, string, string], correct: order.indexOf(q.correct) };
    });
    const teams = teamsInUse(players);
    const teamScores = teams ? Array.from({ length: Math.max(2, ...players.map(p => (p.team ?? 0) + 1)) }, () => 0) : [];
    const record = validRecord(context.saved) ? context.saved : emptyRecord();
    return { savedRecord: record, soloEligible: players.length === 1 && validRecord(context.saved),
      ...(players.length === 1 && validRecord(context.saved) && (record.bests[String(settings.length)] ?? 0) > 0 ? { soloBest: record.bests[String(settings.length)] } : {}), rng, questions, settings, nextSeat: players.length, retiredRevisions: {}, players: players.map((info, index) => seat(info, false, index)),
      teams, teamScores, teamChanges: teamScores.map(() => 0), round: 0, phase: 'question',
      wrongPresses: {}, tick: 0, elapsed: 0, firstCorrect: null, wrong: [], winners: [] };
  },
  save(state) {
    const bests = { ...state.savedRecord.bests };
    const score = state.players[0]?.score ?? 0;
    if (isNewBest(state)) bests[String(state.settings.length)] = score;
    return { recent: appendRecent(state.savedRecord.recent, state.questions.slice(0, state.round + (state.phase === 'final' ? 0 : 1)).map(q => q.id)), bests };
  },
  step,
  joinTeam(state) {
    return state.teamScores.map((score, team) => ({ team: team as TeamId, score,
      count: state.players.filter(p => p.info.team === team).length }))
      .sort((a, b) => a.count - b.count || a.score - b.score || a.team - b.team)[0]?.team ?? 0;
  },
  join(state, player) {
    if (state.players.some((item) => item.info.id === player.id)) return state;
    const added = { ...seat(player, state.tick !== 0, state.nextSeat),
      privateRevision: (state.retiredRevisions[player.id] ?? -1) + 1, eligible: state.tick === 0 || state.phase !== 'question' };
    const { soloBest: _best, ...multiplayer } = state;
    return { ...(_best === undefined ? state : multiplayer), soloEligible: false, nextSeat: state.nextSeat + 1, players: [...state.players, added] };
  },
  leave(state, id) {
    const departing = state.players.find((player) => player.info.id === id);
    if (!departing) return state;
    return { ...state, retiredRevisions: { ...state.retiredRevisions,
      [id]: departing.privateRevision },
      players: state.players.filter((player) => player.info.id !== id) };
  },
  publicView, privateView, controllerLayout, results, secrets, scrambleSecrets,
  pause: state => ({ ...state, timerSync: { round: state.round, elapsed: state.elapsed, paused: true } }),
  resume: state => { const { timerSync, ...resumed } = state; return timerSync ? resumed : state; },
  pauseOnDisconnect: (state) => state.phase !== 'scoreboard' && state.phase !== 'final' && state.phase !== 'over',
  isOver: (state) => state.phase === 'over',
  assets: (state) => state.questions.flatMap((q) => q.picture ?
    [{ key: q.picture.file, kind: 'image' as const }] : []),
};
// Useful for callers constructing the preload payload without importing a content package.
export function questionData(questions: readonly Question[]): JsonValue {
  return questions as unknown as JsonValue;
}

export { meta } from './meta';

export function isNewBest(state: State): boolean {
  return state.soloEligible && state.phase === 'over' && (state.players[0]?.score ?? 0) > (state.soloBest ?? 0);
}
export { RECORD_VERSION, emptyRecord, validRecord } from './records';

/** RZ-013: claim a best in the TV view only after the shell confirms saving. */
export function savedView(view: ReturnType<typeof publicView>, state: State): ReturnType<typeof publicView> {
  return isNewBest(state) ? { ...view, soloBest: state.players[0]?.score ?? 0, newBest: true } : view;
}
