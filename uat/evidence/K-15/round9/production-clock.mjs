// Production-emitted clock; deterministic schedules, no browser or claim of frame performance.
import { createStepClock, advanceClock, DEFAULT_STEP_MS } from '../../../../packages/sim-core/dist/timestep.js';
const schedules = [
  ['quiet 60 Hz', [DEFAULT_STEP_MS]],
  ['250 ms stall per second', [250, ...Array(45).fill(DEFAULT_STEP_MS)]],
  ['500 ms stall per second', [500, ...Array(30).fill(DEFAULT_STEP_MS)]],
];
for (const [cause, pattern] of schedules) for (const retainBacklog of [false, true]) {
  const clock = createStepClock({ retainBacklog });
  let realMs = 0, steps = 0, frame = 0, maxSteps = 0;
  while (realMs < 210000 - 1e-6) {
    const dt = Math.min(pattern[frame++ % pattern.length], 210000 - realMs);
    realMs += dt;
    const ran = advanceClock(clock, dt);
    steps += ran; maxSteps = Math.max(maxSteps, ran);
  }
  console.log(JSON.stringify({ cause, policy: retainBacklog ? 'retain (fixed)' : 'discard (old)', realSeconds: realMs / 1000, gameSeconds: steps / 60, rate: steps * DEFAULT_STEP_MS / realMs, droppedMs: clock.totalDroppedMs, debtMs: clock.accumulatorMs, maxSteps }));
}
