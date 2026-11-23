import { RECIPES } from '../src/rules/recipes';
import type { Item, TabaoState } from '../src/rules/state';
import { inventory } from '../src/rules/state';
import { prepareStations } from '../src/rules/stations';
/** A fixed full-house public view; all seven recipes are represented on the board. */
export function guidanceFixture(base: TabaoState): TabaoState {
  const prepared = prepareStations(base);
  const held: Item[] = prepared.cooks.map((cook, index) => {
    const sample: readonly Pick<Item,'kind'|'ingredient'|'processes'|'container'>[] = [
      {kind:'raw',ingredient:'satay',processes:[]}, {kind:'chopped',ingredient:'satay',processes:['chop']},
      {kind:'cooked',ingredient:'satay',processes:['chop','grill']}, {kind:'raw',ingredient:'rice',processes:[]},
      {kind:'raw',ingredient:'laksa-broth',processes:[]}, {kind:'raw',ingredient:'kopi',processes:[]},
      {kind:'dirty-plate',container:'plate',processes:[]}, {kind:'raw',ingredient:'cucumber',processes:[]},
    ];
    return {id:1000+index,...sample[index],kind:sample[index]?.kind ?? 'raw',place:{kind:'held',cook:cook.id}};
  });
  return {...prepared,tick:120,inventory:inventory(held),kitchens:prepared.kitchens?.map(kitchen=>({...kitchen,orders:RECIPES.map((recipe,index)=>({id:index,dish:recipe.id,arrivalStep:0,remaining:index===2?300:2400,total:3600,warning:index===2}))})) ?? []};
}
