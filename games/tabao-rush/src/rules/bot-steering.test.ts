import { expect, it } from 'vitest';
import { cloneState, deepFreeze, hashState } from '@kaki/sim-core';
import { createTick, EMPTY_SETUP, STEPS_PER_SECOND } from '@kaki/platform';
import { steerBots } from './bot-steering';
import { moveCooks, collisionLayout } from './movement';
import { tabaoRush } from './playing.fixture';
import { WALK_SPEED, type Level, type TabaoState } from './state';

function fixture(): TabaoState {
  const players = Array.from({ length: 3 }, (_, i) => ({ id: `p${String(i + 1)}`, seat: i + 1, name: `P${String(i + 1)}`, colour: 'seat-1' as const }));
  const state = tabaoRush.init(498, players, {}, EMPTY_SETUP);
  const level: Level = { id: 'bot-steering', width: 14, height: 6, spawns: [],
    tiles: Array.from({ length: 84 }, (_, at) => ({ kind: at < 14 || at >= 70 || at % 14 === 0 || at % 14 === 13 ? 'wall' : 'floor' })),
  };
  return { ...state, level, tick: 0, phase: 'play', stations: {}, players: state.players.map((p, i) => ({ ...p, bot: i > 0 })),
    cooks: state.cooks.map((c, i) => i === 0 ? { ...c, x: 1.5, y: 1.5 } : { ...c, x: i === 1 ? 5.5 : 5.9, y: 2.5, targetTile: null,
      traffic: { blocked: 0, until: 60, back: 0.008, x: i === 1 ? 1 : -1, y: 0, intentX: i === 1 ? 1 : -1, intentY: 0, aim: i === 1 ? 0 : 4 } }),
  };
}
function held() {
  return createTick({ frames: new Map(['p2', 'p3'].map((id, i) => [id, { axes: [i === 0 ? 1 : -1, 0, 0, 0], held: 0, pressed: 0, released: 0, age: 0, seq: 0 }])) });
}
it('TR-022/TR-053 chooses explicit bot escape sticks, preserves frozen state and reports real movement', () => {
  let state = fixture();
  for (let tick = 0; tick < 120; tick++) {
    const frozen = deepFreeze(state), before = hashState(frozen), input = held();
    const steered = steerBots(frozen, input), cloned = steerBots(cloneState(frozen), input);
    expect(hashState(steered.state)).toBe(hashState(cloned.state));
    expect(steered.inputs).toEqual(cloned.inputs);
    expect(hashState(frozen)).toBe(before);
    expect(steered.state.cooks.map(c => [c.x, c.y])).toEqual(frozen.cooks.map(c => [c.x, c.y]));
    if (tick === 0) { expect(steered.inputs.frames.get('p2')?.axes[0]).toBeLessThan(0); expect(input.frames.get('p2')?.axes[0]).toBe(1); }
    const moved = moveCooks(state.level, steered.state.cooks, steered.inputs, tick, state.players);
    for (const [i, c] of moved.entries()) {
      const previous = state.cooks[i]; if (!previous) throw Error('Cook');
      expect(c).not.toHaveProperty('traffic.path');
      expect(c).not.toHaveProperty('traffic.obstacles');
      const axes = steered.inputs.frames.get(c.id)?.axes;
      const dx = c.x - previous.x, dy = c.y - previous.y;
      if (axes) expect(dx * (axes[0] ?? 0) + dy * (axes[1] ?? 0)).toBeGreaterThanOrEqual(-1e-12);
      expect(c.vx).toBeCloseTo(dx * STEPS_PER_SECOND, 12);
      expect(c.vy).toBeCloseTo(dy * STEPS_PER_SECOND, 12);
      // The unchanged soft-separation impulse is additional passive movement.
      // D-498 caps the sideways steering itself at walk speed.
      expect(c.traffic?.slide ?? 0).toBeLessThanOrEqual(WALK_SPEED / STEPS_PER_SECOND + 1e-12);
      for (const other of moved) if (other.id !== c.id) expect(Math.hypot(c.x - other.x, c.y - other.y)).toBeGreaterThanOrEqual(0.355);
    }
    state = { ...steered.state, tick: tick + 1, cooks: moved };
  }
  const published = tabaoRush.publicView(state);
  for (const [i] of state.cooks.entries()) expect(published).not.toHaveProperty(`cooks.${String(i)}.traffic`);
});
it('TR-020 invalidates prepared movement when the selected stick changes', () => {
  const state = fixture(), steered = steerBots(state, held());
  const frames = new Map(steered.inputs.frames), frame = frames.get('p2'); if (!frame) throw Error('Bot frame');
  frames.set('p2', { ...frame, axes: [-1, 0, 0, 0] });
  const moved = moveCooks(state.level, steered.state.cooks, { ...steered.inputs, frames }, 0, state.players);
  expect(moved[1]?.y).toBe(state.cooks[1]?.y);
  expect(moved[1]?.vx).toBe(-WALK_SPEED);
  const changed = { ...state.level, tiles: state.level.tiles.map((t, at) => at === 20 ? { kind: 'counter' as const } : t) };
  expect(collisionLayout(changed)).not.toBe(collisionLayout(state.level));
  expect(collisionLayout(cloneState(state).level)).toBe(collisionLayout(state.level));
});
