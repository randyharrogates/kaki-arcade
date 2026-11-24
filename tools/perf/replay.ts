import { decodeState, hashState } from '../../packages/sim-core/src/index.js';
import type { GameModule, InitContext, PlayerInfo, StepInputs } from '../../packages/platform/src/game/types.js';

/** PLAT-032: portable live recording, including all init data and exact post-validation inputs. */
export interface LiveRecording {
  game: string;
  seed: number;
  players: PlayerInfo[];
  settings: unknown;
  context: unknown;
  inputs: { input: unknown; dt: number }[];
  finalHash: string;
}
export function replayLive<State, Settings extends object, View>(game: GameModule<State, Settings, View>, recording: LiveRecording): string {
  if (game.meta.id !== recording.game || !recording.inputs.length || !recording.finalHash) throw Error('Incomplete or wrong-game live recording');
  let state = game.init(recording.seed, recording.players, decodeState(recording.settings) as Settings, decodeState(recording.context) as InitContext);
  for (const { input, dt } of recording.inputs) {
    if (!Number.isFinite(dt) || dt <= 0) throw Error('Invalid recorded timestep');
    state = game.step(state, decodeState(input) as StepInputs, dt);
  }
  const hash = hashState(state);
  return hash;
}
