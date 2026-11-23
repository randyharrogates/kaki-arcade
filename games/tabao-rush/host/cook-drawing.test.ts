import { describe, expect, it } from 'vitest';
import { counterDepth, heldItemY, ITEM_PRESENTATION } from './cook-drawing';
import { projectY } from './model';

describe('TR-035 floor-contact depth', () => {
  it('occludes a cook north of the counter and stays behind a cook south of it', () => {
    for(const height of [5,7,9])for(const row of [1,2,3]){
      expect(projectY(row-0.2,height)*10+0.3).toBeLessThan(counterDepth(row,height));
      expect(projectY(row+1.2,height)*10).toBeGreaterThan(counterDepth(row,height));
      expect(counterDepth(row,height)).toBe(projectY(row+1,height)*10);
    }
  });
});
it('TR-034 clears the head by 8 px regardless of sprite trim or facing', () => {
  for(const root of [144,540,826])for(const headTop of [-120,-89,-55])for(const bottom of [-21,0,34]){
    expect(heldItemY(root,headTop,bottom)+bottom).toBe(root+Math.min(headTop,-144)-8);
  }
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
        const front = camera(row + 1, level.height) * 10;
        // North, west/east at mid-row, exact south edge (showcase cook 5), south.
        for (const [y, hidden] of [[row-0.2,true],[row+0.5,true],[row+1,true],[row+1.2,false]] as const) {
          for (let part=0;part<4;part++) {
            expect(cookDepth(camera(y,level.height),part)<front).toBe(hidden);
          }
        }
      }
    }
  }
});
