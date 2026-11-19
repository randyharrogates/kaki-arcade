import { expect, it } from 'vitest';
import { tv } from '@kaki/ui';
import { codePlacement, scaledPlacement, intersects, codeTypeRatio, freeCorner, corners, adaptiveCorner } from './design-options-layout';
it('PLAT-034 keeps every option inside the scaled safe area', () => {
  for (const [width, height] of [[1920, 1080], [1280, 720]] as const) for (const variant of ['x', 'y', 'z', 'w'] as const) {
    const box = scaledPlacement(variant, width, height), margin = tv.safeMargin * width / tv.width;
    expect(box.x).toBeGreaterThanOrEqual(margin);
    expect(box.y).toBeGreaterThanOrEqual(margin);
    expect(box.x + box.width).toBeLessThanOrEqual(width - margin);
    expect(box.y + box.height).toBeLessThanOrEqual(height - margin);
  }
  expect(codePlacement('z').width).toBe(codePlacement('x').width);
  expect(codePlacement('z').height).toBe(codePlacement('x').height);
  expect(codeTypeRatio).toBe(1.618);
});
it('PLAT-034 flags positive intersections, including containment, but permits touching edges', () => {
  const box = { x: 10, y: 10, width: 20, height: 20 };
  expect(intersects(box, { x: 15, y: 15, width: 5, height: 5 })).toBe(true);
  expect(intersects(box, { x: 30, y: 10, width: 10, height: 20 })).toBe(false);
  expect(intersects(box, { x: 0, y: 0, width: 40, height: 40 })).toBe(true);
});
it('PLAT-034 records the known Tabao bottom-right HUD collision at both sizes', () => {
  for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
    const scale = width / tv.width;
    // Conservative union of host/panels.ts's time/score/stars, including dynamic widths.
    const hud = { x: (tv.width - tv.safeMargin - 3 * 233 - 2 * 13) * scale, y: (tv.height - tv.safeMargin - 102) * scale, width: (3 * 233 + 2 * 13) * scale, height: 102 * scale };
    expect(intersects(scaledPlacement('z', width, height), hud)).toBe(true);
    expect(intersects(scaledPlacement('x', width, height), hud)).toBe(false);
  }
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

it('PLAT-034 uses compact top-right only after exhausting full corners, or reports overlap', () => {
  const obstacles = [{ x: 360, y: 98, width: 1200, height: 728 }, { x: 55, y: 881, width: 1810, height: 144 }, { x: 55, y: 34, width: 960, height: 21 }];
  expect(adaptiveCorner([])?.compact).toBe(false);
  expect(adaptiveCorner(obstacles)).toMatchObject({ corner: 'top-right', compact: true });
  expect(adaptiveCorner([{ x: 0, y: 0, width: 1920, height: 1080 }])).toBeNull();
});
