import { advanceStations, COOK_STEPS, stationCross } from '../src/rules/stations';
import { targetTile } from '../src/rules/target';
import { inventory, type Item, type TabaoState } from '../src/rules/state';

/** Put a partial dish or a finished broth on its real station through Cross. */
export function occupiedWorktop(base:TabaoState,scenario:number) {
  const plating=Object.values(base.stations ?? {}).filter(s=>s.type==='plating');
  const station=scenario===2 ? Object.values(base.stations ?? {}).find(s=>s.type==='pot') : plating[scenario===3 ? 1 : scenario];
  const cook=base.cooks[0];
  if(!station || !cook)throw Error('Missing occupied worktop fixture');
  const westBank=station.tile%base.level.width===0;
  const x=station.tile%base.level.width+(westBank?1.5:0.5);
  const y=Math.floor(station.tile/base.level.width)+(westBank?0.5:-0.5);
  const facing=westBank ? 4 as const : 2 as const;
  const target={...cook,x,y,facing,targetTile:targetTile(base.level,x,y,facing)};
  if(target.targetTile!==station.tile)throw Error('Cook must face the occupied station within reach');
  const place={kind:'held' as const,cook:cook.id};
  function put(state:TabaoState,item:Item) {
    return stationCross({...state,inventory:inventory([item])},target);
  }
  let state:TabaoState;
  function broth(state:TabaoState) {
    const pot=Object.values(state.stations ?? {}).find(s=>s.type==='pot');
    if(!pot)throw Error('Missing pot');
    const raw:Item={id:10003,kind:'raw',ingredient:'laksa-broth',place};
    state=stationCross({...state,inventory:inventory([raw])},{...target,targetTile:pot.tile});
    for(let i=0;i<COOK_STEPS;i++)state=advanceStations({...state,tick:state.tick+1});
    return state;
  }
  if(station.type==='pot'){
    state=broth(base);
  }else{
    state=put(base,{id:10000,kind:'plate',container:'plate',contents:[],place});
    state=put(state,{id:10001,kind:'cooked',ingredient:'rice',processes:['rice'],place});
  }
  if(scenario===3)state=broth(state);
  const items=base.cooks.map((c,i):Item=>({
    id:10100+i,place:{kind:'held',cook:c.id},...(station.type==='pot'||(scenario===3&&i===0)?
      {kind:'raw',ingredient:'noodles'}:{kind:'chopped',ingredient:'cucumber',processes:['chop']})
  }));
  const view:TabaoState={...state,tick:600+scenario,inventory:inventory(items),phase:'play',
    cooks:base.cooks.map((c,i)=>i===0 ? target : {...c,x:2+i*1.4,y:2.5,targetTile:null})};
  return {state:view,tile:station.tile};
}
