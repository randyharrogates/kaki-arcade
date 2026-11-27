import { ingredientName } from './ingredient-names';
import { RECIPES } from './recipes';
import type { Level, Process } from './state';

/** TR-032/TR-036: the route and the station plaques share these words. */
export const STATION_WORDS: Readonly<Record<string, string>> = {
  chop: 'Chop', grill: 'Grill', wok: 'Wok', pot: 'Soup', rice: 'Cook',
  drinks: 'Drinks', plating: 'Plate', serving: 'Serve', sink: 'Wash',
  bin: 'Bin', 'return-counter': 'Dishes', 'dish-rack': 'Clean dishes',
};
export interface RouteStop { readonly word: string; readonly operation: Process; readonly count?: number }
/** Each ingredient keeps its own operations; only exact repeated stops may collapse. */
export const DISH_ROUTES = new Map(RECIPES.map(recipe => {
  const stops: RouteStop[] = [];
  for (const part of recipe.ingredients) {
    for (const operation of part.steps) {
      if (operation === 'spread') continue;
      const ingredient=ingredientName(part.ingredient).toLowerCase();
      if (operation === 'pot' && recipe.potSequence) {
        stops.push({ word: part.ingredient === recipe.potSequence[0] ? 'Cook broth' : 'Add noodles', operation });
        continue;
      }
      const word = operation === 'drinks' ? 'Hold ○ brew' : stationLabel(operation) + ' ' + ingredient;
      stops.push({word, operation});
    }
  }
  stops.push({word: recipe.container === 'cup' ? 'Fill cup' : recipe.container === 'bowl' ? 'Plate · bowl' : 'Plate', operation: 'plating'});
  if (recipe.ingredients.some(part => part.steps.includes('spread'))) stops.push({word:'Plate: spread',operation:'spread'});
  for (const operation of recipe.assembly) stops.push({word:operation === 'mix' ? 'Hold ○ mix' : 'Plate: ' + operation,operation});
  stops.push({word:'Serve',operation:'serving'});
  return [recipe.id,stops] as const;
}));
export function dishRoute(dish: string): string { return (DISH_ROUTES.get(dish) ?? []).map(stop => stop.word).join(' → '); }

export function stationLabel(level: Level | string, at = -1): string {
  if (typeof level === 'string') return STATION_WORDS[level] ?? 'Plate';
  const tile = level.tiles[at];
  if (tile?.kind !== 'station') return tile?.kind === 'counter' ? tile.label ?? '' : '';
  if (tile.ingredient) return ingredientName(tile.ingredient);
  if (tile.stationType === 'dish-rack') return tile.container === 'bowl' ? 'Bowls' : tile.container === 'cup' ? 'Cups' : 'Plates';
  const name = stationLabel(tile.stationType ?? '');
  return name;
}
