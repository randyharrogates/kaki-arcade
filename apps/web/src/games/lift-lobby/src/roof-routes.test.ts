import {BUTTON,createTick} from '@kaki/platform/kit';
import {expect,it} from 'vitest';
import {recordedFrames} from '../../../../../../tools/lift-lobby/replay';
import routes from './crew-routes.fixture.json' with {type:'json'};
import {advanceLift,initLift} from './rules';
import {roofControl,roofFlight,stairHeight} from './stairs';
import {getStage} from './stages';
import {equipmentHint} from './service-equipment';

it.each([{job:2,turn:1888,steps:66},{job:10,turn:6656,steps:54}])(
  'takes the normal manifest route up two flights, operates the job $job roof and descends in a four-crew race',
  ({job,turn,steps})=>{
    const stage=getStage(job),roof=roofFlight(stage);
    const route=routes.find(r=>r.stage===job && r.crew===1);
    if(!roof || !route) throw Error('Missing rooftop route');
    const crews=([0,1,2,3] as const).map(team=>({team,id:'p'+String(team+1),seat:team+1,name:'Mover',colour:'seat-1' as const}));
    let state=initLift(crews,{stage:job},true,{});
    const team=()=>state.arenas[0];
    for(const frames of recordedFrames(route)) {
      state=advanceLift(state,createTick({frames}));
      if(state.tick===turn)break;
    }
    expect(team()?.movers[0]?.z).toBe(roof.base);
    function step(dy:number,pressed=0) {
      state=advanceLift(state,createTick({frames:new Map([['p1',{seq:0,axes:[0,dy,0,0],pressed,held:0,released:0,age:0}]])}));
      return team()?.movers[0]?.z??0;
    }
    const heights=Array.from({length:steps},()=>step(roof.dy));
    expect(heights.some(z=>z>roof.base+.4 && z<roof.base+roof.rise-.4)).toBe(true);
    expect(heights.at(-1)).toBe(roof.base+roof.rise);
    expect(team()?.movers[0]?.hint).toBe('Use to '+roof.task);
    step(0,1<<BUTTON.FACE_RIGHT);
    expect(team()?.skillStamp).toBe(roof.stamp);
    expect(team()?.forceReliefUntil).toBe(state.tick+1200);
    expect(state.arenas.slice(1).every(arena=>arena.skillStamp===undefined && arena.forceReliefUntil===undefined)).toBe(true);
    for(let i=0;i<steps;i++)step(-roof.dy);
    expect(team()?.movers[0]?.z).toBe(roof.base);
    const arena=team(),control=roofControl(roof);
    if(!arena) throw Error('Missing arena');
    expect(stairHeight(control,stage,0)).toBe(0);
    expect(equipmentHint(stage,{x:control.x,y:control.y},arena,state.tick)).toBeUndefined();
  });
