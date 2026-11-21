import { expect, it } from 'vitest';
import { checkResults, makePlayers } from '@kaki/platform/kit';
import { tabaoRush } from './game';
import { ensureOrders } from './orders';

it.each([2, 8])('TR-052 PLAT-025 co-op results retain complete shared team scores for %i assigned players', count => {
  const players = makePlayers(count, true);
  const state = tabaoRush.init(73, players, {}, { firstInRoom: false, teams: false, data: {}, saved: null });
  const ready = ensureOrders({ ...state, phase: 'play' });
  const playing = tabaoRush.results({ ...ready, kitchens: (ready.kitchens ?? []).map(k => ({ ...k, score: 120 })) });
  expect(checkResults(playing, players)).toEqual([]);
  expect(playing).toMatchObject({ mode: 'coop', score: 120, teams: [
    { team: 0, place: 1, score: 120 }, { team: 1, place: 1, score: 120 },
  ] });
  expect(checkResults(tabaoRush.results(state), players)).toEqual([]);
  const ended = { ...ready, tick: ready.endTick, players: [] };
  expect(checkResults(tabaoRush.results(ended), [])).toEqual([]);
  expect(tabaoRush.results(ended)).not.toHaveProperty('teams');
});

it('TR-052 co-op without team assignments keeps shared results without team rows', () => {
  const players = makePlayers(2, false);
  const state = tabaoRush.init(73, players, {}, { firstInRoom: true, teams: false, data: {}, saved: null });
  const result = tabaoRush.results({ ...state, phase: 'tutorial' });
  expect(checkResults(result, players)).toEqual([]);
  expect(result).not.toHaveProperty('teams');
});
