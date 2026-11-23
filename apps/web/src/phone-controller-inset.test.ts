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

it.each([[844,390,318],[932,430,358]])('CTRL-001 CTRL-002 TR-020 core rim gaps at %i × %i', (width,height,playHeight) => {
  const layout = layoutFixtures['stick-faces'];
  if (!layout) throw Error('Missing standard controller fixture');
  const placed = placeController(layout,null,{width,height:playHeight},true,{}, {width,height});
  for (const [i,a] of placed.parts.entries()) for (const b of placed.parts.slice(i+1)) {
    const face = a.control.kind === 'button' ? a : b, slot = face === a ? b : a;
    const circles = a.control.kind === 'button' && b.control.kind === 'button';
    const gap = circles ? Math.hypot(a.left+a.width/2-b.left-b.width/2,a.top+a.height/2-b.top-b.height/2)-Math.min(a.width,a.height)/2-Math.min(b.width,b.height)/2
      : Math.hypot(Math.max(slot.left-face.left-face.width/2,0,face.left+face.width/2-slot.left-slot.width),Math.max(slot.top-face.top-face.height/2,0,face.top+face.height/2-slot.top-slot.height))-Math.min(face.width,face.height)/2;
    expect(gap,JSON.stringify({width,height,a,b,gap})).toBeGreaterThanOrEqual(placed.gap);
  }
});
