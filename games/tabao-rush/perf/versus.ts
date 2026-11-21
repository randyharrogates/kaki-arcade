/** PERF-040 standalone harness: node --import ./tools/perf/hooks.mjs games/tabao-rush/perf/versus.ts */
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRng, createInputFrame, nextFloat } from '@kaki/sim-core';
import { BUTTON, createTick, STEP_MS } from '@kaki/platform';
import type { PlayerInfo } from '@kaki/platform';
import { ARENAS } from '../src/levels/catalogue';
import { createRound } from '../src/rules/game';
import { prepareStations } from '../src/rules/stations';
import { ensureOrders } from '../src/rules/orders';
import type { TabaoState } from '../src/rules/state';
const people = Array.from({ length: 8 }, (_, i): PlayerInfo => ({ id: `p${String(i + 1)}`, seat: i + 1, name: `Cook ${String(i + 1)}`, colour: 'seat-1', team: i % 2 === 0 ? 0 : 1 }));
const context = { firstInRoom: true, teams: true, data: {}, saved: null };
const measurements = [];
for (const arena of ARENAS) {
  const game = createRound({ levelId: arena.id, versus: true });
  const samples: number[] = [];
  for (const measured of [false, true]) {
  let s: TabaoState = { ...game.init(808, people, {}, context), phase: 'play' };
  s = prepareStations(ensureOrders(s));
  const rng = createRng(808), frames = new Map(people.map(p => [p.id, createInputFrame(4)]));
  const tick = createTick({ frames, actions: [], disconnected: [] });
  while (!game.isOver(s)) {
    if (s.tick % 30 === 0) for (const f of frames.values()) { f.axes[0] = nextFloat(rng) * 2 - 1; f.axes[1] = nextFloat(rng) * 2 - 1; }
    for (const f of frames.values()) { f.pressed = s.tick % 47 === 0 ? 1 << BUTTON.FACE_BOTTOM : s.tick % 71 === 0 ? 1 << BUTTON.FACE_TOP : 0; f.held = f.pressed; }
    const start = performance.now();
    s = game.step(s, tick, STEP_MS);
    if (measured) samples.push(performance.now() - start);
  }
  }
  samples.sort((a, b) => a - b);
  const p95 = samples[Math.ceil(samples.length * 0.95) - 1] ?? Infinity;
  const p99 = samples[Math.ceil(samples.length * 0.99) - 1] ?? Infinity;
  measurements.push({ arena: arena.id, samples: samples.length, p95Ms: p95, p99Ms: p99 });
  assert.ok(p99 <= 3.34);
  assert.equal(samples.length, 12600); assert.ok(p95 <= 1.67);
}
if (process.env.T14A_EVIDENCE === '1') {
  const dir = 'uat/evidence/T-14a-versus-rules'; mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/perf.json`, JSON.stringify({ seed: 808, cooks: 8, warmupRounds: 1, harness: 'random-walk human inputs, no bots', measurements }, null, 2));
}
process.stdout.write(JSON.stringify(measurements, null, 2) + "\n");
