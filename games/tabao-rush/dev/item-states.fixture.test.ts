import { assertAppearance } from '../../../tools/uat/item-appearance';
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
      if(e.name==='satay-plated-satay')expect([e.station,e.directPlacement]).toEqual(['plating',true]);
      if(e.name==='chicken-rice-finished')expect([e.station,e.directPlacement]).toEqual(['chop',false]);
      const expected = ITEM_CASES[seen.length];
      if (!held || !station || !expected) throw Error('Missing case ' + e.name);
      assertAppearance(held, expected, 'in hand');
      assertAppearance(station, expected, 'on station');
      seen.push(e.name);
    }
  }
  expect(seen).toEqual(ITEM_CASES.map(c => c.name));
});

it('rejects an unmixed rojak or a changed nested drink even when the two copies agree', () => {
  const place = { kind: 'held' as const, cook: 'p0' };
  const rojak = ITEM_CASES.find(entry => entry.name === 'rojak-finished');
  const toast = ITEM_CASES.find(entry => entry.name === 'kaya-toast-teh-finished');
  if (!rojak || !toast?.sample.cup?.contents?.length) throw Error('Missing assembly cases');
  expect(rojak.sample.processes).toEqual(['mix']);
  expect(toast.sample.cup.contents[0]?.ingredient).toBe('teh');
  const unmixed = { ...rojak.sample, id: 123, place, processes: [] };
  const wrongDrink = { ...toast.sample, id: 456, place, cup: { ...toast.sample.cup,
    contents: toast.sample.cup.contents.map(food => ({ ...food, ingredient: 'kopi' })) } };
  for (const location of ['in hand', 'on station']) {
    expect(() => { assertAppearance(unmixed, rojak, location); }).toThrow(/rojak-finished/);
    expect(() => { assertAppearance(wrongDrink, toast, location); }).toThrow(/kaya-toast-teh-finished/);
  }
});
