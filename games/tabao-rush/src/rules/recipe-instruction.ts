import { rackGuide } from './rack-guide';
import { assemblyAction, CAPACITY, checkRecipe, containerOf, potAddition, RECIPES } from './recipes';
import { kitchenId } from './orders';
import { ingredientName } from './ingredient-names';
import { stationLabel } from './route';
import { accepts } from './stations';
import { FLOOR_LIMIT } from './items';
import type { Food, Item, Station, TabaoState, Tile } from './state';

const rojak = RECIPES.find(r => r.id === 'rojak');
const fruit = rojak?.ingredients.map(part => part.ingredient) ?? [];
const drink = (s?: string): s is 'kopi' | 'teh' => s === 'kopi' || s === 'teh';

function fruitPlate(item: Item) {
  if (containerOf(item) !== 'plate' || item.kind === 'dirty-plate' || item.cup || item.processes?.length) return false;
  const contents = item.contents ?? [];
  return contents.every((part, index) => part.kind === 'chopped' && fruit.includes(part.ingredient ?? '') &&
    contents.findIndex(p => p.ingredient === part.ingredient) === index);
}
function missingFruit(parts: readonly Food[] = []) {
  return fruit.find(name => !parts.some(part => part.ingredient === name));
}
function cleanCup(item: Item) {
  return containerOf(item) === 'cup' && item.kind !== 'dirty-plate' && !item.contents?.length;
}

function brewedDrink(item: Item | undefined) {
  return item?.kind === 'cooked' && drink(item.ingredient);
}

/** A private suggestion for the cook's real inventory and reachable target.
 * Cup filling and rojak mixing both take place on the plating worktop. */
export function recipeInstruction(state: TabaoState, id: string): string | undefined {
  if (state.phase !== 'play' || !state.stations) return;
  const cook = state.cooks.find(c => c.id === id);
  if (!cook) return;
  const tile = cook.targetTile, cell = tile === null ? undefined : state.level.tiles[tile];
  const target = tile === null ? undefined : state.stations[tile];
  const own = kitchenId(cook.kitchen);
  const held = state.inventory.held[id];
  if (target?.fire || (cell?.kind === 'station' && cell.kitchen && cell.kitchen !== own)) return;
  const namedIngredient = cell?.kind === 'station' ? cell.ingredient : undefined;
  if (!held && target?.type === 'dish-rack' && !target.supply?.length) {
    const guide = rackGuide(state, target);
    if (guide && guide.source !== 'wash') {
      const spot = { rack: 'at other rack', counter: 'on counter', floor: 'on floor', pantry: 'at shared pantry' }[guide.source];
      return 'Clean ' + (target.container ?? 'plate') + ' ' + spot;
    }
    return (target.container === 'cup' ? 'Cups' : target.container === 'bowl' ? 'Bowls' : 'Plates') + ' empty · Check Wash';
  }
  const specific = menuInstruction(state, own, tile, cell, target, held);
  if (specific) return specific;

  const item = target?.content;
  if (!held) {
    if (namedIngredient && state.inventory.floorCount < FLOOR_LIMIT) return '✕ Take ' + ingredientName(namedIngredient).toLowerCase();
    const supply = target?.supply?.[0];
    if (supply) return supply.kind === 'dirty-plate' ? '✕ Take dirty dish' : '✕ Take clean ' + (supply.container ?? 'plate');
    if (!item) return;
    if (item.kind === 'burnt') return '✕ Take burnt food to Bin';
    if (target.type === 'pot' && item.ingredient === 'laksa-broth' && target.progress < target.total) return 'Get raw noodles while broth simmers';
    if (target.type === 'sink') return item.kind === 'dirty-plate' ? 'Hold ○ to wash' : '✕ Take clean ' + (item.container ?? 'plate');
    if (target.type === 'plating') {
      if (item.cup && 'dish' in checkRecipe(item)) return '✕ Lift whole plate and serve';
      if (assemblyAction(item)?.action === 'spread') return 'Hold ○ to spread kaya';
      if (item.contents?.some(p => p.ingredient === 'bread' && p.processes?.includes('spread')) && !item.cup) return 'Add a filled cup to toast';
      if (item.container === 'bowl' && item.contents?.length === 1 && item.contents[0]?.ingredient === 'laksa-broth') return 'Add noodles to broth';
      if ('dish' in checkRecipe(item)) return '✕ Take finished dish';
      return;
    }
    if (target.type === 'pot' && item.kind === 'cooked' && item.ingredient === 'laksa-broth') {
      return item.contents?.length ? '✕ Take laksa' : 'Get noodles or ✕ take broth';
    }
    if (target.progress === target.total) return '✕ Take ' + ingredientName(item.ingredient ?? 'food').toLowerCase();
    if (target.type === 'chop') return 'Hold ○ to chop';
    if (target.type === 'wok') return 'Hold ○ to stir faster';
    return;
  }
  if (held.kind === 'dirty-plate') return 'Take dirty dish to Wash';
  if (held.kind === 'burnt') return target?.type === 'bin' && !item ? '✕ Discard burnt food' : 'Take burnt food to Bin';
  const container = containerOf(held);
  if (container) {
    if (container === 'plate' && !held.cup && target?.type === 'plating' && item?.container === 'cup') {
      const paired = checkRecipe({ ...held, cup: item });
      if ('dish' in paired && paired.dish === 'kaya-toast') return '✕ Combine toast set';
    }
    if (target?.type === 'dish-rack' && accepts('dish-rack', held) && container === (target.container ?? 'plate')) return '✕ Return clean ' + container;
    const result = checkRecipe(held);
    if ('dish' in result && state.kitchens?.some(k => k.id === own && k.orders.some(o => o.dish === result.dish))) {
      return target?.type === 'serving' ? '✕ Serve dish' : 'Take dish to Serve';
    }
    if (target?.type === 'plating' && !item) return '✕ Set ' + container + ' here';
    if (!held.contents?.length && !held.cup) return 'Set ' + container + ' on plating counter';
    return;
  }
  if (!held.ingredient) return;
  const name = ingredientName(held.ingredient).toLowerCase();
  // The current menu only shares ingredients when their preparation agrees.
  const part = ingredientParts.get(held.ingredient);
  const next = part?.steps[held.processes?.length ?? 0];
  if (next && next !== 'spread') {
    if (held.ingredient === 'noodles') return 'Add noodles to cooked broth';
    if (target?.type === next && !item && accepts(next, held)) return '✕ Load ' + name;
    return 'Take ' + name + ' to ' + stationLabel(next);
  }
  if (part) {
    const vessel = held.ingredient === 'laksa-broth' ? 'bowl' : 'plate';
    if (target?.type === 'plating' && item?.container === vessel && item.kind !== 'dirty-plate' && !item.cup && accepts('plating', held)) {
      if (fitsRecipe(item, held)) {
        return '✕ Add ' + name + ' to ' + vessel;
      }
    }
    return 'Take ' + name + ' to a ' + vessel;
  }
  return;
}

function fitsRecipe(vessel: Item, held: Item): boolean {
  const container = containerOf(vessel);
  if (!container || vessel.kind === 'dirty-plate' || vessel.cup) return false;
  const contents = vessel.contents ?? [];
  if (contents.length + 1 + (held.contents?.length ?? 0) > CAPACITY[container] ||
    contents.some(f => f.ingredient === held.ingredient)) return false;
  return RECIPES.some(r => r.container === container && r.ingredients.some(p => p.ingredient === held.ingredient) &&
    contents.every(f => r.ingredients.some(p => p.ingredient === f.ingredient)));
}

const ingredientParts = new Map(RECIPES.flatMap(recipe => recipe.ingredients.map(p => [p.ingredient, p] as const)));

function menuInstruction(state: TabaoState, own: string, tile: number | null, cell: Tile | undefined,
  target: Station | undefined, held: Item | undefined): string | undefined {
  const onPlate = target?.type === 'plating';
  const item = target?.content;
  const recipes = state.level.allowedDishes;
  const drinks = recipes?.some(d => d === 'kopi-teh' || d === 'kaya-toast');
  const rojakLevel = recipes?.includes('rojak');
  if (held?.kind === 'dirty-plate') {
    if (target?.type === 'return-counter') return '✕ Return dirty dish';
    if (target?.type === 'sink') return target.content ? 'Sink busy · Take dish to Dishes' : '✕ Put dish in Wash';
  }
  if (target?.type === 'grill' && !held && target.content && !target.turned &&
    target.progress >= Math.ceil(target.total / 2) && target.progress < target.total) return 'Press ○ to turn';
  function findStation(type: Station['type'], accept: (content: Item | null) => boolean): Station | undefined {
    for (const key in state.stations) {
      const station = state.stations[Number(key)];
      if (station?.type === type && !station.fire && kitchenId(station.kitchen) === own && accept(station.content)) return station;
    }
    return undefined;
  }
  if (held?.ingredient === 'noodles' && held.kind === 'raw') {
    const awaitingNoodles = (bowl: Item | null) => {
      const broth = bowl?.contents?.[0];
      return !!bowl && bowl.container === 'bowl' && bowl.kind !== 'dirty-plate' && bowl.contents?.length === 1 &&
        !!broth && potAddition({ ...broth, place: bowl.place }, held);
    };
    if (onPlate && awaitingNoodles(item ?? null)) return '✕ Add noodles';
    if (target?.type === 'pot' && item?.ingredient === 'laksa-broth' && item.kind !== 'burnt' && !item.contents?.length) {
      return target.progress < target.total ? 'Wait for broth' : '✕ Add noodles';
    }
    if (findStation('plating', awaitingNoodles)) return 'Take noodles to broth bowl';
    if (target?.type === 'pot' && !item) return 'Cook broth here first';
  }
  if (!drinks && !rojakLevel) return;
  function park(name: string, next: string) {
    if (cell?.kind === 'counter' && tile !== null && !state.inventory.counters[tile] && !state.inventory.reserved[tile]) return '✕ Park ' + name + ' here';
    return 'Park ' + name + '. ' + next;
  }
  function stageContainer(name: 'cup' | 'plate') {
    if (onPlate && !item) return '✕ Set ' + name + ' here';
    if (findStation('plating', p => !p)) return 'Set ' + name + ' on plating counter';
    return park(name, 'Free plating counter');
  }
  const ordered = (dish: string) => state.kitchens?.some(k => k.id === own && k.orders.some(o => o.dish === dish)) === true;
  if (held) {
    if (held.kind === 'dirty-plate' || held.kind === 'burnt') return;
    if (drinks && cleanCup(held)) {
      if (target?.type === 'dish-rack' && target.container === 'cup') return '✕ Return clean cup';
      return stageContainer('cup');
    }
    if (drinks && drink(held.ingredient)) {
      if (held.kind === 'raw') {
        if (target?.type === 'drinks' && !item) return '✕ Load ' + held.ingredient;
        return findStation('drinks', p => !p) ? 'Take ' + held.ingredient + ' to Drinks' : park(held.ingredient, 'Free Drinks');
      }
      if (held.kind === 'cooked') {
        if (onPlate && item && cleanCup(item)) return '✕ Fill cup here';
        return findStation('plating', p => !!p && cleanCup(p)) ? 'Take brew to cup' : park('brew', 'Get a cup');
      }
    }
    if (drinks && containerOf(held) === 'cup' && held.contents?.some(p => drink(p.ingredient))) {
      const toast = (p: Item) => containerOf(p) === 'plate' && !p.cup && p.kind !== 'dirty-plate' &&
        p.contents?.some(f => f.ingredient === 'bread' && f.processes?.includes('spread')) === true;
      if (ordered('kaya-toast') && onPlate && item && toast(item)) return '✕ Add cup to toast';
      if (ordered('kopi-teh')) return target?.type === 'serving' ? '✕ Serve drink' : 'Take drink to Serve';
      if (ordered('kaya-toast')) return 'Pair cup with kaya toast';
      return;
    }
    if (!rojakLevel) return;
    if (held.kind === 'dish' && held.processes?.includes('mix') && 'dish' in checkRecipe(held)) {
      if (ordered('rojak')) return target?.type === 'serving' ? '✕ Serve rojak' : 'Take rojak to Serve';
      return;
    }
    if (fruitPlate(held) && (held.contents?.length || ordered('rojak'))) {
      return stageContainer('plate');
    }
    if (!held.ingredient || !fruit.includes(held.ingredient)) return;
    // Cucumber is shared with chicken rice and satay.
    if (held.ingredient === 'cucumber' && !ordered('rojak')) return;
    if (held.kind === 'raw') {
      if (target?.type === 'chop' && !item) return '✕ Put fruit at Chop';
      return findStation('chop', p => !p) ? 'Take fruit to Chop' : park('fruit', 'Free Chop');
    }
    if (held.kind === 'chopped') {
      const canAdd = (p: Item) => fruitPlate(p) && !p.contents?.some(f => f.ingredient === held.ingredient);
      if (onPlate && item && canAdd(item)) return '✕ Add fruit to plate';
      if (onPlate && item && held.ingredient === 'cucumber' && fitsRecipe(item, held)) return '✕ Add cucumber to plate';
      return findStation('plating', p => !!p && canAdd(p)) ? 'Take fruit to plate' : park('fruit', 'Get a plate');
    }
    return;
  }
  if (drinks) {
    if (cell?.kind === 'counter' && tile !== null && brewedDrink(state.inventory.counters[tile])) return '✕ Take brewed drink';
    if (target?.type === 'drinks' && item && drink(item.ingredient)) return item.kind === 'cooked' ? '✕ Take brewed drink' : item.kind === 'raw' ? 'Hold ○ to brew' : undefined;
    if (onPlate && item && cleanCup(item)) {
      // Co-op cooks share the countertops. Versus kitchens have separate supplies.
      if (!state.versus) {
        for (const key in state.inventory.counters) {
          if (brewedDrink(state.inventory.counters[Number(key)])) return 'Get brew from counter';
        }
      }
      const brewing = findStation('drinks', p => !!p && drink(p.ingredient) && p.kind !== 'burnt');
      if (brewing) return brewing.content?.kind === 'cooked' ? 'Get brew from Drinks' : 'Hold ○ at Drinks';
      const crate = state.level.tiles.find(t => t.kind === 'station' && drink(t.ingredient) && (!t.kitchen || t.kitchen === own));
      return crate?.kind === 'station' && drink(crate.ingredient) ? 'Get ' + crate.ingredient + ' from its crate' : undefined;
    }
    if (onPlate && item && containerOf(item) === 'cup' && item.contents?.some(p => drink(p.ingredient))) return '✕ Take filled cup';
    if (cell?.kind === 'station' && state.inventory.floorCount < FLOOR_LIMIT && drink(cell.ingredient)) return '✕ Take ' + cell.ingredient;
  }
  if (!rojakLevel) return;
  if (onPlate && item) {
    if (item.processes?.includes('mix')) return '✕ Take mixed rojak';
    if (fruitPlate(item) && (item.contents?.length || ordered('rojak'))) {
      if (assemblyAction(item)?.action === 'mix') return 'Hold ○ to mix rojak';
      const next = missingFruit(item.contents);
      if (next) return 'Add chopped ' + next;
    }
  }
  if (target?.type === 'chop' && item && fruit.includes(item.ingredient ?? '') && (item.ingredient !== 'cucumber' || ordered('rojak'))) {
    if (item.kind === 'raw') return 'Hold ○ to chop';
    if (item.kind === 'chopped') return '✕ Take chopped fruit';
  }
  if (cell?.kind === 'station' && state.inventory.floorCount < FLOOR_LIMIT && cell.ingredient && fruit.includes(cell.ingredient) && (cell.ingredient !== 'cucumber' || ordered('rojak'))) return '✕ Take ' + cell.ingredient;
  return undefined;
}
