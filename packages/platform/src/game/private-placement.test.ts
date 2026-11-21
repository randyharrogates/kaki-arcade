import { expect, it } from 'vitest';
import { checkPrivatePhoneFit } from './conformance';
import { motionStatusHeight, placeController } from './private-placement';
import type { Layout, Rect } from './phone-placement-types';
const plain:Layout = { revision:1,controls:[{ id:'stick',kind:'stick' },
  ...(['face-top','face-left','face-right','face-bottom'] as const).map(button => ({ id:button,kind:'button' as const,button,label:button }))] };
const motion:Layout = { ...plain,controls:[...plain.controls,{ id:'shake',kind:'shake',button:'face-bottom' }] };
const areas = [[844,301],[874,301],[874,290],[844,322],[390,776]] as const;
const overlap = (a:Rect,b:Rect) => a.left < b.left+b.width && b.left < a.left+a.width && a.top < b.top+b.height && b.top < a.top+a.height;
it.each(areas)('CTRL-007 CTRL-002 motion floors and conformance at %i × %i', (width,height) => {
  const area = { width,height }, viewport = { width,height:height+68 };
  const placed = placeController(motion,null,area,false,{},viewport,motionStatusHeight(motion,false));
  expect(placed.fits).toBe(height !== 290);
  expect(checkPrivatePhoneFit(motion,null,area,viewport).length === 0).toBe(placed.fits);
  const scale = Math.min(1,width/placed.required.width,height/placed.required.height);
  if (!placed.fits) expect(scale).toBeLessThan(1);
  else expect(scale).toBe(1);
  const floor = width >= 844 ? 110 : 89;
  for (const p of placed.fits ? placed.parts : []) {
    expect(p.width).toBeGreaterThanOrEqual(floor);
    expect(p.height).toBeGreaterThanOrEqual(floor);
  }
  const boxes = [...placed.parts,...(placed.status ? [placed.status] : [])];
  for (const p of boxes) {
    expect(p.left).toBeGreaterThanOrEqual(0); expect(p.top).toBeGreaterThanOrEqual(0);
    // D-328 scales from the top centre, including the persistent row.
    expect((1-scale)*width/2+(p.left+p.width)*scale).toBeLessThanOrEqual(width);
    expect((p.top+p.height)*scale).toBeLessThanOrEqual(height);
  }
  // Faces are circular; their enclosing rectangles intersect at the diamond corners.
  for (const [i,a] of placed.parts.entries()) for (const b of placed.parts.slice(i+1)) {
    if (a.control.kind === 'button' && b.control.kind === 'button')
      expect(Math.hypot(a.left-b.left,a.top-b.top)).toBeGreaterThanOrEqual((a.width+b.width)/2);
    else expect(overlap(a,b)).toBe(false);
  }
  if (!placed.status) throw Error('Missing status row');
  for (const p of placed.parts) expect(overlap(p,placed.status)).toBe(false);
  if (height === 301) expect(placed.status.width).toBe(placed.parts[0]?.width);
});
it.each([[844,322],[390,776],[844,390],[390,844]])('CTRL-007 preserves D-340 boxes at %i × %i', (width,height) => {
  const area = { width,height }, viewport = { width,height:height+68 };
  const before = placeController(plain,null,{ width,height:height-21 },false,{},viewport);
  const after = placeController(motion,null,area,false,{},viewport,21);
  expect(after.parts).toEqual(before.parts.map(p => ({ ...p,top:p.top+21 })));
});
it.each(areas)('CTRL-002 no motion preserves placement at %i × %i', (width,height) => {
  const area = { width,height }, viewport = { width,height:height+68 };
  expect(motionStatusHeight(plain,false)).toBe(0);
  const placed = placeController(plain,null,area,false,{},viewport,0);
  // Frozen pre-K-06b boxes: stick, then top/left/right/bottom face boxes.
  const goldens:Readonly<Record<string,readonly number[]>> = {
    '844,301':[8,8,536,285,552,8,110,13],
    '874,301':[8,8,566,285,582,8,110,13],
    '874,290':[5,5,575,280,585,5,110,13],
    '844,322':[13,13,515,296,541,16,112.2,13],
    '390,776':[13,13,91,750,117,258,100,13],
  };
  const golden = goldens[`${String(width)},${String(height)}`];
  if (!golden) throw Error('Missing baseline');
  const [left,top,stickWidth,stickHeight,faceLeft,faceTop,size,gap] = golden as [number,number,number,number,number,number,number,number];
  expect(placed.parts[0]).toMatchObject({left,top,width:stickWidth,height:stickHeight});
  const step = (size+gap)/Math.SQRT2;
  for (const [i,offset] of [[step,0],[0,step],[2*step,step],[step,2*step]].entries()) {
    expect(placed.parts[i+1]?.left).toBeCloseTo(faceLeft+(offset[0] ?? 0));
    expect(placed.parts[i+1]?.top).toBeCloseTo(faceTop+(offset[1] ?? 0));
    expect(placed.parts[i+1]?.width).toBeCloseTo(size);
  }
});
it('CTRL-007 only visible motion reserves a row', () => {
  const layout:Layout = { ...plain,controls:[...plain.controls,{id:'tilt',kind:'tilt',audience:'leader'}] };
  expect(motionStatusHeight(layout,false)).toBe(0);
  expect(motionStatusHeight(layout,true)).toBe(21);
});
