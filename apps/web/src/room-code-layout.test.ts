import { expect, it } from 'vitest';
import { intersects, freeCorner, corners, adaptiveCorner } from './room-code-layout';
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
