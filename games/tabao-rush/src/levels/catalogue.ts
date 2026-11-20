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
export const FULL_KITCHEN = kitchen('zi-char-test-kitchen', 'Zi char test kitchen', true);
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
    ...Array.from({ length: 2 }, () => ({ kind: 'dish-rack' as const, container: 'plate' as const })),
    ...([...new Set(dishes.map(r => r.container))].filter(c => c !== 'plate')).map(container => ({ kind: 'dish-rack' as const, container })),
  ];
  // Reserve label clearance around the central extinguisher and a north chopping board.
  // Every burnable access is <=15 steps from the extinguisher.
  const perimeter = [...Array.from({ length: 13 }, (_, i) => i + 1),
    ...Array.from({ length: 13 }, (_, i) => 76 + i), 15, 30, 45, 60, 29, 44, 59, 74].filter(t => ![4, 6, 7, 8].includes(t));
  const offset = (ordinal - 2) * 4;
  const positions = [...perimeter.slice(offset), ...perimeter.slice(0, offset)];
  const facing = (tile: number): Anchor['facing'] => tile < width ? 2 : tile >= 75 ? 6 : tile % width === 0 ? 0 : 4;
  let position = 0, northBoard = false;
  const stations = entries.map<Anchor>((entry, i) => {
    const reserveBoard = entry.kind === 'chop' && !northBoard;
    const tile = reserveBoard ? 4 : positions[position++];
    if (reserveBoard) northBoard = true;
    if (tile === undefined) throw new Error('Kitchen perimeter full');
    return { ...entry, id: `${entry.kind}-${String(i)}`, tile, facing: facing(tile), kitchen: 'coop' };
  });
  if (ordinal >= 5) stations.push({ id: 'extinguisher', kind: 'extinguisher', tile: 7, facing: 2, kitchen: 'coop' });
  const used = new Set(stations.map(s => s.tile));
  return { id, name, venue, width, height, kitchens: ['coop'],
    collision: Array.from({ length: 90 }, (_, tile) => [0, 14, 75, 89].includes(tile) ? 'wall' : (tile < 15 || tile >= 75 || tile % 15 === 0 || tile % 15 === 14) && !used.has(tile) ? 'counter' : 'floor'),
    stations, spawns: Array.from({ length: 8 }, (_, i) => ({ tile: 31 + i, kitchen: 'coop', facing: 6 as const })),
    allowedDishes, ordinal, firesEnabled: ordinal >= 5, twists: [{ kind: 'lunch-rush' }],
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
