import { BUTTON, createTick, EMPTY_SETUP, STEP_MS } from '@kaki/platform';
import { LEVELS } from '../../../games/tabao-rush/src/levels/catalogue';
import type { tabaoRush } from '../../../games/tabao-rush/src';
import { makePlayers } from '@kaki/platform/kit';
import { peekPoker } from '../../../games/peek-poker/src';
import { afterEach, expect, it, vi } from 'vitest';
import { sessionRegistrations } from './game-registry';
import { ConsoleScreen, publicViewKey } from '../../../games/peek-poker/host';
it('PP-030 PP-031 registers the public-only console table', async () => {
  const registration = sessionRegistrations['peek-poker'];
  expect(await registration?.screen?.()).toBe(ConsoleScreen);
  expect(await registration?.viewKey?.()).toBe(publicViewKey);
});
it('PP-012 registers the shell record codec with a non-null empty record', async () => {
  const record = await sessionRegistrations['peek-poker']?.record?.();
  expect(record?.version).toBe(1);
  expect(record?.empty()).toEqual({ bests: { rising: 0, steady: 0 } });
  expect(record?.validate({ best: 12 })).toBe(true);
  expect(record?.validate({ best: -1 })).toBe(false);
  const state = peekPoker.init(42, makePlayers(1, false), { rounds: 3 }, { firstInRoom: false, data: {}, saved: { best: 10 }, teams: false });
  state.phase = 'over'; state.recordable = true; state.solo = true;
  state.players.forEach(player => { player.score = 12; });
  const view = peekPoker.publicView(state);
  expect(record?.savedView(view, state)).toEqual({ ...view, newBest: true });
  state.players.forEach(player => { player.score = 10; });
  const tie = peekPoker.publicView(state);
  expect(record?.savedView(tie, state)).toBe(tie);
});

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
it.each([true,false])('TR-051 level query selects a round only in DEV=%s', async dev => {
  vi.stubEnv('DEV',dev);
  vi.stubGlobal('location',{search:'?level=zi-char-full-house'});
  const {loadGame} = await import('./game-registry');
  const game = await loadGame('tabao-rush') as typeof tabaoRush;
  const state = game.init(808,makePlayers(1,false),{}, {firstInRoom:false,data:{},saved:null,teams:false});
  const view = game.publicView(state) as {roundLevelId?:string;level:{id:string}};
  expect(view.level.id).toBe(dev ? 'zi-char-full-house' : 'kopitiam-first-shift');
  expect(view.roundLevelId).toBe(dev ? 'zi-char-full-house' : undefined);
  expect(state.phase).toBe(dev ? 'pick' : 'level-select');
});

it('TR-054 real registry hands the selected level to its round, guards re-entry and remembers Play again', async () => {
  vi.stubEnv('DEV', false);
  const { loadGame } = await import('./game-registry');
  const game = await loadGame('tabao-rush') as typeof tabaoRush;
  const players = makePlayers(1, false), leader = players[0]?.id ?? '';
  let state = game.init(54, players, {}, EMPTY_SETUP);
  const tick = (x: number, button?: number) => createTick({ leader, frames: new Map([[leader, { axes: [x, 0, 0, 0], held: button === undefined ? 0 : 1 << button, pressed: button === undefined ? 0 : 1 << button, released: 0, seq: 1, age: 0 }]]) });
  state = game.step(state, tick(1), STEP_MS);
  if (!state.selection) throw new Error('Missing selection');
  const chosenId = LEVELS[state.selection.index]?.id;
  const selected = game.step(state, tick(0, BUTTON.FACE_RIGHT), STEP_MS);
  const hooks = sessionRegistrations['tabao-rush'];
  if (!hooks?.roundAfterSelection || !hooks.backToSetup) throw new Error('Missing registry hooks');
  const round = hooks.roundAfterSelection(game.publicView(selected)) as typeof tabaoRush;
  expect(round).toBeTruthy();
  const roundState = round.init(54, players, {}, EMPTY_SETUP);
  expect(roundState.level.id).toBe(chosenId);
  expect(hooks.roundAfterSelection(round.publicView(roundState))).toBeNull();
  const again = await loadGame('tabao-rush') as typeof tabaoRush;
  expect(again.init(55, players, {}, EMPTY_SETUP).selection?.index).toBe(LEVELS.findIndex(level => level.id === chosenId));
  const back = game.step(state, tick(0, BUTTON.FACE_BOTTOM), STEP_MS);
  expect(hooks.backToSetup(game.publicView(back))).toBe(true);
  expect(hooks.backToSetup(round.publicView(roundState))).toBe(false);
});
