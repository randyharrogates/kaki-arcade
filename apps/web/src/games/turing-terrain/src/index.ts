import type { GameModule, JsonValue, SettingsSchema } from '@kaki/platform';
import { meta } from './meta';
import { advanceTerrain, initTerrain, joinTerrain, leaveTerrain, saveWordHistory, turn } from './rules';
import type { ScoreEvent, ScoreRequest, TerrainSettings, TerrainState } from './rules';
import type { TerrainView } from './view-types';
import { controllerLayout, privateView, publicView, results, scrambleSecrets, secrets } from './views';

export { meta };
export type { TerrainView } from './view-types';

const settings: SettingsSchema<TerrainSettings> = {
  fields: [
    { id: 'target', kind: 'choice', label: 'Similarity target', options: Array.from({ length: 20 }, (_, i) => (i + 1) * 5).map(value => ({ value, label: String(value) })), default: 90 },
    { id: 'turns', kind: 'number', label: 'Setter turns each', min: 1, max: 10, step: 1, default: 5 },
  ],
};

export type ScoreClue = (secret: string, clue: string) => Promise<number>;
function validScore(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 100;
}

async function localScore(secret: string, clue: string): Promise<number> {
  const response = await fetch('/api/turing-terrain/score', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ secret, clue }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error('Scoring unavailable');
  const value: unknown = await response.json();
  if (typeof value !== 'object' || value === null || !('score' in value) || !validScore(value.score)) {
    throw new Error('Invalid similarity score');
  }
  return value.score;
}

function readReceipt(data: JsonValue | undefined): ScoreEvent | undefined {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined;
  const { round, submitted, score } = data;
  if (typeof round !== 'number' || typeof submitted !== 'number' || (score !== null && !validScore(score))) return undefined;
  return { round, submitted, score };
}

/** One live service request per instance. The lazy registry allocates a fresh adapter for a match. */
export function createTuringTerrain(score: ScoreClue = localScore): GameModule<TerrainState, TerrainSettings, TerrainView> {
  let active: ScoreRequest | null = null;
  let ready: number | null | undefined;
  return {
    meta, settings, preload: selection => selection ? [{ kind: 'data', key: 'semantic-model' }] : [],
    save: saveWordHistory,
    init(seed, players, selected, context) {
      active = null;
      ready = undefined;
      return initTerrain(seed, players, selected, context.saved);
    },
    sampleHostData(state, outputsDelivered) {
      if (state.phase === 'clue' && !state.setterReady) {
        return outputsDelivered(turn(state).setter) ? { setterReady: state.round } : undefined;
      }
      const request = state.pending;
      if (request === null || active !== request) {
        active = request;
        ready = undefined;
        if (request) {
          void Promise.resolve().then(() => score(request.word, request.clue)).then(value => {
            if (active === request) ready = validScore(value) ? value : null;
          }, () => { if (active === request) ready = null; });
        }
      }
      if (!request || ready === undefined) return undefined;
      const value = ready;
      ready = undefined;
      return { round: request.round, submitted: request.submitted, score: value };
    },
    step: (state, inputs) => advanceTerrain(state, inputs, readReceipt(inputs.gameData)),
    join: joinTerrain, leave: leaveTerrain, controllerLayout, privateView, publicView, results,
    secrets, scrambleSecrets, assets: () => [], isOver: state => state.phase === 'over',
    pauseOnDisconnect: state => state.phase === 'clue' || state.phase === 'guess',
  };
}

export const turingTerrain = createTuringTerrain();
