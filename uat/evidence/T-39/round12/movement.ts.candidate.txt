import { normaliseAxes, wasPressed } from '@kaki/sim-core';
import { BUTTON, STEPS_PER_SECOND } from '@kaki/platform';
import type { StepInputs } from '@kaki/platform';
import { clearOfWalls, sweepPositions } from './movement-sweep';
import {
  DASH_DISTANCE, DASH_COOLDOWN, MIN_SEPARATION, SOFT_PUSH, SOFT_SEPARATION, STICK_DEAD_ZONE, WALK_SPEED,
} from './state';
import type { Cook, Level, Participant, Traffic } from './state';
import { facingFor, targetTile } from './target';

// Fully overwritten on every call, never retained in state. No per-step scratch allocation.
const scratch = {
  axes: [0, 0] as [number, number],
  x: new Float64Array(8),
  y: new Float64Array(8),
};
const MIN_SQUARED = MIN_SEPARATION * MIN_SEPARATION;
const SIDESTEP = WALK_SPEED / STEPS_PER_SECOND;
const LANE_LOOK_AHEAD = [0.5, 1, 2, 4] as const;
const TRAFFIC_STALL_STEPS = STEPS_PER_SECOND;

function clearSweep(level: Level, i: number, count: number, x: number, y: number, dx: number, dy: number): 'wall' | 'cook' | null {
  return sweepPositions(level, scratch.x, scratch.y, i, count, x, y, dx, dy);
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
  return blockedBy;
}

/** Same lane checks without allocating a closure on every swept vector. */
function safeLane(level: Level, x: number, y: number, laneX: number, laneY: number, dx: number, dy: number, stickX: number, stickY: number): boolean {
  if (stickX === 0 && stickY === 0) return true;
  for (const ahead of LANE_LOOK_AHEAD) {
    if (clearOfWalls(level, x + laneX * ahead, y + laneY * ahead) &&
        !clearOfWalls(level, x + laneX * ahead + dx, y + laneY * ahead + dy)) return false;
  }
  return true;
}

/** Sweep a vector as one segment so a clipped side-step remains perpendicular. */
function vectorMove(level: Level, i: number, count: number, dx: number, dy: number, stickX = 0, stickY = 0): void {
  const x = scratch.x[i] ?? 0, y = scratch.y[i] ?? 0;
  const laneX = Math.abs(stickX) >= Math.abs(stickY) ? Math.sign(stickX) : 0;
  const laneY = Math.abs(stickY) > Math.abs(stickX) ? Math.sign(stickY) : 0;
  let low = 0, high = 1;
  if (clearSweep(level, i, count, x, y, dx, dy) === null && safeLane(level, x, y, laneX, laneY, dx, dy, stickX, stickY)) low = 1;
  else for (let n = 0; n < 16; n++) {
    const middle = (low + high) / 2;
    if (clearSweep(level, i, count, x, y, dx * middle, dy * middle) === null && safeLane(level, x, y, laneX, laneY, dx * middle, dy * middle, stickX, stickY)) low = middle;
    else high = middle;
  }
  scratch.x[i] = x + dx * low;
  scratch.y[i] = y + dy * low;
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
  const priorIntent = cook.traffic;
  const heldBefore = priorIntent ? (priorIntent.intentX ?? priorIntent.x) !== 0 || (priorIntent.intentY ?? priorIntent.y) !== 0 : cook.vx !== 0 || cook.vy !== 0;
  const aim = priorIntent?.aim ?? cook.facing;
  const facing = x === 0 && y === 0 ? aim : facingFor(x, y, heldBefore ? aim : undefined);
  const startX = scratch.x[i] ?? 0;
  const startY = scratch.y[i] ?? 0;
  const previousTraffic = cook.traffic;
  let nearCross = false, crossApproaching = false, pressured = false, approaching = false;
  if (magnitude > STICK_DEAD_ZONE) for (const other of cooks) {
    if (other.id === cook.id) continue;
    const dx = other.x - cook.x, dy = other.y - cook.y;
    // A published zero at startup is not blockage. Only a measured short step
    // overrides the current selected stick with the real displacement.
    const axes = inputs.frames.get(other.id)?.axes;
    const otherMagnitude = Math.hypot(axes?.[0] ?? 0, axes?.[1] ?? 0);
    const selectedScale = otherMagnitude > 1 ? 1 / otherMagnitude : 1;
    const ox = other.traffic?.lastStepBlocked ? other.vx / WALK_SPEED
      : otherMagnitude > STICK_DEAD_ZONE ? (axes?.[0] ?? 0) * selectedScale : 0;
    const oy = other.traffic?.lastStepBlocked ? other.vy / WALK_SPEED
      : otherMagnitude > STICK_DEAD_ZONE ? (axes?.[1] ?? 0) * selectedScale : 0;
    // Only an oncoming cook (or a stationary obstacle) can reserve a lane.
    // Relative velocity predicts contact within 1.5 tiles of our held path.
    const oncoming = ox * x + oy * y < 0 || ox === 0 && oy === 0;
    const rx = x - ox, ry = y - oy, relativeSquared = rx * rx + ry * ry;
    const time = relativeSquared > 0 ? (dx * rx + dy * ry) / relativeSquared : -1;
    const gapX = dx - rx * time, gapY = dy - ry * time;
    const collisionCourse = oncoming && dx * x + dy * y > 0 && time >= 0 &&
      time * magnitude <= 1.5 && gapX * gapX + gapY * gapY < MIN_SQUARED;
    const distanceSquared = dx * dx + dy * dy;
    if (distanceSquared < (MIN_SEPARATION + 0.16) ** 2) pressured = true;
    const cross = otherMagnitude > STICK_DEAD_ZONE &&
      x * (axes?.[0] ?? 0) + y * (axes?.[1] ?? 0) < magnitude * otherMagnitude * Math.SQRT1_2 && dx * x + dy * y > 0;
    if (cross && distanceSquared < 16 && Math.abs(dx * y - dy * x) < magnitude * (MIN_SEPARATION + 0.04)) crossApproaching = true;
    if (otherMagnitude > STICK_DEAD_ZONE && dx * x + dy * y > 0 && Math.abs(dx * y - dy * x) < magnitude * MIN_SEPARATION && distanceSquared <= (MIN_SEPARATION + 0.16) ** 2 &&
        (rx * x + ry * y > 0 || oncoming)) nearCross = true;
    approaching ||= collisionCourse;
  }
  const stepX = vx / STEPS_PER_SECOND, stepY = vy / STEPS_PER_SECOND;
  const sideX = magnitude > STICK_DEAD_ZONE ? -y / magnitude * SIDESTEP * 0.14 : 0;
  const sideY = magnitude > STICK_DEAD_ZONE ? x / magnitude * SIDESTEP * 0.14 : 0;
  const combinedLength = Math.hypot(stepX + sideX, stepY + sideY);
  const combinedScale = Math.min(1, SIDESTEP / combinedLength);
  const combinedX = (stepX + sideX) * combinedScale, combinedY = (stepY + sideY) * combinedScale;
  const wallBlocked = clearSweep(level, i, cooks.length, startX, startY, Math.abs(x) >= Math.abs(y) ? stepX : 0, Math.abs(y) > Math.abs(x) ? stepY : 0) === 'wall';
  if (wallBlocked) nearCross = false;
  const yielding = !wallBlocked && pressured && crossApproaching && approaching;
  if (yielding) vectorMove(level, i, cooks.length, -y / magnitude * SIDESTEP, x / magnitude * SIDESTEP, x / magnitude, y / magnitude);
  const yielded = Math.hypot((scratch.x[i] ?? 0) - startX, (scratch.y[i] ?? 0) - startY) > SIDESTEP * 0.25;
  if (yielding && !yielded) { scratch.x[i] = startX; scratch.y[i] = startY; }
  const laneX = Math.abs(x) >= Math.abs(y) ? Math.sign(x) : 0;
  const laneY = Math.abs(y) > Math.abs(x) ? Math.sign(y) : 0;
  const laneSafe = approaching && safeLane(level, startX, startY, laneX, laneY, sideX, sideY, x, y);
  const combined = laneSafe && !yielding && approaching && !nearCross && clearSweep(level, i, cooks.length, startX, startY, combinedX, combinedY) === null;
  if (combined) vectorMove(level, i, cooks.length, combinedX, combinedY);
  const heldAtLane = nearCross;
  const blockedX = yielded ? 'cook' : heldAtLane ? 'cook' : combined ? null : axisMove(level, i, cooks.length, stepX, 'x');
  const blockedY = yielded ? 'cook' : heldAtLane ? 'cook' : combined ? null : axisMove(level, i, cooks.length, stepY, 'y');
  const forward = ((scratch.x[i] ?? 0) - startX) * x + ((scratch.y[i] ?? 0) - startY) * y;
  const dominantBlock = Math.abs(x) >= Math.abs(y) ? blockedX : blockedY;
  const manualBlocked = dominantBlock === 'cook';
  if (dominantBlock === 'cook' && magnitude > STICK_DEAD_ZONE && forward < magnitude * magnitude * SIDESTEP * 0.25) {
    const side = Math.max(0, SIDESTEP - Math.hypot((scratch.x[i] ?? 0) - startX, (scratch.y[i] ?? 0) - startY));
    const beforeX = scratch.x[i] ?? 0, beforeY = scratch.y[i] ?? 0;
    vectorMove(level, i, cooks.length, -y / magnitude * side, x / magnitude * side, crossApproaching ? x / magnitude : 0, crossApproaching ? y / magnitude : 0);
    if (previousTraffic && previousTraffic.blocked >= TRAFFIC_STALL_STEPS &&
        Math.hypot((scratch.x[i] ?? 0) - beforeX, (scratch.y[i] ?? 0) - beforeY) < side * 0.25) {
      scratch.x[i] = beforeX; scratch.y[i] = beforeY;
      vectorMove(level, i, cooks.length, y / magnitude * side, -x / magnitude * side);
    }
  }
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
  if (magnitude <= STICK_DEAD_ZONE) separate(level, i, cooks.length, vx, vy);

  if (magnitude > STICK_DEAD_ZONE) {
    const dx = (scratch.x[i] ?? 0) - startX, dy = (scratch.y[i] ?? 0) - startY;
    if (dx * x + dy * y < -1e-12) {
      scratch.x[i] = startX; scratch.y[i] = startY;
    }
  }
  const nextX = scratch.x[i] ?? 0, nextY = scratch.y[i] ?? 0;
  const actualVx = nextX === startX + vx / STEPS_PER_SECOND ? vx : (nextX - startX) * STEPS_PER_SECOND;
  const actualVy = nextY === startY + vy / STEPS_PER_SECOND ? vy : (nextY - startY) * STEPS_PER_SECOND;
  const actualFacing = actualVx === 0 && actualVy === 0 ? facing : facingFor(actualVx, actualVy, cook.vx !== 0 || cook.vy !== 0 ? cook.facing : undefined);
  const target = targetTile(level, nextX, nextY, facing);
  const traffic: Traffic | undefined = magnitude > STICK_DEAD_ZONE
    ? { blocked: manualBlocked ? (previousTraffic?.blocked ?? 0) + 1 : 0,
      lastStepBlocked: Math.hypot(actualVx, actualVy) < Math.hypot(vx, vy) - 1e-9,
      x, y, intentX: x, intentY: y, aim: facing }
    : previousTraffic?.aim !== undefined || nextX !== startX || nextY !== startY
      ? previousTraffic?.intentX === 0 && previousTraffic.intentY === 0 && previousTraffic.aim === facing
        ? previousTraffic : { blocked: 0, x: 0, y: 0, intentX: 0, intentY: 0, aim: facing }
      : undefined;
  if (!dash && nextX === cook.x && nextY === cook.y && actualVx === cook.vx && actualVy === cook.vy &&
      actualFacing === cook.facing && target === cook.targetTile && traffic === previousTraffic) return cook;
  const next: Cook & { traffic?: Traffic } = { ...cook, ...(dash ? { dashReadyAt: tick + DASH_COOLDOWN } : {}), x: nextX, y: nextY, vx: actualVx, vy: actualVy, facing: actualFacing, targetTile: target };
  if (traffic) next.traffic = traffic;
  else delete next.traffic;
  return next;
}

/** TR-006: main's bot collision path, including its existing soft push. */
function moveBotCook(level: Level, cooks: readonly Cook[], i: number, inputs: StepInputs, tick: number, publishReal = true): Cook {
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
  const aim = cook.traffic?.aim ?? cook.facing;
  const priorVx = (cook.traffic?.intentX ?? cook.vx / WALK_SPEED) * WALK_SPEED;
  const priorVy = (cook.traffic?.intentY ?? cook.vy / WALK_SPEED) * WALK_SPEED;
  const facing = x === 0 && y === 0 ? aim : facingFor(x, y, priorVx !== 0 || priorVy !== 0 ? aim : undefined);
  const startX = scratch.x[i] ?? 0;
  const startY = scratch.y[i] ?? 0;
  const blockedX = axisMove(level, i, cooks.length, vx / STEPS_PER_SECOND, 'x');
  const blockedY = axisMove(level, i, cooks.length, vy / STEPS_PER_SECOND, 'y');
  const forward = ((scratch.x[i] ?? 0) - startX) * x + ((scratch.y[i] ?? 0) - startY) * y;
  const dominantBlock = Math.abs(x) >= Math.abs(y) ? blockedX : blockedY;
  if (dominantBlock === 'cook' && magnitude > STICK_DEAD_ZONE &&
      forward < (x * x + y * y) * SIDESTEP * 0.25) {
    // Right-hand passing: opposite sticks yield opposite lateral directions.
    // Cook contact on the dominant axis permits passing while leaning on a wall;
    // each lateral sweep still stops at walls. Solo cooks are never steered.
    axisMove(level, i, cooks.length, -y * SIDESTEP, 'x');
    axisMove(level, i, cooks.length, x * SIDESTEP, 'y');
  }
  const dash = frame && wasPressed(frame, BUTTON.FACE_LEFT) && tick >= (cook.dashReadyAt ?? 0);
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
  const actualVx = nextX === startX + vx / STEPS_PER_SECOND ? vx : (nextX - startX) * STEPS_PER_SECOND;
  const actualVy = nextY === startY + vy / STEPS_PER_SECOND ? vy : (nextY - startY) * STEPS_PER_SECOND;
  const actualFacing = actualVx === 0 && actualVy === 0 ? facing : facingFor(actualVx, actualVy, cook.vx !== 0 || cook.vy !== 0 ? cook.facing : undefined);
  return { ...cook, ...(dash ? { dashReadyAt: tick + DASH_COOLDOWN } : {}), x: nextX, y: nextY,
    vx: publishReal ? actualVx : vx, vy: publishReal ? actualVy : vy,
    facing: publishReal ? actualFacing : facing, targetTile: target,
    ...(publishReal ? { traffic: { blocked: 0, x, y, intentX: x, intentY: y, aim: facing } } : {}) };
}

export function moveCooks(
  level: Level, cooks: readonly Cook[], inputs: StepInputs, tick: number,
  participants?: readonly Pick<Participant, 'id' | 'bot'>[],
): readonly Cook[] {
  if (cooks.length > scratch.x.length) throw new Error('Movement supports at most 8 cooks');
  for (let i = 0; i < cooks.length; i += 1) {
    scratch.x[i] = cooks[i]?.x ?? 0;
    scratch.y[i] = cooks[i]?.y ?? 0;
  }
  let changed: Cook[] | null = null;
  // Rotate priority each step; array/frame insertion order never decides traffic priority.
  for (let offset = 0; offset < cooks.length; offset += 1) {
    const i = (tick + offset) % cooks.length;
    const next = participants?.find(p => p.id === cooks[i]?.id)?.bot
      ? moveBotCook(level, cooks, i, inputs, tick)
      : moveCook(level, cooks, i, inputs, tick);
    if (next !== cooks[i]) {
      changed ??= cooks.slice();
      changed[i] = next;
    }
  }
  return changed ?? cooks;
}

/** Bot forecasts retain main's path for every cook, before human-only recovery. */
export function previewMainMovement(level: Level, cooks: readonly Cook[], inputs: StepInputs, tick: number): readonly Cook[] {
  for (let i = 0; i < cooks.length; i++) { scratch.x[i] = cooks[i]?.x ?? 0; scratch.y[i] = cooks[i]?.y ?? 0; }
  const moved = cooks.slice();
  for (let offset = 0; offset < cooks.length; offset++) {
    const i = (tick + offset) % cooks.length;
    moved[i] = moveBotCook(level, cooks, i, inputs, tick, false);
  }
  return moved;
}
