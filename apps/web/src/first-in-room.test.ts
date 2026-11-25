import { takeCooks } from '../../../games/tabao-rush/src/rules/picker.fixture';
import { tabaoRush } from '../../../games/tabao-rush/src/rules/game';
import { createRound } from '../../../games/tabao-rush/src/rules/game';
import { peekPoker } from '../../../games/peek-poker/src/rules/game';
import { rabakz, DEFAULT_SETTINGS, QUESTION_DATA, questionData } from '../../../games/rabakz/src/index';
import { scenario } from '../../../games/rabakz/host/scenarios';
import { EMPTY_SETUP } from '@kaki/platform';
import { makePlayers } from '@kaki/platform/kit';
import { expect, it } from 'vitest';
import { createHostSnapshotStore, createRoom, restoreHost } from '@kaki/platform';
import { completedFirstRun, firstInRoom } from './first-in-room';
it('TR-055 derives firstInRoom per game from existing completed totals and C-22 restore', async () => {
  const game = 'tabao-rush';
  expect(firstInRoom({ scores: {} }, game)).toBe(true);
  const scores = { 'seat-1': { [game]: 0 } };
  expect(firstInRoom({ scores }, game)).toBe(false); expect(firstInRoom({ scores }, 'peek-poker')).toBe(true);
  const values = new Map<string, string>();
  const store = createHostSnapshotStore({ storage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => { values.set(key, value); }, removeItem: key => { values.delete(key); } }, clock: { now: () => 1000, schedule: () => 1, cancel: () => undefined }, validateSelection: () => true });
  const credentials = { code: 'H7KQ9MXR', hostToken: 'host-private-value-1234567890123456' };
  expect(store.write({ credentials, createdAt: 1000, room: createRoom(), scores, results: [], selection: null }, true)).toBe(true);
  const restored = await restoreHost({ store, clock: { now: () => 1000, schedule: () => 1, cancel: () => undefined }, reopen: () => Promise.resolve({ ...credentials, reopened: true, link: { stop() { /* Fixture has no socket. */ } } }) });
  expect(restored).not.toBeNull(); expect(firstInRoom(restored && 'scores' in restored ? restored : { scores: {} }, game)).toBe(false);
});


it('TR-055 versus then co-op gets the tutorial; subsequent co-op rounds do not', () => {
  let history = { scores: {}, firstRunDone: [] as readonly string[] };
  const game = tabaoRush.meta.id;
  const versus = tabaoRush.results(createRound({ versus: true }).init(1, makePlayers(2, true), {}, { ...EMPTY_SETUP, teams: true }));
  expect(versus.clearsFirstRun).toBe(false);
  history = { ...history, firstRunDone: completedFirstRun(history, game, versus) };
  const coop = () => takeCooks(tabaoRush.init(1, makePlayers(1, false), {}, { ...EMPTY_SETUP, firstInRoom: firstInRoom(history, game) }));
  expect(coop().phase).toBe('tutorial');
  const round = coop();
  const completed = { ...round, phase: 'play' as const, tick: round.endTick };
  expect(tabaoRush.isOver(completed)).toBe(true);
  expect(tabaoRush.results(completed).clearsFirstRun).toBe(true);
  history = { ...history, firstRunDone: completedFirstRun(history, game, tabaoRush.results(completed)) };
  expect(coop().phase).not.toBe('tutorial');
  history = { ...history, firstRunDone: completedFirstRun(history, game, versus) };
  expect(coop().phase).not.toBe('tutorial');
});
it.each([
  { id: peekPoker.meta.id, result: () => peekPoker.results(peekPoker.init(1, makePlayers(4, false), { rounds: 3 }, EMPTY_SETUP)) },
  { id: rabakz.meta.id, result: () => rabakz.results(rabakz.init(1, makePlayers(4, false), DEFAULT_SETTINGS, { ...EMPTY_SETUP, data: { [QUESTION_DATA]: questionData(scenario('open').questions) } })) },
])('TR-055 $id defaults to clearing first-run after one round', module => {
  const results = module.result();
  expect(results.clearsFirstRun).toBeUndefined();
  const history = { scores: {}, firstRunDone: [] };
  expect(firstInRoom(history, module.id)).toBe(true);
  expect(firstInRoom({ ...history, firstRunDone: completedFirstRun(history, module.id, results) }, module.id)).toBe(false);
});
it('TR-055 migrates legacy scores before recording a non-clearing round', () => {
  const history = { scores: { 'seat-1': { 'peek-poker': 0 } } };
  expect(completedFirstRun(history, 'tabao-rush', { mode: 'players', players: [], clearsFirstRun: false })).toEqual(['peek-poker']);
});

it.each(['tutorial', 'play'] as const)('TR-055 early %s results with no seats retain first-run', phase => {
  const game = tabaoRush.meta.id;
  const history = { scores: {}, firstRunDone: [] as readonly string[] };
  const tutorial = takeCooks(tabaoRush.init(1, makePlayers(1, false), {}, { ...EMPTY_SETUP, firstInRoom: true }));
  const state = { ...tutorial, phase, tick: phase === 'tutorial' ? tutorial.endTick : tutorial.endTick - 1, players: [] };
  expect(tabaoRush.isOver(state)).toBe(false);
  const results = tabaoRush.results(state);
  expect(results.players).toEqual([]);
  expect(results.clearsFirstRun).toBe(false);
  const next = { ...history, firstRunDone: completedFirstRun(history, game, results) };
  expect(firstInRoom(next, game)).toBe(true);
  expect(takeCooks(tabaoRush.init(2, makePlayers(1, false), {}, { ...EMPTY_SETUP, firstInRoom: firstInRoom(next, game) })).phase).toBe('tutorial');
});
