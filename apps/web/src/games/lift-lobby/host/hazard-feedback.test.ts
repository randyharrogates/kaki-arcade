import { describe, expect, it } from 'vitest';
import { initLift } from '../src/rules';
import { moverHazardMessage } from '../src/hazard-feedback';
import { forcePhase, venueForce } from '../src/venue-forces';
import { crewEffect } from './audio';

describe('storm warning and strike feedback',()=>{
  const stage={id:7};
  const site=venueForce(stage);
  const tickFor=(phase:'warning'|'active')=>{
    for(let tick=2;tick<=site.period+2;tick++) {
      if(forcePhase(site,tick).state===phase && forcePhase(site,tick-1).state!==phase) return tick;
    }
    throw Error('Missing '+phase);
  };
  it.each([['warning','hazard-bell'],['active','thunder']] as const)('reports %s to the exposed crew only',(phase,cue)=>{
    const state=initLift([
      {id:'a',seat:1,name:'A',team:0,colour:'seat-1'},
      {id:'b',seat:2,name:'B',team:1,colour:'seat-2'},
    ],{stage:7},true,{});
    const [exposed,sheltered]=state.arenas;
    const mover=exposed?.movers[0],other=sheltered?.movers[0];
    if(!mover || !other) throw Error('Missing crews');
    mover.x=site.x+site.dx*.25;
    mover.y=site.y+site.dy*.25;
    const tick=tickFor(phase),view={...state,tick};
    expect(moverHazardMessage(stage,mover,tick,exposed)).toContain(site.name);
    expect(moverHazardMessage(stage,other,tick,sheltered)).toBeUndefined();
    expect(crewEffect(exposed,exposed,tick-1,view)?.cue).toBe(cue);
    expect(crewEffect(sheltered,sheltered,tick-1,view)).toBeUndefined();
    expect(crewEffect(exposed,exposed,tick,{...view,tick:tick+1})).toBeUndefined();
    expect(crewEffect(exposed,exposed,tick-25,view)).toBeUndefined();
    exposed.forceReliefUntil=tick+1200;
    expect(moverHazardMessage(stage,mover,tick,exposed)).toBeUndefined();
    expect(crewEffect(exposed,exposed,tick-1,view)).toBeUndefined();
  });
});
