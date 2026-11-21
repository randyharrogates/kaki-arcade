import { expect, it } from 'vitest';
import type { Packed } from './assets';
import { trolleyFrame, trolleyX, trolleyY } from './trolley-sprite';
it('TR-050/TR-051 selects the trolley frame at each current tile, never plating', () => {
  const trolley = {} as Packed, plating = {} as Packed;
  const assets = { frames: new Map([['station-trolley', trolley], ['station-plating', plating]]) };
  expect(trolleyFrame(assets)).toBe(trolley);
  expect(trolleyFrame(assets)).not.toBe(plating);
  for (const tile of [34, 35, 50]) {
    expect(trolleyX(tile, 15)).toBe(tile % 15 + 0.5);
    expect(trolleyY(tile, 15)).toBe(Math.floor(tile / 15) + 0.5);
  }
});
it('TR-050 incomplete manifest stubs omit the body without substituting plating', () => {
  expect(trolleyFrame({ frames: new Map([['station-plating', {} as Packed]]) })).toBeUndefined();
});
