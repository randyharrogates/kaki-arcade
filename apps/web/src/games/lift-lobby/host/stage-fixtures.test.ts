import {expect,it} from 'vitest';
import {getStage,STAGES} from '../src/stages';
import {secretDoor} from '../src/secret-rooms';
import {trafficBody,trafficRoutes} from '../src/traffic';
import {initLift} from '../src/rules';
import {clearQueue,type Queue} from './gpu';
import {makeStageFixtures} from './stage-fixtures';

it.each(STAGES)('paints the same travelling and stopped obstacle players collide with on $name',job=>{
  const scenery:Queue=new Map(),models:Queue=new Map(),draw=makeStageFixtures(scenery,models,job);
  const arena=initLift([{id:'p',seat:1,name:'Mover',colour:'seat-1'}],{stage:job.id},false,null).arenas[0];
  const route=trafficRoutes(job)[0];
  if(!arena || !route) throw Error('Job needs a moving obstacle and crew');
  expect(scenery.get('route-block')?.count).toBeGreaterThan(4);
  expect(scenery.has('block')).toBe(false);
  const tick=Math.round(route.period*.4), expected=trafficBody(route,tick);
  const stopped={...arena,traffic:[{stoppedAt:tick,delay:0}]};
  for(const [view,time] of [[arena,tick],[stopped,tick+45]] as const) {
    clearQueue(models);
    draw(view,time);
    const deck=models.get('block');
    expect(deck?.data[12]).toBeCloseTo(expected.x);
    expect(deck?.data[13]).toBeCloseTo(expected.y);
    expect(deck?.data[0]).toBeCloseTo(Math.cos(expected.angle)*expected.w/2);
    expect(deck?.data[1]).toBeCloseTo(Math.sin(expected.angle)*expected.w/2);
  }
});

it('shows the diagonal ascent and level upper landing on Shophouse Shuffle',()=>{
  const scenery:Queue=new Map();
  makeStageFixtures(scenery,new Map(),getStage(2));
  const fixed=scenery.get('route-block');
  if(!fixed) throw Error('Missing step geometry');
  const elevations=[];
  for(let i=0;i<fixed.count;i++) elevations.push(fixed.data[i*20+14]??0);
  expect(new Set(elevations.filter(z=>z>.20)).size).toBeGreaterThan(5);
});

it.each([3,8])('reveals the annex floor and removes the seal after discovery on job %i',id=>{
  const job=getStage(id),secret=secretDoor(job);
  if(!secret) throw Error('Missing secret room');
  const models:Queue=new Map(),draw=makeStageFixtures(new Map(),models,job);
  const arena=initLift([{id:'p',seat:1,name:'Mover',colour:'seat-1'}],{stage:id},false,null).arenas[0];
  if(!arena) throw Error('Missing crew');
  const {room,relic}=secret;
  const positions=()=>{
    const batch=models.get('block');
    if(!batch) throw Error('Missing room geometry');
    return Array.from({length:batch.count},(_,i)=>[
      batch.data[20*i+12]??0,batch.data[20*i+13]??0,batch.data[20*i+14]??0]);
  };
  const floor=()=>positions().some(([x,y,z])=>x===room.x+room.w/2 && y===room.y+room.h/2 && (z??0)<0);
  const stamp=()=>positions().some(([x,y,z])=>Math.abs((x??0)-relic.x)<.001 && Math.abs((y??0)-relic.y)<.001 && Math.abs((z??0)-.38)<.001);
  draw(arena,10);expect(floor()).toBe(false);
  clearQueue(models);draw({...arena,secretOpenedAt:10},20);expect(floor()).toBe(true);expect(stamp()).toBe(true);
  clearQueue(models);draw({...arena,secretOpenedAt:10,secretFound:true},30);expect(floor()).toBe(true);expect(stamp()).toBe(false);
});

it.each([3,8])('cuts away the upper-room slats only in the crew view containing the lower mover on job %i',id=>{
  const stage=getStage(id),models:Queue=new Map();
  const draw=makeStageFixtures(new Map(),models,stage);
  const arena=initLift([{id:'p',seat:1,name:'Mover',colour:'seat-1'}],{stage:id},false,null).arenas[0];
  const cargo=arena?.items.find(i=>i.signature),worker=arena?.movers[0];
  if(!arena || !cargo || !worker) throw Error('Missing gallery scene');
  const count=(z:number)=>{
    const position={...worker,x:cargo.x-.65,y:cargo.y+.65,z};
    clearQueue(models);
    draw({...arena,movers:[position]},30);
    const batch=models.get('block');
    if(!batch) throw Error('No visible gallery');
    let slats=0;
    for(let i=0;i<batch.count;i++)
      if(Math.abs((batch.data[i*20+14]??0)-(cargo.z-.045))<.001) slats++;
    return slats;
  };
  const full=count(cargo.z),cut=count(0);
  expect(cut).toBeGreaterThan(0);
  expect(cut).toBeLessThan(full);
  expect(count(cargo.z)).toBe(full);
});
