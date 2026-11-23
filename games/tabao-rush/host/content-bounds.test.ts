import { LEVELS, ARENAS, FULL_KITCHEN } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { adaptiveCorner, intersects } from '../../../apps/web/src/room-code-layout';
import { CARD_LAYOUT } from './panels';
import { GOLD_BOX, orderX, VERSUS_CARD_WIDTH } from './versus-model';
import { TILE, DEPTH, projectY } from './model';
import { versusProjectY } from './versus-model';
import { cueLayout } from './station-cue';
import { PULSE_SCALE } from '../../../packages/ui/src/motion-tokens';
import { ROUTE_CARD } from './text';
import { space } from '../../../packages/ui/src/scale';
import { expect, it, vi } from 'vitest';
import { tvTopReservations, kitchenFit, contentSelectors, measureContentBounds, wokContentBounds, rasterContentBounds, hudContentBounds } from './content-bounds';
for (const selector of contentSelectors.split(', ')) it(`PLAT-034 measures ${selector} in board coordinates`, () => {
  const element = { closest: vi.fn<(selector: string) => object | null>(() => null), getBoundingClientRect: () => ({ x: 200, y: 100, width: 80, height: 40 }) };
  const root = { querySelectorAll: (selectors: string) => selectors.includes(selector) ? [element] : [] } as unknown as ParentNode;
  expect(measureContentBounds(root, 1280, 720)).toEqual([{ x: 300, y: 150, width: 120, height: 60 }]);
  expect(element.closest).toHaveBeenCalledWith('[inert], [hidden]');
  element.closest.mockReturnValue({});
  expect(measureContentBounds(root, 1280, 720)).toEqual([]);
  element.closest.mockReturnValue(null);
  element.getBoundingClientRect = () => ({ x: 0, y: 0, width: 0, height: 0 });
  expect(measureContentBounds(root, 1280, 720)).toEqual([]);
});

it('PLAT-034 picker suppresses raster measurement; tutorial and kitchen include it unchanged', () => {
  const raster = vi.fn(() => [{ x: 360, y: 98, width: 1200, height: 728 }, { x: 55, y: 34, width: 960, height: 21 }]);
  let picking = true;
  const root = { querySelectorAll: () => [], querySelector: () => picking ? {} : null } as unknown as ParentNode;
  expect(wokContentBounds(root, 1920, 1080, raster)).toEqual([]);
  expect(raster).not.toHaveBeenCalled();
  picking = false;
  expect(wokContentBounds(root, 1920, 1080, raster)).toEqual(raster.mock.results[0]?.value);
  expect(raster).toHaveBeenCalledTimes(1);
});

it('PLAT-034 raster provider preserves legacy visible children, complete floor and diagnostic bounds', () => {
  const box = { x: 100, y: 200, width: 30, height: 40 };
  const child = { visible: true, alpha: 1, getBounds: () => box };
  const background = { ...child };
  const children = [background, child, { ...child, visible: false }, { ...child, alpha: 0 }];
  const floor = { x: 360, y: 98, width: 1200, height: 728 };
  const legacy = children.filter(c => c !== background && c.visible && c.alpha > 0).map(c => ({ ...c.getBounds() }));
  legacy.push(floor, { x: 55, y: 34, width: 960, height: 21 });
  expect(rasterContentBounds(children, background, floor)).toEqual(legacy);
});

it('PLAT-034 excludes plaque textures already inside the kitchen rectangle',()=>{
  const getBounds=vi.fn(()=>({x:0,y:0,width:1920,height:1080}));
  const background={visible:true,alpha:1,getBounds};
  const plaque={visible:true,alpha:1,getBounds};
  const floor={x:300,y:202,width:1320,height:624};
  const boxes=rasterContentBounds([background,plaque],background,floor,[plaque]);
  expect(getBounds).not.toHaveBeenCalled();
  expect(boxes).toContain(floor);
  expect(boxes.some(box=>box.width===1920&&box.height===1080)).toBe(false);
});

it('PLAT-034 picker includes left heading and hint, rail and Team size', () => {
  for (const part of ['h1','.tr-cook-hint','.tr-cook-rail','.tr-cook-team']) expect(contentSelectors.split(', ')).toContain(`.tr-cook-picker:not([hidden]) ${part}`);
});

it('TR-058 PLAT-034 publishes separate score chips rather than the HUD enclosing rectangle',()=>{
  const leaf=(x:number,y:number,width:number,height:number)=>({visible:true,alpha:1,getBounds:()=>({x,y,width,height})});
  const red=leaf(55,55,377,89),blue=leaf(1488,55,377,89),clock=leaf(900,923,120,102);
  const hud={...leaf(55,55,1810,970),children:[red,blue,clock]};
  const background=leaf(0,0,1920,1080);
  const boxes=rasterContentBounds([hud,background],background,{x:300,y:300,width:1320,height:500});
  for(const child of [red,blue,clock])expect(boxes).toContainEqual(child.getBounds());
  expect(boxes).not.toContainEqual(hud.getBounds());
  hud.visible=false;
  expect(rasterContentBounds([hud],background,{x:300,y:300,width:1320,height:500})).not.toContainEqual(red.getBounds());
});

it('TR-058 PLAT-034 reserves both complete order rows, clock and full score chips before any orders arrive',()=>{
  const boxes=hudContentBounds(true,CARD_LAYOUT,[377,377,377]);
  expect(boxes).toEqual([
    {x:55,y:881,width:772,height:144},{x:1093,y:881,width:772,height:144},
    {x:848,y:923,width:224,height:102},
    {x:55,y:55,width:377,height:89},{x:1488,y:55,width:377,height:89},
  ]);
  const obstacles=[...boxes,{x:180,y:165,width:1560,height:708},{x:55,y:34,width:960,height:21}];
  const placement=adaptiveCorner(obstacles);
  expect(placement).toMatchObject({compact:true,fallback:false,rect:{x:848,y:55,width:301,height:89}});
  for(const box of obstacles) expect(intersects(placement.rect,box)).toBe(false);
  for(const kitchen of [0,1]) for(let index=0;index<5;index++) {
    const slot={x:orderX(true,kitchen,index),y:CARD_LAYOUT.y,width:VERSUS_CARD_WIDTH,height:CARD_LAYOUT.height};
    expect(boxes.some(box=>box.x<=slot.x&&box.x+box.width>=slot.x+slot.width&&box.y===slot.y&&box.height===slot.height)).toBe(true);
    expect(placement.rect.y+placement.rect.height+space[21]).toBeLessThanOrEqual(slot.y);
  }
  expect(1488-placement.rect.x-placement.rect.width).toBeGreaterThanOrEqual(space[21]);
  expect(placement.rect.x-(55+377)).toBeGreaterThanOrEqual(space[21]);
});
it('PLAT-034 reserves all six co-op slots and the HUD without moving a clear top-right code',()=>{
  const boxes=hudContentBounds(false,CARD_LAYOUT,[377,377,377]);
  expect(boxes[0]).toEqual({x:55,y:881,width:1133,height:144});
  expect(boxes.slice(1)).toEqual([
    {x:708,y:923,width:377,height:102},{x:1098,y:923,width:377,height:102},{x:1488,y:923,width:377,height:102},
  ]);
  const floor={x:360,y:199,width:1200,height:627};
  const before=adaptiveCorner([floor,{...CARD_LAYOUT}]);
  expect(adaptiveCorner([floor,...boxes])).toEqual(before);
});

it('TR-058 PLAT-002 PLAT-034 reserves the full future gold plaque with 21px clearance only in gold arenas',()=>{
  const ordinary=hudContentBounds(true,CARD_LAYOUT,[377,377,377]);
  const boxes=hudContentBounds(true,CARD_LAYOUT,[377,377,377],true);
  expect(boxes.slice(0,-1)).toEqual(ordinary);
  expect(boxes.at(-1)).toEqual({x:822,y:34,width:276,height:131});
  expect(hudContentBounds(false,CARD_LAYOUT,[377,377,377],true)).toEqual(hudContentBounds(false,CARD_LAYOUT,[377,377,377]));
  const placement=adaptiveCorner([...boxes,{x:180,y:165,width:1560,height:708},{x:55,y:34,width:960,height:21}]);
  expect(placement).toMatchObject({compact:true,fallback:false});
  for(const box of boxes) expect(intersects(placement.rect,box)).toBe(false);
  expect(placement.rect.x+placement.rect.width+space[21]<=GOLD_BOX.x || placement.rect.x>=GOLD_BOX.x+GOLD_BOX.width+space[21] || placement.rect.y+placement.rect.height+space[21]<=GOLD_BOX.y || placement.rect.y>=GOLD_BOX.y+GOLD_BOX.height+space[21]).toBe(true);
});

it('TR-032 every kitchen including the tallest fits above the card row at both TV sizes',()=>{
  for(const definition of [...LEVELS,...ARENAS,FULL_KITCHEN]) for(const versus of [false,true]) {
    const level=compileLevel(definition),fit=kitchenFit(level.width,level.height,versus);
    for(const viewport of [1920,1280]) {
      const factor=viewport/1920,b=fit.bounds;
      const cue=cueLayout(),pivotY=(cue.plaque.y+cue.bar.y+cue.bar.height)/2;
      const northCue=pivotY+(cue.plaque.y-pivotY)*PULSE_SCALE;
      for(let tile=0;tile<level.tiles.length;tile++)if(level.tiles[tile]?.kind==='station') {
        const y=(versus?versusProjectY:projectY)(Math.floor(tile/level.width),level.height);
        expect((y+northCue)*fit.scale+fit.y,level.id).toBeGreaterThanOrEqual(b.y);
        expect((y+TILE*DEPTH)*fit.scale+fit.y,level.id).toBeLessThanOrEqual(b.y+b.height);
      }
      for(const box of tvTopReservations(versus))for(let index=0;index<4;index++) {
        const x=versus&&index>=2?1920-55-2*ROUTE_CARD.width-13+(index-2)*(ROUTE_CARD.width+13):55+index*(ROUTE_CARD.width+13);
        expect(intersects(box,{x,y:ROUTE_CARD.y,width:ROUTE_CARD.width,height:ROUTE_CARD.height})).toBe(false);
      }
      // Main renders the authored 120px tiles at scale 1 in both modes.
      expect(fit.scale,`${level.id} ${String(viewport)} ${String(versus)}`).toBeGreaterThanOrEqual(versus?1:0.95);
      for(const box of tvTopReservations(versus))expect(intersects(b,box),level.id).toBe(false);
      const obstacles=[b,...tvTopReservations(versus),{x:55,y:881,width:1810,height:199}];
      const room=adaptiveCorner(obstacles);
      expect('fallback' in room && room.fallback,level.id).toBe(false);
      for(const box of obstacles)expect(intersects(room.rect,box),level.id).toBe(false);
      expect(b.y*factor,level.id).toBeGreaterThanOrEqual((versus?102:165)*factor-1e-9);
      expect((b.y+b.height)*factor,level.id).toBeLessThanOrEqual((881-21)*factor+1e-9);
      expect(b.x*factor,level.id).toBeGreaterThanOrEqual(21*factor-1e-9);
      expect((b.x+b.width)*factor,level.id).toBeLessThanOrEqual(1899*factor+1e-9);
    }
  }
});
