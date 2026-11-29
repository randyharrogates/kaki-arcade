import {expect,it} from 'vitest';
import {getStage,STAGES} from '../src/stages';
import {requiredJobMeshes} from './artwork';
import {initLift} from '../src/rules';
import {makeLandmark} from './venue-motion';
import {prepareVenueMeshes} from './venue-mesh';
import {clearQueue,type Queue} from './gpu';
import type {Mesh} from './live-mesh';
import {stageSun} from './transforms';

const arena=initLift([{id:'p',seat:1,name:'Mover',colour:'seat-1'}],{stage:1},false,null).arenas[0];
if(!arena) throw Error('Expected a moving crew');
const room=arena;
function shot(id:number) {
  const q:Queue=new Map(),draw=makeLandmark(q,id,{x:-16,y:1.4,angle:0});
  return (tick:number,reduced:boolean)=>{
    clearQueue(q);draw(room,tick,reduced);
    return [...q].map(([mesh,batch])=>({mesh,instances:Array.from(batch.data.subarray(0,batch.count*20))}));
  };
}
it('animates every campaign workshop, freezes each for reduced motion and deterministically seeks',()=>{
  const signatures=new Set<string>();
  for(const {id} of STAGES) {
    const frame=shot(id),first=frame(0,false),later=frame(72,false);
    expect(later).not.toEqual(first);
    expect(frame(0,false)).toEqual(first);
    expect(frame(5,true)).toEqual(frame(230,true));
    signatures.add(JSON.stringify(first));
    const resources=new Map<string,Mesh>();
    prepareVenueMeshes(id,resources);
    for(const batch of later) expect(batch.mesh==='round'||batch.mesh==='block'||resources.has(batch.mesh)).toBe(true);
    for(const [key,mesh] of resources){
      expect(mesh.indices.length%3,key).toBe(0);
      expect(Math.max(...mesh.indices),key).toBeLessThan(mesh.vertices.byteLength/12);
    }
  }
  expect(signatures.size).toBe(STAGES.length);
});
it('fits ground, work surfaces and roofline in the local shadow map on opposite ends of a large site',()=>{
  const field={x:-18,y:-13,w:42,h:44},{matrix,slopeX,slopeY}=stageSun(field);
  expect(slopeX).toBeGreaterThan(0);expect(slopeY).toBeGreaterThan(0);
  for(const x of [-18,24]) for(const y of [-13,31]) for(const z of [0,6]) for(let axis=0;axis<3;axis++) {
    const n=x*(matrix[axis]??0)+y*(matrix[4+axis]??0)+z*(matrix[8+axis]??0)+(matrix[12+axis]??0);
    expect(Math.abs(n)).toBeLessThan(.99);
  }
});

it('preloads a wing-only cargo body, articulated part and wheels in both room detail settings',()=>{
  const names=requiredJobMeshes({...getStage(1),items:[{kind:'box',x:1,y:1,angle:0}],
    wingCargo:[{kind:'fan',x:-12,y:3,angle:0},{kind:'chair',x:-11,y:4,angle:0}]});
  for(const key of ['furniture-fan','furniture-fan-head','furniture-chair','caster-fork','caster-wheel']) {
    expect(names.has(key)).toBe(true);
  }
});
