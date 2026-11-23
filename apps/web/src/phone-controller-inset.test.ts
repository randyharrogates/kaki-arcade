import { expect, it } from 'vitest';
import { placeController } from '@kaki/platform/private-placement';
import { layoutFixtures } from './layout-fixtures';

it.each([[667,375,307,13],[844,390,322,8],[932,430,362,13],[844,390,318,5]])(
  'CTRL-001 CTRL-002 TR-020 D-465 inset at viewport %i × %i / play height %i is %i',
  (width,height,playHeight,inset) => {
    const layout = layoutFixtures['stick-faces'];
    if (!layout) throw Error('Missing standard controller fixture');
    const placed = placeController(layout,null,{ width,height:playHeight },true,{}, { width,height });
    expect(placed.fits).toBe(true);
    expect(placed.margin).toBe(inset);
    expect(placed.gap).toBe(13);
  },
);
