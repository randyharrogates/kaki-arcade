import { RECIPES } from '../src/rules/recipes';
import { automatic, stationCross } from '../src/rules/stations';
import { inventory, type Item, type TabaoState } from '../src/rules/state';
import { servedDishes } from './served-dishes.fixture';

type Sample = Omit<Item, 'id' | 'place'>;
interface ItemCase { name: string; sample: Sample }
export const CASES_PER_PAGE = 4;

/** Reachable recipe appearances. Noodles finish inside broth, and spread/mix happen on the plate. */
function itemCases(): ItemCase[] {
  const cases = new Map<string, Sample>();
  for (const recipe of RECIPES) for (const part of recipe.ingredients) {
    for (const ingredient of part.ingredient === 'drink' ? ['kopi', 'teh'] : [part.ingredient]) {
      cases.set(ingredient + '-raw', { ingredient, kind: 'raw' });
      for (const [index, step] of part.steps.entries()) {
        if (step === 'spread' || ingredient === 'noodles') continue;
        const processes = part.steps.slice(0, index + 1);
        const kind = step === 'chop' ? 'chopped' : 'cooked';
        cases.set(ingredient + '-' + kind, { ingredient, kind, processes });
        if (step !== 'mix' && automatic(step)) cases.set(ingredient + '-burnt', { ingredient, kind: 'burnt', processes });
      }
    }
  }
  const fillings = servedDishes();
  const laksa = fillings.find(dish => dish.container === 'bowl');
  const noodles = laksa?.contents?.find(food => food.ingredient === 'noodles');
  if (!noodles) throw Error('Missing laksa noodle portion');
  for (const kind of ['cooked', 'burnt'] as const) {
    cases.set('laksa-pot-with-noodles-' + kind, { ingredient: 'laksa-broth', kind, processes: ['pot'], contents: [noodles] });
  }
  for (const container of ['plate', 'cup', 'bowl'] as const) {
    for (const kind of ['plate', 'dirty-plate'] as const) {
      cases.set(container + (kind === 'plate' ? '-clean' : '-dirty'), { kind, container, contents: [] });
    }
  }
  for (const drink of ['kopi', 'teh']) {
    for (const [index, serving] of servedDishes(drink).entries()) {
      const recipe = RECIPES[index];
      if (!recipe || !serving.contents) throw Error('Missing serving');
      const hasDrink = recipe.ingredients.some(part => part.ingredient === 'drink');
      if (!hasDrink && drink === 'teh') continue;
      const name = recipe.id + (hasDrink ? '-' + drink : '');
      const parts = serving.contents;
      // Every nonempty subset of this recipe that can be on its container.
      for (let mask = 1; mask < 2 ** parts.length; mask++) {
        const contents = parts.filter((_, i) => (mask & (1 << i)) !== 0);
        if (recipe.potSequence && contents[0]?.ingredient !== recipe.potSequence[0]) continue;
        const full = contents.length === parts.length;
        if (full && !recipe.assembly.length && !serving.cup) continue;
        const label = contents.map(part => part.ingredient).join('-');
        cases.set(recipe.id + '-plated-' + label, { kind: 'dish', container: recipe.container, contents });
      }
      if (serving.cup) {
        const grilled = parts.map(part => ({ ...part, processes: ['grill'] as const }));
        cases.set('kaya-toast-plated-before-spread', { kind: 'dish', container: 'plate', contents: grilled });
        cases.set(name + '-side-cup-first', { kind: 'dish', container: 'plate', contents: [], cup: serving.cup });
        cases.set(name + '-before-spread-with-cup', { kind: 'dish', container: 'plate', contents: grilled, cup: serving.cup });
      }
      cases.set(name + '-finished', { ...serving, kind: 'dish' });
    }
  }
  return Array.from(cases, ([name, sample]) => ({ name, sample }));
}

export const ITEM_CASES = itemCases();
export function itemStatePage(base: TabaoState, page: number) {
  const entries = ITEM_CASES.slice(page * CASES_PER_PAGE, (page + 1) * CASES_PER_PAGE);
  if (!Number.isInteger(page) || page < 0 || !entries.length) throw Error('Invalid item-state page');
  // Flat worktops are used for visual comparison independently of station acceptance rules.
  const worktops = Object.values(base.stations ?? {}).filter(s => s.type === 'plating' || s.type === 'chop');
  const stations = { ...base.stations };
  const held: Item[] = [];
  const ledger = entries.map(({ name, sample }, column) => {
    const cook = base.cooks[column], station = worktops[column];
    if (!cook || !station) throw Error('Item-state fixture requires four cooks and worktops');
    const stationId = 10000 + (page * CASES_PER_PAGE + column) * 2;
    const heldId = stationId + 1;
    const copy = (id: number, place: Item['place']): Item => ({
      ...sample, id, place,
      ...(sample.contents ? { contents: sample.contents.map((food, i) => ({ ...food, id: id * 10 + i })) } : {}),
      ...(sample.cup ? { cup: { ...sample.cup, id: id * 10 + 5, contents: sample.cup.contents?.map(food => ({ ...food, id: id * 10 + 6 })) ?? [] } } : {}),
    });
    const hand = copy(heldId, { kind: 'held', cook: cook.id });
    held.push(hand);
    const drop = stationCross({ ...base, inventory: inventory([hand]) }, { ...cook, targetTile: station.tile });
    const directPlacement = drop.stations?.[station.tile]?.content?.id === heldId;
    stations[station.tile] = { ...station, content: copy(stationId, { kind: 'counter', tile: station.tile }) };
    return { name, heldId, stationId, directPlacement, seat: column + 1, station: station.type, tile: station.tile };
  });
  const state: TabaoState = { ...base, tick: 500 + page, stations, inventory: inventory(held),
    cooks: base.cooks.map((cook, i) => ({ ...cook, x: 3 + i * 3, y: 3.5, facing: 2, targetTile: null })) };
  return { state, ledger, pages: Math.ceil(ITEM_CASES.length / CASES_PER_PAGE) };
}
