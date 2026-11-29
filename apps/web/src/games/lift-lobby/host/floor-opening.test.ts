import {expect,it} from 'vitest';
import {primitive} from './live-mesh';
import {cutFloorOpening} from './floor-opening';
import {getStage} from '../src/stages';
import {fallHazard} from '../src/falls';
import {makeStageFixtures} from './stage-fixtures';
import type {Queue} from './gpu';

it('subtracts the hole from broad floor triangles even when all original corners miss it',()=>{
  const normal=[0,0,1] as const;
  const quad=primitive([[[0,0,0],normal],[[4,0,0],normal],[[4,4,0],normal],[[0,4,0],normal]],[0,1,2,0,2,3]);
  const mesh=cutFloorOpening(quad,{x:.5,y:1.5,w:1,h:1,tag:'maintenance-pit'});
  const data=new DataView(mesh.vertices.buffer,mesh.vertices.byteOffset,mesh.vertices.byteLength);
  const xy=(index:number|undefined)=>{
    if(index===undefined)throw Error('Incomplete floor triangle');
    return {x:data.getInt16(index*12,true)/512,y:data.getInt16(index*12+2,true)/512};
  };
  let area=0;
  for(let i=0;i<mesh.indices.length;i+=3) {
    const a=xy(mesh.indices[i]),b=xy(mesh.indices[i+1]),c=xy(mesh.indices[i+2]);
    const signedArea=((b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y))/2;
    expect(signedArea).toBeGreaterThanOrEqual(0);
    area+=signedArea;
    expect([a,b,c].every(p=>p.x<=.5)||[a,b,c].every(p=>p.x>=1.5)
      ||[a,b,c].every(p=>p.y<=1.5)||[a,b,c].every(p=>p.y>=2.5)).toBe(true);
  }
  expect(area).toBeCloseTo(15,6);
});

it.each([7,8])('builds the bottom and below-ground faces at the gameplay drop depth on job %i',id=>{
  const stage=getStage(id),hazard=fallHazard(stage),q:Queue=new Map();
  makeStageFixtures(q,new Map(),stage);
  const fixed=q.get('route-block');
  if(!fixed || !hazard)throw Error('Missing fall geometry');
  const z=Array.from({length:fixed.count},(_,i)=>fixed.data[i*20+14]??0);
  expect(Math.min(...z)).toBeCloseTo(-hazard.depth-.04);
  expect(new Set(z.filter(h=>h<0)).size).toBeGreaterThan(3);
});
