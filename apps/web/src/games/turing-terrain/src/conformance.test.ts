import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { conformanceTimeout, formatReport, runConformance } from '@kaki/platform/kit';
import type { ScriptContext } from '@kaki/platform/kit';
import { createTuringTerrain } from './index';
import type { TerrainSettings, TerrainState } from './rules';
import type { StepInputs } from '@kaki/platform';

// Model output is a deterministic fixture. The production tick, membership and private views
// run unchanged. Separate replay tests cover sampling and recording the real adapter contract.
const game = createTuringTerrain();
function script({ players, layout }: ScriptContext) {
  return { actions: players.flatMap(player => {
    const input = layout(player.id).controls.find(c => c.kind === 'text-entry');
    return input ? [{ player: player.id, control: input.id, value: 'Mary Poppins' }] : [];
  }) };
}
it('TT-01 meets platform conformance for full minimum and maximum tables', () => {
  const module = { ...game, step(state: TerrainState, inputs: StepInputs, dt: number) {
    const req = state.pending;
    return game.step(state, req ? { ...inputs, gameData: { round: req.round, submitted: req.submitted, score: 95 } } : state.phase === 'clue' && !state.setterReady
      ? { ...inputs, gameData: { setterReady: state.round } } : inputs, dt);
  } };
  const sources = ['rules.ts', 'views.ts', 'meta.ts', 'view-types.ts'].map(path => ({
    path, text: readFileSync(new URL(path, import.meta.url), 'utf8'),
  }));
  const settings: TerrainSettings = { turns: 1, target: 95 };
  const report = runConformance(module, [2, 8].map(players => ({
    name: `${String(players)} players`, players, steps: 3300, settings, script,
  })), { sources, data: { 'semantic-model': true } });
  expect(report.ok, formatReport(report)).toBe(true);
}, conformanceTimeout(35_000));
