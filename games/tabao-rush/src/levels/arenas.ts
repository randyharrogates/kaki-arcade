import type { Anchor, LevelDefinition } from './format';

/** TR-052/TR-058: 120px tiles, identical cook scale to co-op. */
function arena(index: number, name: string, venue: LevelDefinition['venue'], interactions: readonly ('shared-pantry' | 'gold-order' | 'trade-across' | 'sabo')[]): LevelDefinition {
  const width = 15, height = 6;
  const pantryIngredient = 'chicken';
  const entries: Omit<Anchor, 'id' | 'tile' | 'kitchen' | 'facing'>[] = [
    ...['rice', pantryIngredient, 'cucumber'].map(ingredient => ({ kind: 'crate' as const, ingredient })),
    ...Array.from({ length: 3 }, () => ({ kind: 'chop' as const })),
    ...(['rice', 'plating', 'serving', 'return-counter', 'sink', 'bin'] as const).map(kind => ({ kind })),
    ...Array.from({ length: 2 }, () => ({ kind: 'dish-rack' as const, container: 'plate' as const })),
  ];
  const positions = [1, 2, 3, 4, 5, 6, 76, 77, 78, 79, 80, 81, 15, 30, 45, 60];
  const mirror = (t: number) => Math.floor(t / width) * width + width - 1 - t % width;
  const stations = ([0, 1] as const).flatMap(team => entries.flatMap((entry, i): Anchor[] => {
    if (entry.kind === 'crate' && interactions.includes('shared-pantry') && entry.ingredient === pantryIngredient) return [];
    const ingredient = interactions.includes('trade-across') && entry.kind === 'crate' && entry.ingredient === (team === 0 ? pantryIngredient : 'cucumber') ? team === 0 ? 'cucumber' : pantryIngredient : entry.ingredient;
    const left = interactions.includes('sabo') && i === 11 ? 45 : positions[i];
    if (left === undefined) throw new Error('Arena perimeter full');
    return [{ ...entry, ...(ingredient ? { ingredient } : {}), id: `team-${String(team)}-${entry.kind}-${String(i)}`, tile: team === 0 ? left : mirror(left), kitchen: `team-${String(team)}`,
      facing: left < width ? 2 : left >= width * 5 ? 6 : team === 0 ? 0 : 4 }];
  }));
  return { id: `arena-${String(index)}`, name, venue, width, height, kitchens: ['team-0', 'team-1'],
    collision: Array.from({ length: 90 }, (_, t) => interactions.includes('sabo') && [66, 68].includes(t) ? 'counter' : interactions.includes('sabo') && t === 67 ? 'wall' : t % width === 7 ? interactions.includes('trade-across') && [22, 37, 52, 67].includes(t) || interactions.includes('shared-pantry') && [22, 37].includes(t) || interactions.includes('gold-order') && t === 52 ? 'counter' : 'wall' : t < width || t >= width * 5 || t % width === 0 || t % width === 14 ? stations.some(a => a.tile === t) ? 'floor' : 'wall' : 'floor'),
    stations, spawns: ([0, 1] as const).flatMap(team => [32, 33, 47, 48].map(t => ({ tile: team === 0 ? t : mirror(t), kitchen: `team-${String(team)}`, facing: team === 0 ? 0 as const : 4 as const }))),
    twists: interactions.map(kind => kind === 'shared-pantry' ? { kind, ingredient: pantryIngredient, tiles: [22, 37] } : { kind, tiles: kind === 'gold-order' ? [52] : kind === 'sabo' ? [66, 68] : [22, 37, 52, 67] }),
    allowedDishes: ['chicken-rice'], roundSeconds: 210, soloThresholds: [200, 400, 600], ordinal: index, firesEnabled: false };
}
export const ARENAS: readonly LevelDefinition[] = [
  arena(1, 'Hawker face-off', 'hawker centre', ['shared-pantry', 'gold-order']),
  arena(2, 'Pasar trade', 'pasar malam', ['trade-across']),
  arena(3, 'Zi char sabo', 'zi char', ['sabo', 'shared-pantry']),
];
