import { clientRectToBoard } from '@kaki/ui';
import { expect, it } from 'vitest';
import { intersects, freeCorner, corners, adaptiveCorner, joinCorner, codePlacement } from './room-code-layout';
import bounds from './room-code-bounds.fixture';
it('PLAT-034 flags positive intersections, including containment, but permits touching edges', () => {
  const box = { x: 10, y: 10, width: 20, height: 20 };
  expect(intersects(box, { x: 15, y: 15, width: 5, height: 5 })).toBe(true);
  expect(intersects(box, { x: 30, y: 10, width: 10, height: 20 })).toBe(false);
  expect(intersects(box, { x: 0, y: 0, width: 40, height: 40 })).toBe(true);
});
it('PLAT-034 tries all safe corners in priority order and explicitly reports no fit', () => {
  const blocked = [];
  for (const corner of corners) {
    const result = freeCorner(blocked);
    expect(result?.corner).toBe(corner);
    if (!result) throw Error('Expected free corner');
    blocked.push(result.rect);
  }
  expect(freeCorner(blocked)).toBeNull();
});

it('PLAT-034 uses compact top-right only after exhausting full corners, and stays visible when every corner overlaps', () => {
  const obstacles = [{ x: 360, y: 98, width: 1200, height: 728 }, { x: 55, y: 881, width: 1810, height: 144 }, { x: 55, y: 34, width: 960, height: 21 }];
  expect(adaptiveCorner([]).compact).toBe(false);
  expect(adaptiveCorner(obstacles)).toMatchObject({ corner: 'top-right', compact: true });
  expect(adaptiveCorner([{ x: 0, y: 0, width: 1920, height: 1080 }])).toMatchObject({ corner: 'top-right', compact: true, fallback: true });
});

it('PLAT-034 chosen w covers no recorded play area or HUD at 1920 and 1280', () => {
  expect(bounds).toHaveLength(10);
  for (const screen of bounds) {
    const placement = adaptiveCorner(screen.obstacles);
    expect(placement, `${screen.game}:${screen.state}:${String(screen.width)}`).not.toBeNull();
    const scale = screen.width / 1920;
    const scaled = (r: typeof placement.rect) => ({ x: r.x * scale, y: r.y * scale, width: r.width * scale, height: r.height * scale });
    for (const obstacle of screen.obstacles) expect(intersects(scaled(placement.rect), scaled(obstacle))).toBe(false);
  }
});

it.each([1920, 1280])('PLAT-034 TR-061 picker leaves the full chip corner free at %i', width => {
  // Design geometry: 144 px header, 8 px outer/grid gaps, 81 px two-row rail.
  // Mirror screen-space boxes at each viewport, then convert as the provider does.
  const scale = width / 1920;
  const cards = Array.from({ length: 8 }, (_, i) => ({
    x: 55 + (i % 4) * 454.5, y: 207 + Math.floor(i / 4) * 368.5,
    width: 446.5, height: 360.5,
  }));
  const board = [
    { x: 55, y: 55, width: 600, height: 66 },
    { x: 55, y: 129, width: 600, height: 26 },
    ...cards,
    { x: 55, y: 944, width: 1400, height: 81 },
    { x: 1463, y: 944, width: 402, height: 81 },
  ];
  const screen = board.map(box => ({ x: box.x * scale, y: box.y * scale, width: box.width * scale, height: box.height * scale }));
  const placement = adaptiveCorner(screen.map(box => ({ x: box.x / scale, y: box.y / scale, width: box.width / scale, height: box.height / scale })));
  expect(placement).toMatchObject({ corner: 'top-right', compact: false, rect: { x: 1399, y: 55, width: 466, height: 144 } });
  expect('fallback' in placement && placement.fallback).toBeFalsy();
  for (const box of board) expect(intersects(placement.rect, box)).toBe(false);
});

it('TR-058 PLAT-034 compact chip yields beside versus chips when all corners are occupied',()=>{
  const teams=[{x:55,y:55,width:377,height:89},{x:1488,y:55,width:377,height:89}];
  const obstacles=[...teams,{x:843,y:55,width:234,height:89},{x:55,y:881,width:1810,height:144},{x:180,y:233,width:1560,height:627}];
  const placement=adaptiveCorner(obstacles);
  expect(placement).toMatchObject({compact:true,fallback:false});
  for(const obstacle of obstacles)expect(intersects(placement.rect,obstacle)).toBe(false);
});


it.each([1920,1280])('PLAT-034 join box measures picker header, grid and team chip at %i', width => {
  const scale=width/1920;
  const board=[{x:21,y:21,width:754,height:152},{x:21,y:194,width:1878,height:687},{x:822,y:55,width:521,height:105}];
  // Providers convert actual client rectangles back to board coordinates at either viewport.
  const measured=board.map(box=>clientRectToBoard({x:box.x*scale,y:box.y*scale,width:box.width*scale,height:box.height*scale},width,1080*scale));
  const placement=joinCorner(measured);
  expect(placement).toMatchObject({corner:'top-right',compact:false,fallback:false});
  expect(placement.rect).toMatchObject({x:codePlacement().x,y:codePlacement().y,width:codePlacement().width});
  expect(placement.rect.height).toBe(113);
  for(const box of measured)expect(intersects(placement.rect,box)).toBe(false);
  // Plant a real header collision: it must move rather than claim the old corner fits.
  const blocked=joinCorner([...measured,codePlacement()]);
  expect(blocked.corner==='top-right'&&!blocked.fallback).toBe(false);
  const tall=joinCorner(measured,144);
  expect(tall.corner).toBe('bottom-right');
  const covered=joinCorner([{x:0,y:0,width:1920,height:1080}]);
  expect(covered.fallback).toBe(true);
});
