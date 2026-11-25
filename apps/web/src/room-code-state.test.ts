import { expect, it } from 'vitest';
import { selectRoomCode, subscribeRoomCode } from './room-code-state';
import { sessionDisplayStore } from './session-display';
import { showsJoinAddress } from '../../../games/tabao-rush/host/join-address';
const ConsoleScreen = Object.assign(() => null, { showsJoinAddress });

it('PLAT-034 play defaults to code only; Wok Kaki explicitly declares its cook picker', () => {
  const displays = sessionDisplayStore();
  displays.publish({gameId: 'peek-poker', Screen: () => null, view: {phase: 'pick'}});
  expect(selectRoomCode(displays.get()).showsJoinAddress).toBe(false);
  displays.publish({gameId: 'tabao-rush', Screen: ConsoleScreen, view: {phase: 'pick'}});
  expect(selectRoomCode(displays.get()).showsJoinAddress).toBe(true);
  displays.publish({gameId: 'tabao-rush', Screen: ConsoleScreen, view: {phase: 'tutorial'}});
  expect(selectRoomCode(displays.get()).showsJoinAddress).toBe(false);
});

it('PLAT-034 subscription publishes a changed declaration even with the same screen key', () => {
  const displays = sessionDisplayStore();
  displays.publish({gameId: 'fixture', Screen: () => null, view: {phase: 'pick'}});
  const seen: boolean[] = [];
  const stop = subscribeRoomCode(displays, state => { seen.push(state.showsJoinAddress); });
  displays.publish({gameId: 'fixture', Screen: Object.assign(() => null, {showsJoinAddress: () => true}), view: {phase: 'pick'}});
  expect(seen).toEqual([true]);
  stop();
});
