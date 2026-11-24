import { normaliseAxes, wasPressed } from '@kaki/sim-core';
import { BUTTON, STEPS_PER_SECOND } from '@kaki/platform';
import type { StepInputs } from '@kaki/platform';
import { clearOfWalls } from './level';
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

const collisionLayouts = new WeakMap<Level, string>();
/** Exact immutable wall layout for validating a prepared AI collision path. */
export function collisionLayout(level: Level): string {
  let layout = collisionLayouts.get(level);
  if (layout === undefined) {
    layout = `${String(level.width)},${String(level.height)}:${level.tiles.map(tile => tile.kind === 'floor' ? '1' : '0').join('')}`;
    collisionLayouts.set(level, layout);
  }
  return layout;
}

/** Collision paths live only within the step which selected the bot input. */
function savedTraffic(traffic: Traffic | undefined): Traffic | undefined {
  if (!traffic) return undefined;
  return { blocked: traffic.blocked, until: traffic.until, back: traffic.back, x: traffic.x, y: traffic.y,
    ...(traffic.aim === undefined ? {} : { aim: traffic.aim }),
    ...(traffic.intentX === undefined ? {} : { intentX: traffic.intentX }),
    ...(traffic.intentY === undefined ? {} : { intentY: traffic.intentY }),
    ...(traffic.slide === undefined ? {} : { slide: traffic.slide }) };
}

/** Closest point on this short axis segment: near-tangent contacts must not tunnel. */
function clearSweep(
  level: Level, i: number, count: number, x: number, y: number, dx: number, dy: number,
): 'wall' | 'cook' | null {
  if (!clearOfWalls(level, x + dx, y + dy) || !clearOfWalls(level, x + dx, y) || !clearOfWalls(level, x, y + dy)) return 'wall';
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
  return blockedBy;
}

/** Sweep a vector as one segment so a clipped side-step remains perpendicular. */
function vectorMove(level: Level, i: number, count: number, dx: number, dy: number, stickX = 0, stickY = 0): void {
  const x = scratch.x[i] ?? 0, y = scratch.y[i] ?? 0;
  const laneX = Math.abs(stickX) >= Math.abs(stickY) ? Math.sign(stickX) : 0;
  const laneY = Math.abs(stickY) > Math.abs(stickX) ? Math.sign(stickY) : 0;
  const laneSafe = (fraction: number) => stickX === 0 && stickY === 0 || LANE_LOOK_AHEAD.every(ahead =>
    !clearOfWalls(level, x + laneX * ahead, y + laneY * ahead) ||
    clearOfWalls(level, x + laneX * ahead + dx * fraction, y + laneY * ahead + dy * fraction));
  let low = 0, high = 1;
  if (clearSweep(level, i, count, x, y, dx, dy) === null && laneSafe(1)) low = 1;
  else for (let n = 0; n < 16; n++) {
    const middle = (low + high) / 2;
    if (clearSweep(level, i, count, x, y, dx * middle, dy * middle) === null && laneSafe(middle)) low = middle;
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

function moveCook(level: Level, cooks: readonly Cook[], i: number, inputs: StepInputs, tick: number, automaticLanes: boolean): Cook {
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
  const prepared = cook.traffic;
  const planned = !automaticLanes && prepared?.preparedAt === tick && prepared.stick?.[0] === x && prepared.stick[1] === y && prepared.dash === !!dash
    ? prepared.path : undefined;
  let manualBlocked = false;
  if (planned) {
    const obstacles = cook.traffic?.obstacles;
    const unchanged = cook.traffic?.collision === collisionLayout(level) && obstacles?.length === cooks.length && obstacles.every((point, j) => point.x === scratch.x[j] && point.y === scratch.y[j]);
    if (unchanged) {
      // The AI swept this path against precisely these positions this step.
      // Reuse that result without rounding a contact a second time.
      const end = planned.at(-1); scratch.x[i] = end?.x ?? startX; scratch.y[i] = end?.y ?? startY;
    } else for (const point of planned) {
      axisMove(level, i, cooks.length, point.x - (scratch.x[i] ?? startX), 'x');
      axisMove(level, i, cooks.length, point.y - (scratch.y[i] ?? startY), 'y');
    }
  } else {
    let nearCross = false, crossApproaching = false, pressured = false, approaching = false;
    if (automaticLanes && magnitude > STICK_DEAD_ZONE) for (const other of cooks) {
      // Bots already select a swept give-way stick around the human path.
      // Keep physical collision checks, but do not countersteer that human.
      if (other.traffic?.preparedAt === tick && other.traffic.path) continue;
      const axes = inputs.frames.get(other.id)?.axes;
      const dx = other.x - cook.x, dy = other.y - cook.y;
      const otherMagnitude = Math.hypot(axes?.[0] ?? 0, axes?.[1] ?? 0);
      const cross = other.id !== cook.id && otherMagnitude > STICK_DEAD_ZONE &&
        x * (axes?.[0] ?? 0) + y * (axes?.[1] ?? 0) < magnitude * otherMagnitude * Math.SQRT1_2 && dx * x + dy * y > 0;
      if (other.id !== cook.id && dx * dx + dy * dy < (MIN_SEPARATION + 0.16) ** 2) pressured = true;
      if (cross && dx * dx + dy * dy < 16 && Math.abs(dx * y - dy * x) < magnitude * (MIN_SEPARATION + 0.04)) crossApproaching = true;
      if (other.id !== cook.id && otherMagnitude > STICK_DEAD_ZONE && dx * x + dy * y > 0 && Math.abs(dx * y - dy * x) < magnitude * MIN_SEPARATION && dx * dx + dy * dy <= (MIN_SEPARATION + 0.16) ** 2) nearCross = true;
      approaching ||= other.id !== cook.id && otherMagnitude > STICK_DEAD_ZONE && dx * x + dy * y > 0 && dx * dx + dy * dy < 16;
    }
    const stepX = vx / STEPS_PER_SECOND, stepY = vy / STEPS_PER_SECOND;
    const sideX = magnitude > STICK_DEAD_ZONE ? -y / magnitude * SIDESTEP * 0.14 : 0;
    const sideY = magnitude > STICK_DEAD_ZONE ? x / magnitude * SIDESTEP * 0.14 : 0;
    const combinedLength = Math.hypot(stepX + sideX, stepY + sideY);
    const combinedScale = Math.min(1, SIDESTEP / combinedLength);
    const combinedX = (stepX + sideX) * combinedScale, combinedY = (stepY + sideY) * combinedScale;
    const wallBlocked = automaticLanes && clearSweep(level, i, cooks.length, startX, startY, Math.abs(x) >= Math.abs(y) ? stepX : 0, Math.abs(y) > Math.abs(x) ? stepY : 0) === 'wall';
    if (wallBlocked) nearCross = false;
    const yielding = !wallBlocked && pressured && crossApproaching;
    if (yielding) vectorMove(level, i, cooks.length, -y / magnitude * SIDESTEP, x / magnitude * SIDESTEP, x / magnitude, y / magnitude);
    const yielded = Math.hypot((scratch.x[i] ?? 0) - startX, (scratch.y[i] ?? 0) - startY) > SIDESTEP * 0.25;
    if (yielding && !yielded) { scratch.x[i] = startX; scratch.y[i] = startY; }
    const laneX = Math.abs(x) >= Math.abs(y) ? Math.sign(x) : 0;
    const laneY = Math.abs(y) > Math.abs(x) ? Math.sign(y) : 0;
    const laneSafe = approaching && LANE_LOOK_AHEAD.every(ahead => !clearOfWalls(level, startX + laneX * ahead, startY + laneY * ahead) ||
      clearOfWalls(level, startX + laneX * ahead + sideX, startY + laneY * ahead + sideY));
    const combined = laneSafe && !yielding && approaching && !nearCross && clearSweep(level, i, cooks.length, startX, startY, combinedX, combinedY) === null;
    if (combined) vectorMove(level, i, cooks.length, combinedX, combinedY);
    const heldAtLane = nearCross;
    const blockedX = yielded ? 'cook' : heldAtLane ? 'cook' : combined ? null : axisMove(level, i, cooks.length, stepX, 'x');
    const blockedY = yielded ? 'cook' : heldAtLane ? 'cook' : combined ? null : axisMove(level, i, cooks.length, stepY, 'y');
    const forward = ((scratch.x[i] ?? 0) - startX) * x + ((scratch.y[i] ?? 0) - startY) * y;
    const dominantBlock = Math.abs(x) >= Math.abs(y) ? blockedX : blockedY;
    manualBlocked = dominantBlock === 'cook';
    if (automaticLanes && dominantBlock === 'cook' && magnitude > STICK_DEAD_ZONE && forward < magnitude * magnitude * SIDESTEP * 0.25) {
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
    if (automaticLanes && magnitude <= STICK_DEAD_ZONE) separate(level, i, cooks.length, vx, vy);
  }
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
  const target = targetTile(level, nextX, nextY, !automaticLanes ? cook.traffic?.aim ?? facing : facing);
  const traffic: Traffic | undefined = !automaticLanes ? savedTraffic(previousTraffic) : magnitude > STICK_DEAD_ZONE
    ? { blocked: manualBlocked ? (previousTraffic?.blocked ?? 0) + 1 : 0,
      until: 0, back: 0, x, y, intentX: x, intentY: y, aim: facing }
    : previousTraffic?.aim !== undefined || nextX !== startX || nextY !== startY
      ? previousTraffic?.intentX === 0 && previousTraffic.intentY === 0 && previousTraffic.aim === facing
        ? previousTraffic : { blocked: 0, until: 0, back: 0, x: 0, y: 0, intentX: 0, intentY: 0, aim: facing }
      : undefined;
  if (!dash && nextX === cook.x && nextY === cook.y && actualVx === cook.vx && actualVy === cook.vy &&
      actualFacing === cook.facing && target === cook.targetTile && traffic === previousTraffic) return cook;
  const next: Cook & { traffic?: Traffic } = { ...cook, ...(dash ? { dashReadyAt: tick + DASH_COOLDOWN } : {}), x: nextX, y: nextY, vx: actualVx, vy: actualVy, facing: actualFacing, targetTile: target };
  if (traffic) next.traffic = traffic;
  else delete next.traffic;
  return next;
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
    const next = moveCook(level, cooks, i, inputs, tick, !participants?.find(p => p.id === cooks[i]?.id)?.bot);
    if (next !== cooks[i]) {
      changed ??= cooks.slice();
      changed[i] = next;
    }
  }
  return changed ?? cooks;
}
