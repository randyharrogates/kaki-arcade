import { BUTTON, createTick } from '@kaki/platform/kit';
import type { Sound } from '@kaki/platform';
import { expect, it, vi } from 'vitest';
import { signal } from '../src/feedback';
import { advanceLift, initLift } from '../src/rules';
import { crewEffect, liftEffect, liftStageMusic, playLiftAudio } from './audio';

import {scores,scoreBeats} from './score';

it('gives all ten jobs a distinct lead melody, a two-bar instrumental break and a closing phrase',()=>{
  const melodies=scores.map(score=>{
    expect(score).toHaveLength(scoreBeats);
    const lead=score.map(beat=>beat.filter(n=>['felt','mallet','vibes','guitar','reed'].includes(n.voice)).map(n=>n.frequency));
    expect(lead.slice(32,40).flat()).toHaveLength(0);
    expect(lead.slice(56).flat().length).toBeGreaterThan(3);
    return JSON.stringify(lead);
  });
  expect(new Set(melodies).size).toBe(10);
});

const sound = () => ({play:vi.fn<Sound['play']>(), getLevel:()=>70, setLevel:vi.fn()});
const roster = [
  {id:'one',name:'One',colour:'seat-1',seat:1,team:0},
  {id:'two',name:'Two',colour:'seat-2',seat:2,team:1}
] as const;

it('starts every job arrangement and schedules each beat once across frozen views', () => {
  expect(liftStageMusic).toHaveLength(10);
  for (let stage=1; stage<=liftStageMusic.length; stage++) {
    const view = {...initLift(roster,{stage:1},false,null), stage};
    const mixer = sound();
    playLiftAudio(null,view,mixer);
    playLiftAudio(view,view,mixer);
    playLiftAudio(view,{...view,tick:1},mixer);
    playLiftAudio(view,{...view,tick:60},mixer);
    expect(mixer.play.mock.calls.map(c => c[1])).toEqual(['music','music']);
  }
});

it('lets both crews sound independently and plays the shared warning and finish once', () => {
  const view = initLift(roster,{stage:1},true,null);
  const delivered = {...view,tick:1,remaining:5,arenas:view.arenas.map(a => ({...a,items:a.items.map(i=>({...i,delivered:true}))}))};
  for(const arena of delivered.arenas) signal(arena,1,'delivery',{x:17,y:7},null,0);
  const mixer = sound();
  playLiftAudio(view,delivered,mixer);
  expect(mixer.play.mock.calls.map(c => c[1])).toEqual(['effects','effects','effects']);
  const end = {...delivered,tick:2,over:true};
  playLiftAudio(delivered,end,mixer);
  playLiftAudio(end,end,mixer);
  expect(mixer.play).toHaveBeenCalledTimes(4);
});

it('sounds an obstacle impact even while the crew keeps their grips', () => {
  const view = initLift(roster,{stage:2},true,null);
  const next = {...view,tick:1,arenas:view.arenas.map(a=>({...a,impacts:a.team === 0 ? a.impacts+1 : a.impacts}))};
  const crew=next.arenas[0]; if (!crew) throw Error('Expected arena');
  signal(crew,1,'impact',{x:9,y:5},null,0,1);
  const mixer = sound();
  playLiftAudio(view,next,mixer);
  playLiftAudio(next,{...next,tick:2},mixer);
  expect(mixer.play.mock.calls.map(c => c[1])).toEqual(['effects']);
});

it('suppresses repeated jamb rattle and old events after a skipped render',()=>{
  const view=initLift(roster,{stage:1},false,null);
  const arena=view.arenas[0];if(!arena) throw Error('Expected crew');
  const next={...view,tick:14,arenas:[{...arena}]};
  const after=next.arenas[0];if(!after)throw Error('Expected crew');
  signal(after,1,'impact',{x:5,y:5},null,0);
  signal(after,13,'impact',{x:5,y:5},null,0);
  const mixer=sound();
  playLiftAudio(view,next,mixer);
  expect(mixer.play).not.toHaveBeenCalled();
  const fresh={...next,tick:15,arenas:[{...after}]};
  const updated=fresh.arenas[0];if(!updated)throw Error('Expected crew');
  signal(updated,15,'catch',{x:5,y:5},'one',0);
  playLiftAudio(next,fresh,mixer);
  expect(mixer.play.mock.calls.map(c=>c[1])).toEqual(['effects']);
});

it('prioritises blocked lift feedback over setting down and sounds thrown landings distinctly',()=>{
  const view=initLift(roster,{stage:3},false,null), before=view.arenas[0];
  if (!before) throw Error('Missing arena');
  const a=structuredClone(before), at={x:8,y:5}, step={...view,tick:1};
  signal(a,1,'land',at,'one',0);signal(a,1,'release',at,'one',0);
  expect(crewEffect(before,a,0,step)?.cue).toBe('set-down');
  signal(a,1,'blocked',at,'one',0);
  expect(crewEffect(before,a,0,step)?.cue).toBe('blocked');
  const placed=structuredClone(before);
  signal(placed,1,'land',at,'one',0); signal(placed,1,'delivery',at,null,0);
  expect(crewEffect(before,placed,0,step)).toMatchObject({cue:'delivery',afterLower:true});
  const flight=structuredClone(before);signal(flight,1,'land',at,null,0);
  expect(crewEffect(before,flight,0,step)?.cue).toBe('land');
  signal(flight,1,'delivery',at,null,0);
  expect(crewEffect(before,flight,0,step)?.afterLower).toBeUndefined();
});

it('distinguishes wet and dry footsteps and plays wheel accents only on the ground',()=>{
  const view=initLift(roster,{stage:7},false,null), before=view.arenas[0];
  if(!before) throw Error('Missing arena');
  const a=structuredClone(before),m=a.movers[0],prior=before.movers[0],wheel=a.items.find(i=>i.kind==='trolley');
  if (!m||!prior||!wheel) throw Error('Missing movers or trolley');
  const step={...view,tick:18};
  m.x=4;m.y=7;prior.x=3.95;prior.y=7;
  expect(crewEffect(before,a,17,step)?.cue).toBe('step');
  m.x=12;prior.x=11.95;
  expect(crewEffect(before,a,17,step)?.cue).toBe('wet-step');
  m.x=prior.x;wheel.x=12;wheel.y=7;wheel.vx=.07;wheel.z=.5;
  expect(crewEffect(before,a,17,step)).toBeUndefined();
  wheel.z=0;expect(crewEffect(before,a,17,step)?.cue).toBe('wet-wheel');
  wheel.x=4;expect(crewEffect(before,a,17,step)?.cue).toBe('wheel');
});

it('plays a wheel instead of footsteps when a solo mover brings an elevated dolly up the lorry ramp',()=>{
  const view=initLift(roster.slice(0,1),{stage:1},false,null);
  const before=view.arenas[0],a=structuredClone(before);
  if(!before || !a) throw Error('Missing arena');
  const sofa=a.items.find(item=>item.kind==='sofa'),m=a.movers[0];
  if(!sofa || !m) throw Error('Missing mover or sofa');
  sofa.holders=[m.id];m.holding=sofa.id;sofa.z=.27;sofa.vx=.06;m.x+=.06;
  expect(crewEffect(before,a,17,{...view,tick:18})?.cue).toBe('wheel');
});
it('releases a waiting sofa handle without a floor-contact sound',()=>{
  const view=initLift(roster,{stage:1},false,null), arena=view.arenas[0];
  const sofa=arena?.items.find(i=>i.kind==='sofa'), mover=arena?.movers[0];
  if(!arena||!sofa||!mover) throw Error('Expected sofa and mover');
  mover.x=sofa.x-sofa.w/2-.35; mover.y=sofa.y;
  const press=createTick({frames:new Map([[mover.id,{
    pressed:1<<BUTTON.FACE_BOTTOM,held:0,released:0,axes:[0,0,0,0],age:0,seq:0,
  }]])});
  const held=advanceLift(view,press), released=advanceLift(held,press);
  const before=held.arenas[0],after=released.arenas[0];
  if(!before||!after) throw Error('Expected crew');
  expect(after.events.filter(e=>e.tick===released.tick).map(e=>e.kind)).toEqual(['release']);
  expect(crewEffect(before,after,held.tick,released)).toBeUndefined();
});

it.each(['set-down','delivery'] as const)('sounds the material contact on the authoritative %s tick',cue=>{
  const node={connect:vi.fn(),disconnect:vi.fn()};
  const param={value:0,setValueAtTime:vi.fn(),exponentialRampToValueAtTime:vi.fn(),setTargetAtTime:vi.fn()};
  const ctx={currentTime:0,state:'running',destination:node,createDynamicsCompressor:()=>{throw Error('unused');},
    createOscillator:()=>({...node,type:'sine',frequency:param,start:vi.fn(),stop:vi.fn(),addEventListener:vi.fn()}),
    createGain:()=>({...node,gain:{...param,setValueAtTime:vi.fn()}})};
  liftEffect(cue,0,'sofa',true)(ctx,12.25,node);
  expect(param.setValueAtTime).toHaveBeenCalledWith(166*.58,12.25);
});


it.each([[9,'tile-step'],[10,'corridor-step']] as const)('sounds the dry walking surface in job %i', (stage,cue) => {
  const view = {...initLift(roster,{stage:1},false,null), stage, tick:18};
  const before = view.arenas[0];
  if (!before) throw Error('Expected crew');
  const moving = structuredClone(before);
  const mover = moving.movers[0];
  if (!mover) throw Error('Expected mover');
  mover.x += .065;
  expect(crewEffect(before,moving,17,view)?.cue).toBe(cue);
  expect(crewEffect(before,before,17,view)).toBeUndefined();
});

it('plays one fall and one rescue on the two simulation transitions',()=>{
  const view=initLift(roster,{stage:1},false,null), before=view.arenas[0];
  if(!before)throw Error('Missing arena');
  const falling=structuredClone(before), mover=falling.movers[0];
  if(!mover)throw Error('Missing mover');
  mover.fall={since:2,fromZ:0,origin:{x:2,y:2},lip:{x:2,y:1}};
  expect(crewEffect(before,falling,1,{...view,tick:2})?.cue).toBe('fall');
  expect(crewEffect(falling,falling,2,{...view,tick:3})).toBeUndefined();
  expect(crewEffect(falling,before,76,{...view,tick:77})?.cue).toBe('rescue');
  expect(crewEffect(falling,before,5,{...view,tick:77})).toBeUndefined();
});
