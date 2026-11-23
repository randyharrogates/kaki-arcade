import { RECIPES } from './recipes';
import type { Level, Process } from './state';

/** TR-032/TR-036: the route and the station plaques share these words. */
export const STATION_WORDS: Readonly<Record<string, string>> = {
  chop: 'Chop', grill: 'Grill', wok: 'Wok', pot: 'Soup pot', rice: 'Cook rice',
  drinks: 'Drinks', plating: 'Plate', serving: 'Serve', sink: 'Wash',
  bin: 'Bin food', 'return-counter': 'Dirty plates', 'dish-rack': 'Clean dishes',
};
export interface RouteStop { readonly word: string; readonly operation: Process; readonly count?: number }
const word = (operation: Process) => stationLabel(operation);
/** Branches stay explicit: independent ingredients are never presented as one food's history. */
export const DISH_ROUTES = new Map(RECIPES.map(recipe => {
  const stops: RouteStop[] = [];
  const main = recipe.ingredients[0];
  for (const operation of main?.steps ?? []) {
    if (operation === 'spread') continue;
    stops.push({ word: word(operation), operation });
  }
  const sides = recipe.ingredients.slice(1);
  const allChopped = recipe.ingredients.every(part => part.steps.length === 1 && part.steps[0] === 'chop');
  if (allChopped && recipe.ingredients.length > 1) stops[0] = {word: 'Chop ×' + String(recipe.ingredients.length), operation: 'chop', count: recipe.ingredients.length};
  for (const side of sides) {
    if (allChopped) continue;
    if (recipe.potSequence) {
      stops.push({ word: 'Add ' + side.ingredient, operation: 'pot' });
    } else if (side.steps.includes('chop')) {
      stops.push({ word: 'Chop ' + side.ingredient, operation: 'chop' });
    } else {
      for (const operation of side.steps) stops.push({ word: word(operation), operation });
    }
  }
  stops.push({ word: recipe.container === 'bowl' ? 'Plate in bowl' : recipe.container === 'cup' ? 'Plate in cup' : 'Plate', operation: 'plating' });
  if (main?.steps.includes('spread')) stops.push({ word: 'Plate: spread', operation: 'spread' });
  for (const operation of recipe.assembly) stops.push({ word: 'Plate: ' + operation, operation });
  stops.push({ word: 'Serve', operation: 'serving' });
  return [recipe.id, stops] as const;
}));
export function dishRoute(dish: string): string { return (DISH_ROUTES.get(dish) ?? []).map(stop => stop.word).join(' → '); }

export function stationLabel(level: Level | string, at = -1): string {
  if (typeof level === 'string') return STATION_WORDS[level] ?? 'Plate';
  const tile = level.tiles[at];
  if (tile?.kind !== 'station') return tile?.kind === 'counter' ? tile.label ?? '' : '';
  if (tile.ingredient) return tile.ingredient === 'rice' ? 'Rice' : tile.ingredient === 'laksa-broth' ? 'Broth' : tile.ingredient === 'kway-teow' ? 'Kway teow' : tile.ingredient.charAt(0).toUpperCase() + tile.ingredient.slice(1);
  if (tile.stationType === 'dish-rack') return tile.container === 'bowl' ? 'Bowls' : tile.container === 'cup' ? 'Cups' : 'Plates';
  const name = stationLabel(tile.stationType ?? '');
  return name;
}
