import {readFileSync} from 'node:fs';
import {expect,it} from 'vitest';
import {Texture} from 'pixi.js';
import type {AssetManifest} from '../../../tools/assets/manifest';
import type {Frame,Packed} from './assets';
import {stationLayers} from './station-art';
import {RECIPE_LABELS} from './view-model';
const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as AssetManifest;
const frames=new Map(manifest.atlases.flatMap(atlas=>Object.entries(atlas.frames)));
const cooking=['empty','working','done','burnt'];
const reachable:Record<string,string[]>={wok:cooking,pot:cooking,grill:cooking,rice:cooking,chop:['empty','working','done'],drinks:['empty','working','done'],sink:['empty','working','done'],plating:['empty','working','done'],bin:['empty'],serving:['empty'],'dish-rack':['empty'],'return-counter':['empty']};
for(const [kind,states] of Object.entries(reachable))it(`TR-030/TR-031 ${kind} maps every reachable state to packed art`,()=>{
  const frame=frames.get(`station-${kind}`) as Frame;
  expect(frame).toBeDefined();const body:Packed={frame,texture:Texture.EMPTY};
  for(const status of states){const layers=stationLayers(body,status,false);for(const id of layers)expect(frames.has(id),id).toBe(true);}
  if(!['serving','dish-rack','return-counter'].includes(kind))for(const id of stationLayers(body,'empty',true))expect(frames.has(id),id).toBe(true);
  expect(()=>stationLayers(body,'unknown',false)).toThrow('Unsupported station state');
});
it('TR-001 cards show ordered processes and the container last, at most four packed glyphs',()=>{
  const expected:Record<string,string[]>={
    'chicken-rice':['rice','chop','chop','plate'],'char-kway-teow':['chop','wok','plate'],satay:['chop','grill','chop','plate'],laksa:['pot','pot','bowl'],rojak:['chop','mix','plate'],'kaya-toast':['grill','spread','drinks','plate'],'kopi-teh':['drinks','cup'],
  };
  for(const [dish,steps] of Object.entries(expected)){
    const icons=RECIPE_LABELS.get(dish)?.icons;expect(icons).toEqual(steps.map(step=>`step-${step}`));expect(icons?.length).toBeLessThanOrEqual(4);for(const id of icons ?? [])expect(frames.has(id),id).toBe(true);
  }
});
