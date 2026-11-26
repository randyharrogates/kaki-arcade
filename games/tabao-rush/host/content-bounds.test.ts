import { TV_PRIMARY_WIDTH } from '../../../packages/ui/src/index';
import { LEVELS, ARENAS, FULL_KITCHEN } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { adaptiveCorner, intersects } from '../../../apps/web/src/room-code-layout';
import { panelContentReservations } from './panels';
import { TILE, DEPTH, projectY } from './model';
import { versusProjectY } from './versus-model';
import { cueLayout } from './station-cue';
import { PULSE_SCALE } from '../../../packages/ui/src/motion-tokens';
import { cardLayout, cardPosition, scorePopPlacement, coopNoticeSlot, sideNoticeSlot, roomSlot } from './card-layout';
import { expect, it, vi } from 'vitest';
import { tutorialKitchenFit, tvTopReservations, kitchenDrawnBounds, kitchenFit, contentSelectors, measureContentBounds, wokContentBounds, rasterContentBounds } from './content-bounds';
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

it.each([false,true])('TR-032 actual card, HUD, team, gold and badge reservations keep the 55px safe margin (%s)',versus=>{
  const boxes=panelContentReservations(versus,true);
  for(const b of boxes){expect(b.x).toBeGreaterThanOrEqual(55);expect(b.y).toBeGreaterThanOrEqual(55);expect(b.x+b.width).toBeLessThanOrEqual(1865);expect(b.y+b.height).toBeLessThanOrEqual(1025);}
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];if(a&&b)expect(intersects(a,b)).toBe(false);}
  const card=cardLayout(versus);expect(boxes).toContainEqual({x:card.x,y:card.y,width:card.count*card.width+(card.count-1)*card.gap,height:card.height});
});

it('TR-032 every kitchen including the tallest fits above the card row in board coordinates',()=>{
  const scales:number[]=[];
  for(const definition of [...LEVELS,...ARENAS,FULL_KITCHEN]) for(const versus of [false,true]) {
    const level=compileLevel(definition),fit=kitchenFit(level.width,level.height,versus);
    const card=cardLayout(versus,fit.sideHud);
    {
      for(const viewport of [1920,1280]) {
      const factor=viewport/1920,b=fit.bounds;
      const cue=cueLayout(),pivotY=(cue.plaque.y+cue.bar.y+cue.bar.height)/2;
      const northCue=pivotY+(cue.plaque.y-pivotY)*PULSE_SCALE;
      for(let tile=0;tile<level.tiles.length;tile++)if(level.tiles[tile]?.kind==='station') {
        const y=(versus?versusProjectY:projectY)(Math.floor(tile/level.width),level.height);
        expect((y+northCue)*fit.scale+fit.y,level.id).toBeGreaterThanOrEqual(b.y);
        expect((y+TILE*DEPTH)*fit.scale+fit.y,level.id).toBeLessThanOrEqual(b.y+b.height);
      }
      for(const box of tvTopReservations(versus,fit.sideHud))for(let index=0;index<(versus?2:3);index++) {
        const x=cardPosition(versus,versus?index:0,versus?0:index);
        expect(intersects(box,{x,y:card.y,width:card.width,height:card.height})).toBe(false);
      }
      // D-460 preserves the kitchen scale floor with two complete chip rows.
      scales.push(fit.scale);expect(fit.scale).toBeGreaterThanOrEqual(versus?0.96:0.94);
      for(const box of tvTopReservations(versus,fit.sideHud))expect(intersects(b,box),level.id).toBe(false);
      const obstacles=[b,...tvTopReservations(versus,fit.sideHud),...panelContentReservations(versus,true,card.height,fit.sideHud)];
      const room=adaptiveCorner(obstacles);
      expect('fallback' in room && room.fallback,JSON.stringify({level:level.id,versus,obstacles})).toBe(false);
      for(const box of obstacles)expect(intersects(room.rect,box),level.id).toBe(false);
      expect(room.rect).toEqual(roomSlot(versus));
      // Worst case: gold, both teams, room chip and score feedback coexist.
      const simultaneous=[b,...panelContentReservations(versus,true,card.height,fit.sideHud),room.rect,...(versus?[]:[fit.sideHud ? sideNoticeSlot : coopNoticeSlot]),...(versus?[0,1]:[0]).map(team=>scorePopPlacement(versus,team))];
      const scaled=simultaneous.map(box=>({x:box.x*factor,y:box.y*factor,width:box.width*factor,height:box.height*factor}));
      for(let i=0;i<scaled.length;i++)for(let j=i+1;j<scaled.length;j++){const a=scaled[i],b=scaled[j];if(a&&b)expect(intersects(a,b),`${level.id} ${String(viewport)} simultaneous ${String(i)}/${String(j)}`).toBe(false);}

      for(const team of versus?[0,1]:[0]) {
        const pop=scorePopPlacement(versus,team);
        for(const box of [...obstacles,room.rect])expect(intersects(pop,box),level.id+' pop').toBe(false);
      }
      expect(b.y*factor,level.id).toBeGreaterThanOrEqual(60*factor-1e-9);
      expect((b.y+b.height)*factor,level.id).toBeLessThanOrEqual((card.y-5)*factor+1e-9);
      expect(b.x*factor,level.id).toBeGreaterThanOrEqual(55*factor-1e-9);
      expect((b.x+b.width)*factor,level.id).toBeLessThanOrEqual(1865*factor+1e-9);
    }}
  }
  expect(Math.min(...scales)).toBeGreaterThanOrEqual(0.94);
});


it('PLAT-034 D-472 tutorial clears the complete north wall and rail', () => {
  const source = kitchenDrawnBounds(8, 6);
  const kitchen = tutorialKitchenFit(source).bounds;
  const rail = { x: 1208, y: 55, width: 657, height: 970 };
  const obstacles = [kitchen, rail, { x: 55, y: 34, width: 960, height: 21 }];
  const placement = adaptiveCorner(obstacles);
  expect(placement).toMatchObject({ corner: 'bottom-left', compact: false });
  for (const box of obstacles) expect(intersects(placement.rect, box)).toBe(false);
  // The former top-centre fallback covered the wall despite clearing the floor.
  expect(intersects({ x: 547, y: 55, width: 301, height: 89 }, kitchen)).toBe(true);
});

it('PLAT-034 picker to tutorial reserves the tutorial destination rather than the previous fitted kitchen', () => {
  const source = kitchenDrawnBounds(8, 6);
  const {bounds:target,scale} = tutorialKitchenFit(source);
  expect(scale).toBeGreaterThan(1.12);
  expect(target.x).toBe(55);
  expect(target.x+target.width).toBe(TV_PRIMARY_WIDTH);
  expect(target.y+target.height).toBeLessThanOrEqual(1080-55-144-5);
  expect(target).not.toEqual(kitchenFit(8, 6).bounds);
});

it('PLAT-034 incoming tutorial includes its kitchen while outgoing picker is still drawn', () => {
  const kitchen = { x: 92, y: 117.48, width: 1002, height: 721.52 };
  const rail = { x: 1208, y: 55, width: 657, height: 970 };
  const root = { querySelectorAll: () => [], querySelector: () => ({}) } as unknown as ParentNode;
  const boxes = wokContentBounds(root, 1920, 1080, () => [kitchen, rail], 'tutorial');
  expect(boxes).toContainEqual(kitchen);
  const chip = adaptiveCorner(boxes);
  expect(chip.corner).toBe('bottom-left');
  expect(intersects(chip.rect, kitchen)).toBe(false);
});

it('PLAT-034 tutorial excludes real exiting-picker boxes before hidden is set', () => {
  const picker = { closest: (selector: string) => selector === '.tr-cook-picker' ? {} : null,
    getBoundingClientRect: () => ({ x: 55, y: 55, width: 1810, height: 970 }) };
  const root = { querySelectorAll: () => [picker] } as unknown as ParentNode;
  const kitchen = { x: 92, y: 117.48, width: 1002, height: 721.52 };
  const rail = { x: 1208, y: 55, width: 657, height: 970 };
  expect(wokContentBounds(root, 1920, 1080, () => [], 'pick')).toEqual([picker.getBoundingClientRect()]);
  const boxes = wokContentBounds(root, 1920, 1080, () => [kitchen, rail], 'tutorial');
  expect(boxes).toEqual([kitchen, rail]);
  expect(adaptiveCorner(boxes)).toMatchObject({ corner: 'bottom-left', compact: false });
});
