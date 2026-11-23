import { expect, it } from 'vitest';
import { RECIPES } from './recipes';
import { DISH_ROUTES, dishRoute, stationLabel, STATION_WORDS } from './route';
import { TUTORIAL_LEVEL } from './tutorial';
import { FULL_KITCHEN } from '../levels/catalogue';
import { compileLevel } from '../levels/loader';

it('TR-032 derives every recipe operation and the final serving stop from the recipe rules', () => {
  expect([...DISH_ROUTES.keys()]).toEqual(RECIPES.map(recipe => recipe.id));
  for(const recipe of RECIPES){
    const route=DISH_ROUTES.get(recipe.id) ?? [];
    for(const part of recipe.ingredients) for(const operation of part.steps) expect(route.some(stop=>stop.operation===operation)).toBe(true);
    for(const operation of recipe.assembly) expect(route.some(stop=>stop.operation===operation)).toBe(true);
    expect(route.at(-1)).toEqual({word:'Serve',operation:'serving'});
    expect(route.some(stop=>stop.operation==='plating')).toBe(true);
    expect(dishRoute(recipe.id)).toContain(' → ');
  }
  expect(dishRoute('satay')).toBe('Chop satay → Grill satay → Chop cucumber → Plate → Serve');
  expect(dishRoute('laksa')).toContain('Soup broth → Soup noodles → Plate · bowl');
  expect(dishRoute('rojak')).toContain('Chop turnip → Chop cucumber');
});
it('TR-036 names rack contents, dirty returns and shared unnumbered plating counters', () => {
  const level=compileLevel(FULL_KITCHEN);
  const labels=level.tiles.flatMap((tile,index)=>tile.kind==='station'?[stationLabel(level,index)]:[]);
  expect(labels).toContain('Plates');expect(labels).toContain('Bowls');expect(labels).toContain('Cups');
  expect(labels).toContain('Dishes');expect(labels).toContain('Wash');
  const plating=level.tiles.flatMap((tile,index)=>tile.kind==='station'&&tile.stationType==='plating'?[stationLabel(level,index)]:[]);
  expect(plating.every(label=>label==='Plate')).toBe(true);
  for(const label of plating)expect(label).toMatch(/^Plate/);
  expect(stationLabel(TUTORIAL_LEVEL,42)).toBe('Plates');
  expect(STATION_WORDS.grill).toBe('Grill');
  expect(stationLabel('rice')).toBe('Cook');
  expect(dishRoute('chicken-rice')).toMatch(/^Cook rice →/);
  const rawRice=level.tiles.findIndex(tile=>tile.kind==='station'&&tile.ingredient==='rice');
  expect(stationLabel(level,rawRice)).toBe('Rice');
});
