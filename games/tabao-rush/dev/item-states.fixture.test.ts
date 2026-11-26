import { expect, it } from 'vitest';
import { FULL_KITCHEN } from '../src/levels/catalogue';
import { loadLevel } from '../src/levels/loader';
import { tabaoRush } from '../src/rules/game';
import { checkRecipe, RECIPES } from '../src/rules/recipes';
import { CASES_PER_PAGE, ITEM_CASES, itemStatePage } from './item-states.fixture';
import { itemFrame, type View } from '../host/model';
import { readdirSync } from 'node:fs';

it('covers the loose ingredient atlas, pot contents, assemblies and every finished recipe', () => {
  const names = ITEM_CASES.map(c => c.name);
  expect(new Set(names).size).toBe(names.length);
  const loose = ITEM_CASES.filter(c => c.sample.ingredient).map(({ sample }) =>
    itemFrame({ ...sample, id: 1, place: { kind: 'held', cook: 'p0' } }));
  const frames = readdirSync(new URL('../../../assets/src/tabao-rush/items/', import.meta.url))
    .filter(file => /^item-.*\.png$/.test(file)).map(file => file.slice(0, -4));
  // Spread bread and cooked noodles are reachable only as part of a container or pot.
  expect([...new Set(loose)].sort()).toEqual(frames.filter(id =>
    !['item-extinguisher', 'item-noodles-cooked', 'item-bread-spread'].includes(id)).sort());
  expect(names).toEqual(expect.arrayContaining(['laksa-pot-with-noodles-cooked', 'laksa-pot-with-noodles-burnt',
    'rojak-plated-pineapple-turnip-cucumber', 'kaya-toast-plated-bread', 'kaya-toast-plated-before-spread']));
  for (const recipe of RECIPES) {
    const finished = ITEM_CASES.filter(c => c.name.startsWith(recipe.id + '-') && c.name.endsWith('-finished'));
    expect(finished).toHaveLength(recipe.ingredients.some(i => i.ingredient === 'drink') ? 2 : 1);
    for (const { sample } of finished) expect(checkRecipe({ ...sample, id: 1, place: { kind: 'held', cook: 'p0' } })).toEqual({ dish: recipe.id });
  }
});

it('publishes each sample on a distinct worktop and in the matching cook’s hands once per sweep', () => {
  const players = Array.from({ length: CASES_PER_PAGE }, (_, i) => ({ id: 'p' + String(i), seat: i + 1, name: 'Cook', colour: 'seat-1' as const }));
  const base = loadLevel(FULL_KITCHEN, 707, players).state;
  if (!base) throw Error('Missing kitchen');
  const seen: string[] = [];
  for (let index = 0; index < Math.ceil(ITEM_CASES.length / CASES_PER_PAGE); index++) {
    const { state, ledger } = itemStatePage(base, index);
    const view = tabaoRush.publicView(state) as View;
    expect(new Set(ledger.map(e => e.tile)).size).toBe(ledger.length);
    for (const e of ledger) {
      const held = view.items.find(i => i.id === e.heldId);
      const station = view.stations.find(s => s.tile === e.tile)?.contents;
      expect(held?.place).toEqual({ kind: 'held', cook: players[e.seat - 1]?.id });
      expect(station?.id).toBe(e.stationId);
      expect(station?.kind).toBe(held?.kind);
      expect(station?.ingredient).toBe(held?.ingredient);
      expect(station?.contents?.map(f => f.ingredient)).toEqual(held?.contents?.map(f => f.ingredient));
      seen.push(e.name);
    }
  }
  expect(seen).toEqual(ITEM_CASES.map(c => c.name));
});
