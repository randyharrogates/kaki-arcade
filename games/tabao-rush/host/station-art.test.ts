import {readFileSync} from 'node:fs';
import {expect,it} from 'vitest';
import {Texture} from 'pixi.js';
import type {AssetManifest} from '../../../tools/assets/manifest';
import type {Frame,Packed} from './assets';
import {stationLayers} from './station-art';
import {RECIPE_LABELS} from './view-model';
const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as AssetManifest;
const frames=new Map<string,Frame>(manifest.atlases.flatMap(atlas=>Object.entries(atlas.frames)));
const statuses=['empty','working','done','burnt'];
const safe=new Set(['serving','dish-rack','return-counter']);
// Ingredient crates are supplies, excluded by prepareStations, and have no status layers.
const bodies=[...frames.values()].filter(frame=>frame.metadata.stateLayers&&frame.metadata.stationKind!=='ingredient-crate');
for(const frame of bodies)it(`TR-030/TR-031 ${String(frame.metadata.stationKind)} maps every rules status to packed art`,()=>{
  const body:Packed={frame,texture:Texture.EMPTY};
  const states=frame.metadata.stateLayers??{};
  for(const status of statuses){
    const artState=status==='burnt'?'burning':status;
    const layers=stationLayers(body,status,false);
    expect(layers).toEqual(states[artState]??states.empty);
    for(const id of layers)expect(frames.has(id),id).toBe(true);
  }
  if(!safe.has(String(frame.metadata.stationKind)))for(const status of [...statuses,'fire']){
    const layers=stationLayers(body,status,true);
    expect(layers).toEqual(states['on-fire']);
    for(const id of layers)expect(frames.has(id),id).toBe(true);
  }
  if(states['on-fire'])expect(stationLayers(body,'fire',false)).toEqual(states['on-fire']);
  expect(()=>stationLayers(body,'unknown',false)).toThrow('Unsupported station state');
});
it('TR-030/TR-031 rejects missing station art after status mapping',()=>{
  const frame=frames.get('station-serving');
  if(!frame)throw new Error('Missing serving fixture');
  const body:Packed={frame:{...frame,metadata:{...frame.metadata,stationKind:'unknown',stateLayers:{}}},texture:Texture.EMPTY};
  for(const status of [...statuses,'fire'])expect(()=>stationLayers(body,status,false)).toThrow('Unsupported station state: unknown');
  expect(()=>stationLayers({frame,texture:Texture.EMPTY},'empty',true)).toThrow('Unsupported station state');
});
it('TR-001 TR-003 TR-041 D-391 cards show every finished part without merging',()=>{
  const expected:Record<string,string[]>={
    'chicken-rice':['portion-rice-cooked','portion-chicken-chopped','portion-cucumber-chopped','step-plate'],
    'char-kway-teow':['portion-kway-teow-cooked','step-plate'],
    satay:['portion-satay-cooked','portion-cucumber-chopped','step-plate'],
    laksa:['portion-laksa-broth-cooked','portion-noodles-cooked','step-bowl'],
    rojak:['portion-pineapple-chopped','portion-turnip-chopped','portion-cucumber-chopped','step-mix'],
    'kaya-toast':['portion-bread-spread','portion-kopi-cooked','step-plate'],
    'kopi-teh':['portion-kopi-cooked'],
  };
  expect([...RECIPE_LABELS.keys()].sort()).toEqual(Object.keys(expected).sort());
  for(const [dish,row] of Object.entries(expected)){
    const icons=RECIPE_LABELS.get(dish)?.icons;expect(icons).toEqual(row);expect(icons?.length).toBeLessThanOrEqual(4);for(const id of icons ?? [])expect(frames.has(id),id).toBe(true);
  }
});

import { STATION_KINDS, validateStationArt } from './station-art';
import type { Assets, Animation } from './assets';
function stationAssets():Assets {
  return {frames:new Map([...frames].map(([id,frame])=>[id,{frame,texture:Texture.EMPTY}])),animations:new Map(manifest.sets['tabao-rush-stations']?.animations.map(animation=>[`tabao-rush-stations:${animation.action}`,animation as Animation])),divisor:1,portraits:new Map(),destroy(){/* Test textures are shared. */}};
}
it('TR-030 validates the complete packed station set',()=>{expect(()=> { validateStationArt(stationAssets()); }).not.toThrow();});
it.each(STATION_KINDS)('TR-030 requires %s body and stateLayers',kind=>{
  const assets=stationAssets(),id=`station-${kind}`,body=assets.frames.get(id);if(!body)throw new Error(id);
  assets.frames.delete(id);expect(()=> { validateStationArt(assets); }).toThrow('Missing station body states');
  const metadata={...body.frame.metadata};
  delete metadata.stateLayers;
  assets.frames.set(id,{...body,frame:{...body.frame,metadata}});
  expect(()=> { validateStationArt(assets); }).toThrow('Missing station body states');
});
it.each(Array.from({length:8},(_,i)=>i))('TR-030 requires progress frame %i',i=>{
  const assets=stationAssets();assets.frames.delete(`station-progress-${String(i)}`);expect(()=> { validateStationArt(assets); }).toThrow('Missing station progress');
});
it('TR-031 requires the manifest smoke animation and every referenced frame',()=>{
  const assets=stationAssets(),animation=assets.animations.get('tabao-rush-stations:smoke');
  assets.animations.clear();expect(()=> { validateStationArt(assets); }).toThrow('Missing station smoke animation');
  for(const id of animation?.frames ?? []){const assets=stationAssets();assets.frames.delete(id);expect(()=> { validateStationArt(assets); }).toThrow('Missing station smoke');}
  const invalid=stationAssets(),first=animation?.frames?.[0],frame=first?invalid.frames.get(first):undefined;
  if(!first||!frame)throw new Error('Missing smoke fixture');
  invalid.frames.set(first,{...frame,frame:{...frame.frame,metadata:{...frame.frame.metadata,reducedMotionFrame:'missing'}}});
  expect(()=> { validateStationArt(invalid); }).toThrow('Missing reduced station smoke');
});
