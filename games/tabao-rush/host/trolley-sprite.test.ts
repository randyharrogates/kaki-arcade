import { expect, it } from 'vitest';
import type { Packed } from './assets';
import { trolleySprite } from './trolley-sprite';
it('TR-050/TR-051 selects the trolley frame at each current tile, never plating', () => {
  const trolley = {} as Packed, plating = {} as Packed;
  const assets = { frames: new Map([['station-trolley', trolley], ['station-plating', plating]]) };
  for (const tile of [34, 35, 50]) {
    expect(trolleySprite(assets, tile, 15)).toEqual({ packed: trolley, x: tile % 15 + 0.5, y: Math.floor(tile / 15) + 0.5 });
    expect(trolleySprite(assets, tile, 15).packed).not.toBe(plating);
  }
});
it('TR-050 incomplete manifest stubs omit the body without substituting plating', () => {
  expect(trolleySprite({ frames: new Map([['station-plating', {} as Packed]]) }, 34, 15).packed).toBeUndefined();
});
