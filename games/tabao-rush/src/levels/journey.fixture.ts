import type { Journey } from '../rules/recipe-journey.fixture';
/** Sampled-input routing replans around the current trolley, without relocating a cook. */
export function walkToAccess(driver: Journey, tile: number, facing: number): void {
  const { width, tiles } = driver.state.level;
  const directions = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  const [ax = 0, ay = 0] = directions[facing] ?? [];
  const goal = tile + ax + ay * width;
  let arrived = false;
  for (let attempt = 0; attempt < 400; attempt++) {
    const cook = driver.state.cooks[0];
    if (!cook) throw new Error('Missing cook');
    const origin = Math.floor(cook.y) * width + Math.floor(cook.x);
    const centred = Math.hypot(cook.x - (origin % width + 0.5), cook.y - (Math.floor(origin / width) + 0.5)) < 0.015;
    if (origin === goal && centred) { arrived = true; break; }
    const paths = new Map<number, number[]>([[origin, []]]), queue = [origin];
    for (const at of queue) for (const next of [at - width, at + width, ...(at % width ? [at - 1] : []), ...(at % width < width - 1 ? [at + 1] : [])]) {
      if (tiles[next]?.kind === 'floor' && next !== driver.state.trolley?.tile && !paths.has(next)) { paths.set(next, [...(paths.get(at) ?? []), next]); queue.push(next); }
    }
    const path = paths.get(goal);
    if (!path) { driver.tick(); continue; }
    const waypoint = centred ? path[0] ?? goal : origin;
    for (let step = 0; step < 30; step++) {
      if (driver.state.trolley?.tile === waypoint) break;
      const current = driver.state.cooks[0];
      if (!current) throw new Error('Missing cook');
      const dx = waypoint % width + 0.5 - current.x, dy = Math.floor(waypoint / width) + 0.5 - current.y;
      if (Math.hypot(dx,dy) < 0.015) break;
      driver.tick(0, Math.max(-1, Math.min(1, dx * 20)), Math.max(-1, Math.min(1, dy * 20)));
    }
  }
  if (!arrived) throw new Error(`Could not route to ${String(tile)}`);
  driver.tick(0, -ax * 0.2, -ay * 0.2); driver.tick();
  if (driver.state.cooks[0]?.targetTile !== tile) throw new Error(`Missed ${String(tile)}`);
}

export function required<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('Missing test fixture');
  return value;
}
