import type { Frame } from './assets';
import { describe, expect, it } from 'vitest';
import { counterDepth, heldBadgeY, ITEM_PRESENTATION } from './cook-drawing';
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
it('TR-034 packed hands keep every held item clear of the badge after cue-band moves', async () => {
  const {readFileSync}=await import('node:fs');
  const {markerPosition,intersects}=await import('./station-cue');
  const {MARKER_OUTER_RADIUS}=await import('./panels');
  const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as {atlases:{set:string;frames:Record<string,Frame>}[]};
  const bodies=manifest.atlases.filter(a=>a.set==='tabao-rush-cook-body').flatMap(a=>Object.entries(a.frames)).filter(([id])=>/^carry-walk-[a-z]+-\d+$/.test(id));
  const items=manifest.atlases.filter(a=>a.set==='tabao-rush-items').flatMap(a=>Object.values(a.frames));
  expect(bodies.length).toBeGreaterThanOrEqual(64);expect(items.length).toBeGreaterThan(0);
  for(const [,body] of bodies)for(const item of items){
    const hand=body.anchors.hands,root=body.anchors.root;if(!hand||!root)throw new Error('Missing packed socket');
    const fit=Math.min(ITEM_PRESENTATION.width/item.rect[2],ITEM_PRESENTATION.heldHeight/item.rect[3]);
    const width=item.rect[2]*fit,height=item.rect[3]*fit;
    const box={x:hand[0]-root[0]-width/2,y:hand[1]-root[1]-height/2,width,height};
    for(const band of [-Infinity,-200,-100,0,Infinity]){
      const y=heldBadgeY(markerPosition(-116.5,band),box.y,MARKER_OUTER_RADIUS);
      expect(box.y-(y+MARKER_OUTER_RADIUS)).toBeGreaterThanOrEqual(8-1e-10);
      expect(intersects(box,{x:-MARKER_OUTER_RADIUS,y:y-MARKER_OUTER_RADIUS,width:2*MARKER_OUTER_RADIUS,height:2*MARKER_OUTER_RADIUS})).toBe(false);
    }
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
