import type { Container, Item, Level, Station, TabaoState } from './state';
import { containerOf } from './recipes';

export interface RackGuide {
  tile: number;
  source: 'counter' | 'rack' | 'floor' | 'wash' | 'pantry';
}

// Floor topology is immutable for a level. Compute walking distances once per depleted rack.
const layouts = new WeakMap<Level, Map<number, Int16Array>>();
function walkingDistances(level: Level, rack: number) {
  let layout = layouts.get(level);
  if (!layout) {
    layout = new Map<number, Int16Array>();
    layouts.set(level, layout);
  }
  const cached = layout.get(rack);
  if (cached) return cached;
  const distances = new Int16Array(level.tiles.length).fill(-1);
  const queue = [rack];
  distances[rack] = 0;
  for (const at of queue) {
    for (const tile of [at - 1, at + 1, at - level.width, at + level.width]) {
      if (tile < 0 || tile >= distances.length || Math.abs(tile % level.width - at % level.width) > 1 || distances[tile] !== -1) continue;
      if (at === rack && level.tiles[tile]?.kind !== 'floor') continue;
      distances[tile] = (distances[at] ?? 0) + 1;
      if (level.tiles[tile]?.kind === 'floor') queue.push(tile);
    }
  }
  layout.set(rack, distances);
  return distances;
}

function clean(item: Item | null | undefined, vessel: Container) {
  return item?.kind === 'plate' && containerOf(item) === vessel && !item.contents?.length && !item.cup;
}

export function rackGuide(state: TabaoState, rack: Station): RackGuide | undefined {
  if (rack.type !== 'dish-rack' || rack.supply?.length) return;
  const vessel = rack.container ?? 'plate';
  const steps = walkingDistances(state.level, rack.tile);
  let nearest: RackGuide | undefined, fewest = Infinity, sink: RackGuide | undefined;
  const consider = (tile: number, source: RackGuide['source']) => {
    const distance = steps[tile] ?? -1;
    if (distance <= 0 || distance > fewest || (distance === fewest && nearest && tile >= nearest.tile)) return;
    nearest = { tile, source };
    fewest = distance;
  };
  for (const station of Object.values(state.stations ?? {})) {
    if (station.kitchen !== rack.kitchen || station.fire || station.tile === rack.tile) continue;
    if (station.type === 'sink') {
      sink = { tile: station.tile, source: 'wash' };
      if (clean(station.content, vessel)) consider(station.tile, 'wash');
    } else if (station.type === 'dish-rack' && clean(station.supply?.[0], vessel)) consider(station.tile, 'rack');
    else if (station.type === 'plating' && clean(station.content, vessel)) consider(station.tile, 'counter');
  }
  for (const item of Object.values(state.inventory.counters)) {
    if (item?.place.kind === 'counter' && clean(item, vessel)) consider(item.place.tile, 'counter');
  }
  for (const pile of Object.values(state.inventory.floor)) {
    const item = pile?.[0];
    if (item?.place.kind === 'floor' && clean(item, vessel)) consider(item.place.tile, 'floor');
  }
  if (vessel === 'plate' && state.pantry && state.pantry.plates > 0) {
    const pantry = state.level.twists?.find(t => t.kind === 'shared-pantry')?.tiles?.[1];
    if (pantry !== undefined) consider(pantry, 'pantry');
  }
  return nearest ?? sink;
}
