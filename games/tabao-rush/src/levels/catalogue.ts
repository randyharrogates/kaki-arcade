import { RECIPES } from '../rules/recipes';
import type { Anchor, LevelDefinition } from './format';

function kitchen(id: string, name: string, all: boolean): LevelDefinition {
  const width = all ? 15 : 11, height = 6;
  const dishes = RECIPES.filter(r => all || r.id === 'chicken-rice');
  const ingredients = [...new Set(dishes.flatMap(r => r.ingredients.map(p => p.ingredient === 'drink' ? 'kopi' : p.ingredient)))];
  const kinds = [...new Set(dishes.flatMap(r => r.ingredients.flatMap(p => p.steps.map(s => s === 'spread' ? 'plating' : s))))];
  const entries: Omit<Anchor, 'tile' | 'facing' | 'kitchen' | 'id'>[] = [
    ...ingredients.map(ingredient => ({ kind: 'crate' as const, ingredient })),
    ...(!all ? [{ kind: 'chop' as const }] : []),
    ...Array.from({ length: all ? 2 : 1 }, () => ({ kind: 'chop' as const })),
    ...kinds.map(kind => ({ kind: kind as Anchor['kind'] })),
    // Reserve the former drinks position; it becomes a plain counter below.
    ...(!all ? [{ kind: 'dish-rack' as const, container: 'plate' as const }] : []),
    ...(['plating', 'serving', 'return-counter', 'sink', 'bin'] as const).filter(kind => !kinds.includes(kind)).map(kind => ({ kind })),
    ...Array.from({ length: all ? 5 : 4 }, () => ({ kind: 'dish-rack' as const, container: 'plate' as const })),
    { kind: 'dish-rack', container: all ? 'cup' : 'plate' },
    ...(all ? [{ kind: 'dish-rack' as const, container: 'bowl' as const }, { kind: 'extinguisher' as const }] : []),
  ];
  // Perimeter anchors face the uninterrupted central work floor.
  const positions = [
    ...Array.from({ length: width - 2 }, (_, x) => x + 1),
    ...Array.from({ length: width - 2 }, (_, x) => (height - 1) * width + x + 1),
    ...Array.from({ length: height - 2 }, (_, y) => (y + 1) * width),
    ...Array.from({ length: height - 2 }, (_, y) => (y + 1) * width + width - 1),
  ];
  return { id, name, width, height, collision: Array.from({ length: width * height }, (_, i) => (i % width === 0 || i % width === width - 1) && (i < width || i >= width * (height - 1)) ? 'wall' as const : !all && [positions[7], positions[17]].includes(i) ? 'counter' as const : 'floor' as const),
    kitchens: ['coop'], spawns: Array.from({ length: 8 }, (_, i) => ({ tile: 2 * width + i + 1, kitchen: 'coop', facing: 6 as const })),
    stations: entries.map<Anchor>((entry, i) => { const tile = positions[i]; if (tile === undefined) throw new Error('Kitchen perimeter full');
      return { ...entry, id: `${entry.kind}-${String(i)}`, tile, facing: tile < width ? 2 : tile >= width * (height - 1) ? 6 : tile % width === 0 ? 0 : 4, kitchen: 'coop' }; }).filter((_, i) => all || (i !== 7 && i !== 17)),
    twists: [], venue: all ? 'zi char' : 'kopitiam',
    allowedDishes: all ? dishes.map(r => r.id) : ['chicken-rice'], roundSeconds: 210, soloThresholds: [200, 400, 600], ordinal: all ? 5 : 1, firesEnabled: all };
}
export const FIRST_KITCHEN: LevelDefinition = { ...kitchen('kopitiam-first-shift', 'Kopitiam first shift', false), twists: [{ kind: 'lunch-rush' }] };
const legacyKitchen = kitchen('zi-char-test-kitchen', 'Zi char test kitchen', true);
const spareRack = legacyKitchen.stations.filter(a => a.kind === 'dish-rack' && a.container === 'plate').at(-1);
export const FULL_KITCHEN: LevelDefinition = { ...legacyKitchen, stations: legacyKitchen.stations.map<Anchor>(a => a === spareRack ? { id: 'plating-extra', kind: 'plating', tile: a.tile, facing: a.facing, kitchen: a.kitchen } : a) };
/** TR-040/TR-050: cumulative menu; the test kitchen stays outside progression. */
const introduction = ['chicken-rice', 'kopi-teh', 'char-kway-teow', 'satay', 'laksa', 'rojak', 'kaya-toast'];
function shift(ordinal: number, id: string, name: string, venue: LevelDefinition['venue']): LevelDefinition {
  const width = 15, height = 6;
  const allowedDishes = introduction.slice(0, Math.min(ordinal, introduction.length));
  const dishes = RECIPES.filter(r => allowedDishes.includes(r.id));
  const ingredients = [...new Set(dishes.flatMap(r => r.ingredients.map(p => p.ingredient === 'drink' ? 'kopi' : p.ingredient)))];
  const processes = [...new Set(dishes.flatMap(r => r.ingredients.flatMap(p => p.steps)))].filter(p => p !== 'chop' && p !== 'spread' && p !== 'mix');
  const entries: Omit<Anchor, 'tile' | 'facing' | 'kitchen' | 'id'>[] = [
    ...ingredients.map(ingredient => ({ kind: 'crate' as const, ingredient })),
    ...Array.from({ length: 3 }, () => ({ kind: 'chop' as const })),
    ...processes.map(kind => ({ kind })),
    ...(['plating', 'serving', 'return-counter', 'sink', 'bin'] as const).map(kind => ({ kind })),
    ...(ordinal >= 5 ? [{ kind: 'plating' as const }] : []),
    ...Array.from({ length: 2 }, () => ({ kind: 'dish-rack' as const, container: 'plate' as const })),
    ...([...new Set(dishes.map(r => r.container))].filter(c => c !== 'plate')).map(container => ({ kind: 'dish-rack' as const, container })),
  ];
  // D-334: seven authored footprints, with two walkways around each island.
  const islands: Record<number, number[]> = {
    2: [33, 34, 48, 49],
    3: [18, 19, 28, 37, 38, 39, 40, 43, 47, 49, 51, 57, 58, 72, 73],
    4: [16, 17, 25, 31, 35, 36, 38, 46, 53, 56, 57, 61],
    5: [18, 35, 40, 41, 42, 52, 53, 55, 64, 72, 73],
    6: [21, 38, 46, 47, 51, 52, 53, 61, 62, 63, 64, 70, 71],
    7: [32, 33, 34, 35, 36, 39, 42, 47, 51, 52, 54, 56, 57],
    8: [28, 33, 40, 41, 51, 55, 56, 61, 62, 63, 68],
  };
  const blocked = new Set(islands[ordinal]);
  const perimeter = [...Array.from({ length: 13 }, (_, i) => i + 1),
    ...Array.from({ length: 13 }, (_, i) => 76 + i), 15, 30, 45, 60, 29, 44, 59, 74];
  const isFloor = (t: number) => t >= 16 && t <= 73 && t % 15 > 0 && t % 15 < 14 && !blocked.has(t);
  const path = ordinal === 4 ? [49, 50, 65, 64] : ordinal === 6 ? [40, 41, 56, 55] : ordinal === 8 ? [20, 21, 36, 35] : [36, 37, 38, 37];
  const stationFloor = (tile: number) => isFloor(tile) && (ordinal % 2 !== 0 || ordinal === 2 || !path.includes(tile));
  const access = (tile: number): Anchor['facing'] => {
    for (const [delta, direction] of [[15, 2], [-15, 6], [1, 0], [-1, 4]] as const) if (stationFloor(tile + delta)) return direction;
    throw new Error(`No access at ${String(tile)}`);
  };
  const positions = [...perimeter, ...blocked].filter(t => !(ordinal >= 5 ? [6, 7, 8] : [7]).includes(t) && [15, -15, 1, -1].some(d => stationFloor(t + d)));
  // Keep cue-bearing bodies on the perimeter; pantry stays above the pass.
  const assigned = new Map<number, number>();
  const available = new Set(positions);
  const assign = (index: number, eligible: (tile: number) => boolean, preferIsland = false) => {
    const tile = (preferIsland ? [...blocked].find(t => available.has(t) && eligible(t)) : undefined) ?? positions.find(t => available.has(t) && eligible(t));
    if (tile === undefined) throw new Error('Kitchen has no safe station position');
    assigned.set(index, tile); available.delete(tile);
  };
  entries.forEach((entry, index) => { if (entry.kind === 'crate' && ordinal % 2 !== 0) assign(index, tile => ordinal % 2 === 0 || Math.floor(tile / width) < (ordinal === 5 ? 3 : 2), true); });
  entries.forEach((entry, index) => { if (!['crate', 'serving', 'return-counter', 'dish-rack'].includes(entry.kind)) assign(index, tile => (tile < width || tile >= width * (height - 1)) && (entry.kind !== 'plating' || Math.floor(tile / width) > (ordinal === 5 ? 3 : 2))); });
  entries.forEach((entry, index) => { if (entry.kind === 'crate' && ordinal % 2 === 0) assign(index, () => true); });
  entries.forEach((_, index) => { if (!assigned.has(index)) assign(index, () => true); });
  const tiles = entries.map((_, i) => ordinal === 2 ? positions[i] : assigned.get(i));
  // These shifts otherwise put service on a side aisle. Exchange only the two
  // station positions so existing prep lines, islands and trolley routes survive.
  const frontWindow = ({ 2: 76, 6: 87, 8: 80 } as Record<number, number>)[ordinal];
  if (frontWindow !== undefined) {
    const serving = entries.findIndex(entry => entry.kind === 'serving');
    const displaced = tiles.indexOf(frontWindow);
    if (displaced !== -1) tiles[displaced] = tiles[serving];
    tiles[serving] = frontWindow;
  }
  const stations = entries.map<Anchor>((entry, i) => {
    const tile = tiles[i];
    if (tile === undefined) throw new Error('Kitchen station missing');
    return { ...entry, id: `${entry.kind}-${String(i)}`, tile, facing: access(tile), kitchen: 'coop' };
  });
  if (ordinal >= 5) stations.push({ id: 'extinguisher', kind: 'extinguisher', tile: 7, facing: 2, kitchen: 'coop' });
  const used = new Set(stations.map(s => s.tile));
  // D-337: inaccessible surfaces are walls, never unusable stash counters.
  const collision = Array.from({ length: 90 }, (_, tile) => [0, 14, 75, 89].includes(tile) ? 'wall' as const : (blocked.has(tile) || !isFloor(tile)) && !used.has(tile) ? 'counter' as const : 'floor' as const);
  const counterAccess = (tile: number) => [tile - width, tile + width, ...(tile % width ? [tile - 1] : []), ...(tile % width < width - 1 ? [tile + 1] : [])].some(t => collision[t] === 'floor' && !used.has(t) && (ordinal % 2 !== 0 || ordinal === 2 || !path.includes(t)));
  const accessibleCollision = collision.map((kind, tile) => kind === 'counter' && !counterAccess(tile) ? 'wall' as const : kind);
  return { id, name, venue, width, height, kitchens: ['coop'],
    collision: accessibleCollision,
    stations, spawns: Array.from({ length: 90 }, (_, t) => t).filter(t => isFloor(t) && !path.includes(t)).slice(0, 8).map(tile => ({ tile, kitchen: 'coop', facing: 6 as const })),
    allowedDishes, ordinal, firesEnabled: ordinal >= 5,
    twists: ordinal === 2 ? [{ kind: 'lunch-rush' }] : ordinal % 2 ? [{ kind: 'pass-counter', tiles: [...blocked].filter(t => accessibleCollision[t] === 'counter') }] : [{ kind: 'moving-trolley', path }],
    roundSeconds: 210, soloThresholds: [200, 400, 600] };
}
export const LEVELS: readonly LevelDefinition[] = [FIRST_KITCHEN,
  shift(2, 'kopitiam-coffee-break', 'Kopitiam coffee break', 'kopitiam'),
  shift(3, 'hawker-wok-line', 'Hawker wok line', 'hawker centre'),
  shift(4, 'hawker-satay-supper', 'Hawker satay supper', 'hawker centre'),
  shift(5, 'pasar-laksa-lane', 'Pasar laksa lane', 'pasar malam'),
  shift(6, 'pasar-rojak-night', 'Pasar rojak night', 'pasar malam'),
  shift(7, 'zi-char-toast-shift', 'Zi char toast shift', 'zi char'),
  shift(8, 'zi-char-full-house', 'Zi char full house', 'zi char'),
];

export { ARENAS } from './arenas';
