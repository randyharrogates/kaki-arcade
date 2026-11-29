import { expect, it } from 'vitest';
import { decodeMesh } from './live-mesh';
import { add, clearQueue } from './gpu';
import type { Queue } from './gpu';
import { roomRasterWidth } from './scene';
import { makeTransforms, roomCamera } from './transforms';

it('decodes Blender vertex records and rejects truncated or out-of-range triangle data',()=>{
  const data=new ArrayBuffer(60);
  const header=new Uint32Array(data,0,3);
  header.set([827149388,3,3]);
  const indices=new Uint32Array(data,48,3);indices.set([0,1,2]);
  const mesh=decodeMesh(data);
  expect(mesh.vertices.byteLength).toBe(36);
  expect([...mesh.indices]).toEqual([0,1,2]);
  indices[1]=3;
  expect(()=>decodeMesh(data)).toThrow('triangle index');
  expect(()=>decodeMesh(data.slice(0,56))).toThrow('Invalid Lift Lobby mesh');
});
it('copies instance transforms independently and recycles the same batch between frames',()=>{
  const q:Queue=new Map(),{pose}=makeTransforms();
  add(q,'boot',pose({x:2,y:0,z:0}));
  add(q,'boot',pose({x:5,y:0,z:.42}));
  const batch=q.get('boot');
  if(!batch) throw Error('Missing boot instance');
  expect(batch.data[12]).toBe(2);
  expect(batch.data[32]).toBe(5);
  expect(batch.data[34]).toBeCloseTo(.42);
  const storage=batch.data;
  clearQueue(q);
  add(q,'boot',pose({x:7,y:0,z:0}));
  expect(batch.count).toBe(1);
  expect(batch.data).toBe(storage);
  expect(batch.data[12]).toBe(7);
});
it('projects height onto screen and depth and changes the visible sides after orbiting',()=>{
  const front=roomCamera(0),side=roomCamera(Math.PI/2);
  expect(front.matrix[9]).toBeGreaterThan(0);
  expect(front.matrix[10]).toBeLessThan(0);
  expect(front.matrix[0]).toBeGreaterThan(0);
  expect(side.matrix[0]).toBeCloseTo(0);
  expect(side.matrix[4]).toBeCloseTo(-(front.matrix[0]??NaN));
});

it('renders each pane at its displayed physical resolution up to native 4K or half resolution on a lower-detail TV',()=>{
  expect(roomRasterWidth(933,525,1,false)).toBe(944);
  expect(roomRasterWidth(933,525,2,false)).toBe(1872);
  expect(roomRasterWidth(1920,1080,1,false)).toBe(1920);
  expect(roomRasterWidth(3840,2160,1,false)).toBe(3840);
  expect(roomRasterWidth(1920,1080,2,false)).toBe(3840);
  expect(roomRasterWidth(3840,2160,1,true)).toBe(1920);
  expect(roomRasterWidth(1920,1080,1,true)).toBe(960);
  expect(roomRasterWidth(933,525,1,true)).toBe(800);
  expect(roomRasterWidth(1400,360,1,false)).toBe(640);
  expect(roomRasterWidth(0,0,1,false)).toBe(1920);
});
