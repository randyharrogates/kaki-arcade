import { expect, it } from 'vitest';
import { decodeState, encodeState, hashState } from '../../packages/sim-core/src/index.js';
import { makeMatchPlayers } from '../../packages/platform/src/harness/match.js';
import { createTick } from '../../packages/platform/src/game/drive.js';
import { peekPoker } from '../../games/peek-poker/src/index.js';
import { replayLive } from './replay.js';

it('PLAT-032 replays JSON-persisted live inputs and rejects a changed host hash or input', () => {
  const players = makeMatchPlayers(8), seed = 808, settings = { rounds: 5 as const }, context = { firstInRoom: false, teams: false, data: {}, saved: null };
  let state = peekPoker.init(seed, players, settings, context);
  const inputs = [];
  for (let i = 0; i < 5000; i++) {
    const player = players[0]?.id ?? 'seat-1';
    const input = createTick({ leader: player, frames: new Map([[player, {held:16,pressed:0,released:0,axes:[0,0],seq:1,age:0}]]), actions: state.phase === 'pick' ? [{player,control:'grid',value:0,revision:1}] : [] });
    expect(decodeState(JSON.parse(JSON.stringify(encodeState(input))))).toEqual(input);
    state = peekPoker.step(state, input, 1000 / 60);
    inputs.push({ input: encodeState(input), dt: 1000 / 60 });
    if (input.actions.length) break;
  }
  expect(inputs.some(entry => (decodeState(entry.input) as ReturnType<typeof createTick>).actions.length > 0)).toBe(true);
  const recording = { game: peekPoker.meta.id, seed, players, settings: encodeState(settings), context: encodeState(context), inputs, finalHash: hashState(state) };
  expect(replayLive(peekPoker, JSON.parse(JSON.stringify(recording)) as typeof recording)).toBe(recording.finalHash);
  expect(replayLive(peekPoker, { ...recording, finalHash: 'wrong' })).toBe(recording.finalHash);
  const changed = inputs.map(entry => { const input = decodeState(entry.input) as ReturnType<typeof createTick>; return {...entry,input:encodeState({...input,actions:input.actions.map(action => ({...action,value:1}))})}; });
  expect(replayLive(peekPoker, {...recording,inputs:changed})).not.toBe(recording.finalHash);
  expect(() => replayLive(peekPoker, { ...recording, inputs: [] })).toThrow('Incomplete');
});
