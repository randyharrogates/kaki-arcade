/** TR-053/TR-022: collision-aware bot stick planning. This predicts a route
 * manoeuvre, including a bot's explicit choice to give way. It never publishes
 * or applies these positions; movement.ts alone applies the selected sticks. */
import { normaliseAxes, wasPressed } from '@kaki/sim-core';
import { BUTTON, STEPS_PER_SECOND } from '@kaki/platform';
import type { StepInputs } from '@kaki/platform';
import { clearOfWalls } from './level';
import {
  DASH_DISTANCE, DASH_COOLDOWN, MIN_SEPARATION, SOFT_PUSH, SOFT_SEPARATION, STICK_DEAD_ZONE, WALK_SPEED,
} from './state';
import type { Cook, Level, TabaoState, Traffic } from './state';
import { facingFor, targetTile } from './target';
import { trolleyCollision } from './trolley';
import { collisionLayout } from './movement';

// Numeric scratch is overwritten on every call. Emitted paths and contexts
// have fresh arrays so frozen authoritative history is never mutated.
const scratch = {
  axes: [0, 0] as [number, number],
  x: new Float64Array(8),
  y: new Float64Array(8),
  slide: new Float64Array(8),
  paths: [] as { x: number; y: number }[][],
  obstacles: [] as { x: number; y: number }[][],
};
const MIN_SQUARED = MIN_SEPARATION * MIN_SEPARATION;
const SIDESTEP = WALK_SPEED / STEPS_PER_SECOND;
/** TR-022: serialisable jam history, private to movement and omitted from the public cook view. */
const TRAFFIC_STALL_STEPS = STEPS_PER_SECOND;
const TRAFFIC_YIELD_STEPS = STEPS_PER_SECOND;

/** Closest point on this short axis segment: near-tangent contacts must not tunnel. */
function clearSweep(
  level: Level, i: number, count: number, x: number, y: number, dx: number, dy: number,
): 'wall' | 'cook' | null {
  if (!clearOfWalls(level, x + dx, y + dy)) return 'wall';
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return null;
  for (let j = 0; j < count; j += 1) {
    if (j === i) continue;
    const ox = (scratch.x[j] ?? 0) - x;
    const oy = (scratch.y[j] ?? 0) - y;
    const approach = ox * dx + oy * dy;
    // Separation never decreases along this segment. A rounded contact at
    // t=0 must allow walking away; otherwise every direction can stay blocked.
    if (approach <= 0) continue;
    const t = Math.min(1, approach / lengthSquared);
    const nearX = ox - dx * t;
    const nearY = oy - dy * t;
    if (nearX * nearX + nearY * nearY < MIN_SQUARED - 1e-12) return 'cook';
  }
  return null;
}

/** Move one axis up to contact. Short sweeps cannot jump across a cook or wall. */
function axisMove(level: Level, i: number, count: number, amount: number, axis: 'x' | 'y'): 'wall' | 'cook' | null {
  if (amount === 0) return null;
  const x = scratch.x[i] ?? 0;
  const y = scratch.y[i] ?? 0;
  const dx = axis === 'x' ? amount : 0;
  const dy = axis === 'y' ? amount : 0;
  let fraction = 1;
  const blockedBy = clearSweep(level, i, count, x, y, dx, dy);
  if (blockedBy !== null) {
    let low = 0;
    let high = 1;
    for (let attempt = 0; attempt < 16; attempt += 1) {
      const middle = (low + high) / 2;
      if (clearSweep(level, i, count, x, y, dx * middle, dy * middle) === null) low = middle;
      else high = middle;
    }
    fraction = low;
  }
  scratch.x[i] = x + dx * fraction;
  scratch.y[i] = y + dy * fraction;
  if (fraction > 0) scratch.paths[i]?.push({ x: scratch.x[i] ?? x, y: scratch.y[i] ?? y });
  return blockedBy;
}

function separate(level: Level, i: number, count: number, vx: number, vy: number): void {
  let pushX = 0;
  let pushY = 0;
  for (let j = 0; j < count; j += 1) {
    if (i === j) continue;
    const dx = (scratch.x[i] ?? 0) - (scratch.x[j] ?? 0);
    const dy = (scratch.y[i] ?? 0) - (scratch.y[j] ?? 0);
    const distance = Math.hypot(dx, dy);
    if (distance === 0 || distance >= SOFT_SEPARATION) continue;
    const strength = SOFT_PUSH * (1 - distance / SOFT_SEPARATION);
    pushX += dx / distance * strength;
    pushY += dy / distance * strength;
  }
  // Contact must not undo the player's forward progress into free space.
  const dot = pushX * vx + pushY * vy;
  const speedSquared = vx * vx + vy * vy;
  if (dot < 0 && speedSquared > 0) {
    pushX -= dot * vx / speedSquared;
    pushY -= dot * vy / speedSquared;
  }
  axisMove(level, i, count, Math.max(-SOFT_PUSH, Math.min(SOFT_PUSH, pushX)), 'x');
  axisMove(level, i, count, Math.max(-SOFT_PUSH, Math.min(SOFT_PUSH, pushY)), 'y');
}

function moveCook(level: Level, cooks: readonly Cook[], i: number, inputs: StepInputs, tick: number): Cook {
  const cook = cooks[i];
  if (cook === undefined) throw new Error('Missing cook');
  const frame = inputs.frames.get(cook.id);
  let [x, y] = normaliseAxes(frame?.axes[0] ?? 0, frame?.axes[1] ?? 0, scratch.axes);
  const magnitude = Math.hypot(x, y);
  if (magnitude <= STICK_DEAD_ZONE) {
    x = 0;
    y = 0;
  }
  const vx = x * WALK_SPEED;
  const vy = y * WALK_SPEED;
  const dash = frame && wasPressed(frame, BUTTON.FACE_LEFT) && tick >= (cook.dashReadyAt ?? 0);
  const priorMoving = (cook.traffic?.intentX ?? cook.vx / WALK_SPEED) !== 0 || (cook.traffic?.intentY ?? cook.vy / WALK_SPEED) !== 0;
  const priorAim = cook.traffic?.aim ?? cook.facing;
  const facing = x === 0 && y === 0 ? priorAim : facingFor(x, y, priorMoving ? priorAim : undefined);
  const startX = scratch.x[i] ?? 0;
  const startY = scratch.y[i] ?? 0;
  const previousTraffic = cook.traffic;
  // Wait for sustained blocked progress before giving way. Followers inherit the
  // same deadline and retreat faster, opening room behind the front cook.
  let crossTraffic = false, givingWayAhead = false;
  let queueBack = SOFT_PUSH, queueUntil = 0;
  let movingCrowd = 1, movingContact = 1;
  if (magnitude > STICK_DEAD_ZONE) for (const other of cooks) {
    if (other.id === cook.id) continue;
    const dx = other.x - cook.x, dy = other.y - cook.y;
    const otherFrame = inputs.frames.get(other.id);
    const direction = x * (otherFrame?.axes[0] ?? 0) + y * (otherFrame?.axes[1] ?? 0);
    const otherSpeed = (otherFrame?.axes[0] ?? 0) ** 2 + (otherFrame?.axes[1] ?? 0) ** 2;
    if (dx * dx + dy * dy < 4 && otherSpeed > STICK_DEAD_ZONE * STICK_DEAD_ZONE) movingCrowd++;
    if (dx * dx + dy * dy >= SOFT_SEPARATION * SOFT_SEPARATION) continue;
    if (otherSpeed > STICK_DEAD_ZONE * STICK_DEAD_ZONE) movingContact++;
    const aligned = direction > 0 && direction * direction >= magnitude * magnitude * otherSpeed * 0.5;
    if (otherSpeed > STICK_DEAD_ZONE * STICK_DEAD_ZONE && !aligned) crossTraffic = true;
    const otherTraffic = other.traffic;
    if (aligned && dx * x + dy * y > 0 && otherTraffic && otherTraffic.until > tick) {
      givingWayAhead = true;
      queueBack = Math.max(queueBack, Math.min(SIDESTEP, otherTraffic.back + SOFT_PUSH));
      queueUntil = Math.max(queueUntil, otherTraffic.until);
    }
  }
  const recovering = previousTraffic !== undefined && tick < previousTraffic.until &&
    (crossTraffic || givingWayAhead) && cook.targetTile === null && magnitude > STICK_DEAD_ZONE && x * previousTraffic.x + y * previousTraffic.y > 0 &&
    !dash;
  const recoveryBack = Math.max(previousTraffic?.back ?? SOFT_PUSH, queueBack);
  const blockedX = axisMove(level, i, cooks.length, recovering ? -previousTraffic.x * recoveryBack : vx / STEPS_PER_SECOND, 'x');
  const blockedY = axisMove(level, i, cooks.length, recovering ? -previousTraffic.y * recoveryBack : vy / STEPS_PER_SECOND, 'y');
  const forward = ((scratch.x[i] ?? 0) - startX) * x + ((scratch.y[i] ?? 0) - startY) * y;
  const dominantBlock = Math.abs(x) >= Math.abs(y) ? blockedX : blockedY;
  const slideStartX = scratch.x[i] ?? 0, slideStartY = scratch.y[i] ?? 0;
  if (recovering || (dominantBlock === 'cook' && magnitude > STICK_DEAD_ZONE &&
      forward < (x * x + y * y) * SIDESTEP * 0.25)) {
    // Right-hand passing: opposite sticks yield opposite lateral directions.
    // Cook contact on the dominant axis permits passing while leaning on a wall;
    // each lateral sweep still stops at walls. Solo cooks are never steered.
    const sideX = recovering ? previousTraffic.x : x, sideY = recovering ? previousTraffic.y : y;
    const side = recovering ? Math.max(0, SIDESTEP - Math.hypot((scratch.x[i] ?? 0) - startX, (scratch.y[i] ?? 0) - startY)) : SIDESTEP;
    const beforeSideX = scratch.x[i] ?? 0, beforeSideY = scratch.y[i] ?? 0;
    axisMove(level, i, cooks.length, -sideY * side, 'x');
    axisMove(level, i, cooks.length, sideX * side, 'y');
    if (recovering && givingWayAhead && Math.hypot((scratch.x[i] ?? 0) - beforeSideX, (scratch.y[i] ?? 0) - beforeSideY) < side * 0.25) {
      axisMove(level, i, cooks.length, sideY * side, 'x');
      axisMove(level, i, cooks.length, -sideX * side, 'y');
    }
  }
  scratch.slide[i] = Math.hypot((scratch.x[i] ?? 0) - slideStartX, (scratch.y[i] ?? 0) - slideStartY);
  if (dash) {
    // Small swept segments reuse walk collision checks, including other cooks.
    const angle = facing * Math.PI / 4;
    const length = Math.hypot(x, y);
    const dx = (length ? x / length : Math.cos(angle)) * DASH_DISTANCE / 20;
    const dy = (length ? y / length : Math.sin(angle)) * DASH_DISTANCE / 20;
    for (let segment = 0; segment < 20; segment++) {
      axisMove(level, i, cooks.length, dx, 'x');
      axisMove(level, i, cooks.length, dy, 'y');
    }
  }
  separate(level, i, cooks.length, vx, vy);
  const nextX = scratch.x[i] ?? 0;
  const nextY = scratch.y[i] ?? 0;
  const target = targetTile(level, nextX, nextY, facing);
  // Three cooks can still form a triangular jam inside a one-tile throat.
  // Elsewhere retain the existing passing rule until a larger queue is blocked.
  const narrow = magnitude > STICK_DEAD_ZONE &&
    !clearOfWalls(level, cook.x - y / magnitude * 0.8, cook.y + x / magnitude * 0.8) &&
    !clearOfWalls(level, cook.x + y / magnitude * 0.8, cook.y - x / magnitude * 0.8);
  let traffic: Traffic | undefined;
  if (recovering) traffic = recoveryBack === previousTraffic.back ? previousTraffic : { ...previousTraffic, back: recoveryBack };
  else if (!dash && (movingCrowd >= 4 || movingContact >= 3 && narrow) && (crossTraffic || givingWayAhead) && magnitude > STICK_DEAD_ZONE && target === null && (blockedX === 'cook' || blockedY === 'cook') &&
      (nextX - startX) * x + (nextY - startY) * y < magnitude * magnitude * SIDESTEP * 0.1) {
    const blocked = (previousTraffic?.blocked ?? 0) + 1;
    traffic = blocked >= TRAFFIC_STALL_STEPS || givingWayAhead
      ? { blocked: 0, until: givingWayAhead ? queueUntil : tick + 1 + TRAFFIC_YIELD_STEPS, x: x / magnitude, y: y / magnitude, back: queueBack }
      : { blocked, until: 0, x: 0, y: 0, back: 0 };
  }
  if (!dash && nextX === cook.x && nextY === cook.y && vx === cook.vx && vy === cook.vy &&
      facing === cook.facing && target === cook.targetTile && traffic === previousTraffic) return cook;
  const next: Cook & { traffic?: Traffic } = { ...cook, ...(dash ? { dashReadyAt: tick + DASH_COOLDOWN } : {}), x: nextX, y: nextY, vx, vy, facing, targetTile: target };
  if (traffic) next.traffic = traffic;
  else delete next.traffic;
  return next;
}

export function previewBotTraffic(
  level: Level, cooks: readonly Cook[], inputs: StepInputs, tick: number,
): readonly Cook[] {
  if (cooks.length > scratch.x.length) throw new Error('Movement supports at most 8 cooks');
  for (let i = 0; i < cooks.length; i += 1) {
    scratch.slide[i] = 0;
    scratch.paths[i] = [];
    scratch.x[i] = cooks[i]?.x ?? 0;
    scratch.y[i] = cooks[i]?.y ?? 0;
  }
  let changed: Cook[] | null = null;
  // Rotate priority each step; array/frame insertion order never decides traffic priority.
  for (let offset = 0; offset < cooks.length; offset += 1) {
    const i = (tick + offset) % cooks.length;
    scratch.obstacles[i] = cooks.map((_, j) => ({ x: scratch.x[j] ?? 0, y: scratch.y[j] ?? 0 }));
    const next = moveCook(level, cooks, i, inputs, tick);
    if (next !== cooks[i]) {
      changed ??= cooks.slice();
      changed[i] = next;
    }
  }
  return changed ?? cooks;
}

/** Keep collision steering in the AI input producer. Authoritative movement
 * consumes these sticks and reports its real displacement, for bots and humans. */
export function steerBots(state: TabaoState, inputs: StepInputs): { state: TabaoState; inputs: StepInputs } {
  if (!state.players.some(p => p.bot)) return { state, inputs };
  const level = trolleyCollision(state), collision = collisionLayout(level);
  const planned = previewBotTraffic(level, state.cooks, inputs, state.tick);
  const frames = new Map(inputs.frames);
  const cooks = state.cooks.map((cook, i) => {
    if (!state.players.find(p => p.id === cook.id)?.bot) return cook;
    const next = planned[i], frame = inputs.frames.get(cook.id);
    if (!next || !frame) return cook;
    const [x, y] = normaliseAxes(frame.axes[0] ?? 0, frame.axes[1] ?? 0);
    const path = scratch.paths[i] ?? [];
    const end = path.at(-1) ?? cook, dx = end.x - cook.x, dy = end.y - cook.y, length = Math.hypot(dx, dy);
    if (length > 0 && Math.hypot(x, y) > STICK_DEAD_ZONE) {
      const magnitude = Math.max(STICK_DEAD_ZONE + 0.01, Math.min(1, length / SIDESTEP));
      frames.set(cook.id, { ...frame, axes: [dx / length * magnitude, dy / length * magnitude, frame.axes[2] ?? 0, frame.axes[3] ?? 0] });
    }
    const selected = frames.get(cook.id) ?? frame;
    let [stickX, stickY] = normaliseAxes(selected.axes[0] ?? 0, selected.axes[1] ?? 0);
    if (Math.hypot(stickX, stickY) <= STICK_DEAD_ZONE) { stickX = 0; stickY = 0; }
    const dash = wasPressed(selected, BUTTON.FACE_LEFT) && state.tick >= (cook.dashReadyAt ?? 0);
    return { ...cook, traffic: { ...(next.traffic ?? { blocked: 0, until: 0, back: 0, x, y }), aim: next.facing, intentX: Math.hypot(x, y) > STICK_DEAD_ZONE ? x : 0, intentY: Math.hypot(x, y) > STICK_DEAD_ZONE ? y : 0, path, slide: scratch.slide[i] ?? 0, obstacles: scratch.obstacles[i] ?? [], preparedAt: state.tick, collision, stick: [stickX, stickY] as const, dash } };
  });
  return { state: { ...state, cooks }, inputs: { ...inputs, frames } };
}
