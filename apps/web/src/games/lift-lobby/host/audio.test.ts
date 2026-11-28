import type { Sound } from '@kaki/platform';
import { expect, it, vi } from 'vitest';
import { signal } from '../src/feedback';
import { initLift } from '../src/rules';
import { liftStageMusic, playLiftAudio } from './audio';

const sound = () => ({play:vi.fn<Sound['play']>(), getLevel:()=>70, setLevel:vi.fn()});
const roster = [
  {id:'one',name:'One',colour:'seat-1',seat:1,team:0},
  {id:'two',name:'Two',colour:'seat-2',seat:2,team:1}
] as const;

it('starts all eight arrangements and schedules each beat once across frozen views', () => {
  expect(liftStageMusic).toHaveLength(8);
  for (let stage=1; stage<=8; stage++) {
    const view = initLift(roster,{stage},false,null);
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
