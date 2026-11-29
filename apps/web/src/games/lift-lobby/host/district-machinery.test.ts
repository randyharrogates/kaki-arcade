import {describe,expect,it} from 'vitest';
import {districtFor} from '../src/districts';
import {initLift} from '../src/rules';
import {getStage,STAGES} from '../src/stages';
import type {Arena} from '../src/types';
import {makeDistrictMachinery} from './district-machinery';
import {clearQueue,type Queue} from './gpu';
import {prepareVenueMeshes} from './venue-mesh';
import type {Mesh} from './live-mesh';

function setup(id:number) {
  const stage=getStage(id);
  const arena=initLift([{id:'p',seat:1,name:'Mover',colour:'seat-1'}],{stage:id},false,null).arenas[0];
  if(!arena)throw Error('Missing test arena');
  const scenery:Queue=new Map(),motion:Queue=new Map(),render=makeDistrictMachinery(scenery,motion,stage);
  const shot=(state:Arena,tick:number,reduced=false)=>{
    clearQueue(motion);render(state,tick,reduced);
    return Array.from(motion.values()).flatMap(batch=>Array.from({length:batch.count},(_,i)=>
      Array.from(batch.data.subarray(i*20,i*20+20))));
  };
  return {stage,arena,scenery,motion,shot};
}

describe('district machinery on the live stage',()=>{
  it('retains installed equipment at dispatch after the bonus is collected on all ten stages',()=>{
    for(const {id} of STAGES) {
      const {stage,arena,scenery,shot,motion}=setup(id),{exit}=districtFor(stage);
      const delivered={...arena,districtMachine:{step:3,travel:180,changedAt:0,claimed:true}};
      const finished=shot(delivered,180);
      expect(finished.some(m=>Math.hypot((m[12]??0)-exit.x,(m[13]??0)-exit.y)<1.7),stage.name).toBe(true);
      expect(shot(delivered,200,true)).toEqual(finished);
      const generated=new Map<string,Mesh>();prepareVenueMeshes(id,generated);
      expect(scenery.has('route-block')).toBe(true);
      for(const key of motion.keys())
        expect(key==='block'||key==='round'||generated.has(key)).toBe(true);
    }
  });
  it.each([1,2,4,7,9])('idles job %s without changing the reduced-motion view',id=>{
    const {arena,shot}=setup(id);
    expect(shot(arena,30)).not.toEqual(shot(arena,55));
    expect(shot(arena,30,true)).toEqual(shot(arena,55,true));
  });
  it('keeps the sorting sack off a real parcel after dispatch releases it for pickup',()=>{
    const {arena,shot,motion}=setup(3);
    const districtMachine={step:2,travel:180,changedAt:30};
    shot({...arena,districtMachine},181);
    const before=motion.get('round')?.count??0;
    shot({...arena,districtMachine:{...districtMachine,startedWithFreight:true}},181);
    expect(motion.get('round')?.count).toBe(before-1);
  });
  it('mounts the laundry carrier underneath the real freight and connects it to the overhead trolley',()=>{
    const {stage,arena,shot}=setup(1),{work,exit}=districtFor(stage);
    const snapshot=shot({...arena,districtMachine:{step:2,travel:90,changedAt:30,freight:0}},100);
    const x=(work.x+exit.x)/2,y=(work.y+exit.y)/2;
    const atLoad=snapshot.filter(m=>Math.hypot((m[12]??0)-x,(m[13]??0)-y)<1.02);
    expect(atLoad.some(m=>(m[14]??2)<.055)).toBe(true);
    expect(atLoad.some(m=>(m[14]??0)>2)).toBe(true);
    expect(atLoad.filter(m=>(m[14]??0)>1 && (m[14]??2)<1.15)).toHaveLength(4);
  });
});
