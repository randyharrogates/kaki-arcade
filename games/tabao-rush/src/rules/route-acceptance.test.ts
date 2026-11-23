import { expect, it } from 'vitest';
import { deepFreeze, hashState } from '@kaki/sim-core';
import { makePlayers } from '@kaki/platform/kit';
import { FULL_KITCHEN } from '../levels/catalogue';
import { loadLevel } from '../levels/loader';
import { inventory, type Item, type TabaoState } from './state';
import { stationAcceptsHeld } from './route-acceptance';
import { servedDishes } from '../../dev/served-dishes.fixture';
function kitchen(item: Item): TabaoState {
  const state=loadLevel(FULL_KITCHEN,707,makePlayers(1,false)).state;if(!state)throw new Error('Kitchen');
  const cook=state.cooks[0];if(!cook)throw new Error('Cook');
  return {...state,inventory:inventory([{...item,place:{kind:'held',cook:cook.id}}])};
}
const raw: Item={id:999,kind:'raw',ingredient:'satay',processes:[],place:{kind:'held',cook:'unused'}};
it('TR-033 previews the real next process, occupancy and fire rules without mutating state',()=>{
  for(const [kind,processes,accepts] of [['raw',[],['chop','bin']],['chopped',['chop'],['grill','plating','bin']],['cooked',['chop','grill'],['plating','bin']]] as const){
    const state=deepFreeze(kitchen({...raw,kind,processes})),before=hashState(state),cook=state.cooks[0];if(!cook)throw new Error('Cook');
    for(const station of Object.values(state.stations ?? {})){
      expect(stationAcceptsHeld(state,cook,station.tile),station.type).toBe((accepts as readonly string[]).includes(station.type));
      if(station.type==='chop'){
        const blocked={...state,stations:{...state.stations,[station.tile]:{...station,fire:true}}};
        expect(stationAcceptsHeld(blocked,cook,station.tile)).toBe(false);
        const occupied={...state,stations:{...state.stations,[station.tile]:{...station,content:{...raw,place:{kind:'counter' as const,tile:station.tile}}}}};
        expect(stationAcceptsHeld(occupied,cook,station.tile)).toBe(false);
      }
    }
    expect(hashState(state)).toBe(before);
  }
});
it('TR-033 requires the correct rack container and a real accepted order at Serve',()=>{
  const dish=servedDishes().find(item=>item.contents?.some(part=>part.ingredient==='satay'));if(!dish)throw new Error('Satay');
  let state=kitchen(dish);const cook=state.cooks[0];if(!cook)throw new Error('Cook');
  const serving=Object.values(state.stations ?? {}).find(station=>station.type==='serving');if(!serving)throw new Error('Serve');
  state={...state,kitchens:state.kitchens?.map(k=>({...k,orders:[{id:9,dish:'satay',arrivalStep:0,remaining:3600,total:3600,warning:false}]})) ?? []};
  expect(stationAcceptsHeld(deepFreeze(state),cook,serving.tile)).toBe(true);
  expect(stationAcceptsHeld({...state,kitchens:state.kitchens?.map(k=>({...k,orders:[]})) ?? []},cook,serving.tile)).toBe(false);
  state=kitchen({id:999,kind:'plate',container:'cup',contents:[],processes:[],place:raw.place});
  for(const station of Object.values(state.stations ?? {}).filter(station=>station.type==='dish-rack'))expect(stationAcceptsHeld(state,cook,station.tile)).toBe(station.container==='cup');
});
