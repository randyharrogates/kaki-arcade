import { describe, expect, it } from 'vitest';
import { counterDepth, ITEM_PRESENTATION, occludingAppliance } from './cook-drawing';
import { projectY } from './model';

describe('TR-035 floor-contact depth', () => {
  it('occludes a cook north of the counter and stays behind a cook south of it', () => {
    for(const height of [5,7,9])for(const row of [1,2,3]){
      expect(projectY(row-0.2,height)*10+0.3).toBeLessThan(counterDepth(row,height));
      expect(projectY(row+1.2,height)*10).toBeGreaterThan(counterDepth(row,height));
      expect(counterDepth(row,height)).toBe(projectY(row,height)*10);
    }
  });
});
it('TR-041 keeps the Timber cooker visible and preserves other tall appliance silhouettes', () => {
  expect(occludingAppliance('rice', 'tabao-rush-level-kopitiam-first-shift')).toBe(false);
  expect(occludingAppliance('rice', 'tabao-rush-level-hawker-wok-line')).toBe(true);
  expect(occludingAppliance('wok', 'tabao-rush-level-hawker-wok-line')).toBe(true);
});
it('TR-041/TR-042 D-453 fixes option A presentation dimensions', () => {
  expect(ITEM_PRESENTATION).toEqual({width:89,height:55,heldHeight:89});
});
it('TR-035 reuses the bake pixels and prepares one ordered view per solid tile', async () => {
  const { Texture, TextureSource } = await import('pixi.js');
  const { counterOccluders } = await import('./cook-drawing');
  const { ROUND_LEVEL } = await import('../src/levels/round');
  const source = new TextureSource({width:1920,height:1080});
  const texture = new Texture({source});
  const fronts = counterOccluders(ROUND_LEVEL,{texture,divisor:1,frame:{rect:[0,0,1920,1080],trim:[0,0],sourceSize:[1920,1080],anchor:[0,0],anchors:{},metadata:{}}});
  const tiles=ROUND_LEVEL.tiles.flatMap((tile,index)=>tile.kind==='counter'||tile.kind==='station'?[index]:[]);
  expect(fronts).toHaveLength(tiles.length);
  for(const [i,front] of fronts.entries()){
    const tile=tiles[i];if(tile===undefined)throw new Error('Missing fixture');
    expect(front.texture.source).toBe(source);
    expect(front.zIndex).toBe(counterDepth(Math.floor(tile/ROUND_LEVEL.width),ROUND_LEVEL.height));
    expect(front.x).toBe(960+(tile%ROUND_LEVEL.width-ROUND_LEVEL.width/2)*120);
    expect(front.texture.frame.width).toBe(120);
    front.texture.destroy();
  }
  texture.destroy(true);
});

it('TR-035 orders every approach to perimeter and divider tiles in both cameras, including cook 5 edge ties', async () => {
  const { cookDepth } = await import('./cook-drawing');
  const { roundLevel } = await import('../src/levels/round');
  const { versusProjectY } = await import('./versus-model');
  for (const level of [roundLevel(), roundLevel({versus:true})]) {
    for (const camera of [projectY, versusProjectY]) {
      for (const [tile, entry] of level.tiles.entries()) {
        if (entry.kind !== 'counter' && entry.kind !== 'station') continue;
        const row = Math.floor(tile / level.width);
        const {counterOccluders}=await import('./cook-drawing');
        const {Texture,TextureSource}=await import('pixi.js');
        const texture=new Texture({source:new TextureSource({width:1920,height:1080})});
        const fronts=counterOccluders(level,{texture,frame:{rect:[0,0,1920,1080],trim:[0,0],sourceSize:[1920,1080],anchor:[0,0],anchors:{},metadata:{}}});
        const solid=level.tiles.flatMap((t,i)=>t.kind==='counter'||t.kind==='station'?[i]:[]);
        const crop=fronts[solid.indexOf(tile)];if(!crop)throw new Error('Missing crop');
        const front=crop.zIndex+(camera(0,level.height)-projectY(0,level.height))*10;
        for(const crop of fronts)crop.texture.destroy();texture.destroy(true);
        // North, west/east at mid-row, exact south edge (showcase cook 5), south.
        for (const [y, hidden] of [[row-0.2,true],[row+0.5,false],[row+1,false],[row+1.2,false]] as const) {
          for (let part=0;part<4;part++) {
            expect(cookDepth(camera(y,level.height),part)<front).toBe(hidden);
          }
        }
      }
    }
  }
});

it('TR-034/TR-035 sorts row plaques and ground flights independently of elevated art', async()=>{
  const {plaqueDepth,cookDepth,flightDepth,flightScale}=await import('./cook-drawing');
  for(const shift of [0,144]){
    const plaque=plaqueDepth(2,7,shift),south=(projectY(3.2,7)+shift)*10;
    expect(south+0.4).toBeGreaterThan(plaque);
    expect(cookDepth(projectY(2.5,7)+shift,3)).toBeLessThan(plaque);
    const crop=counterDepth(2,7)+shift*10;
    expect(flightDepth(crop/10-1,crop)).toBe(crop+0.5);
    expect(flightDepth(south/10,crop)).toBe(south);
    expect(flightDepth(south/10)).toBe(south);
  }
  expect(flightScale(2,1)).toBe(2);expect(flightScale(2,0)).toBe(1);
  expect(flightScale(2,.5)).toBe(1.25);
});

it('TR-010/TR-035 flames sort with their station between northern and southern cooks', async () => {
  const { fireDepth, cookDepth } = await import('./cook-drawing');
  const { versusProjectY } = await import('./versus-model');
  for(const camera of [projectY,versusProjectY]) for (const height of [5,7,9]) for (const row of [0,1,3]) {
    const depth = fireDepth(camera(row,height));
    expect(depth).toBeGreaterThan(camera(row,height)*10);
    expect(depth).toBeGreaterThan(cookDepth(camera(row-0.2,height),3));
    expect(depth).toBeLessThan(cookDepth(camera(row+1.2,height),0));
  }
});
