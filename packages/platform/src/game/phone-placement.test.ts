import { expect, it } from 'vitest';
import { placeLayout } from './phone-placement';
import { placeController } from './private-placement';
import { PHONE } from './layout';
import type { Layout } from './phone-placement-types';

it.each([[667, 375, 286], [844, 390, 301]] as const)('CTRL-001 two movement controls retain floors beside a partial face diamond at %i × %i', (width, height, playHeight) => {
  const layout: Layout = { revision: 0, controls: [
    { kind: 'stick', id: 'stick' }, { kind: 'dpad', id: 'pad' },
    { kind: 'button', id: 'choose', button: 'face-right', label: 'Choose' },
    { kind: 'button', id: 'back', button: 'face-bottom', label: 'Back' },
  ] };
  const result = placeLayout(layout, { width, height: playHeight }, false, {}, { width, height });
  expect(result.fits).toBe(true);
  const [stick, pad, choose, back] = result.parts;
  if (!stick || !pad || !choose || !back) throw new Error('Missing controller part');
  expect(stick.width).toBeGreaterThanOrEqual(178);
  expect(pad.width).toBeGreaterThanOrEqual(267);
  expect(pad.height).toBeGreaterThanOrEqual(204);
  for (const face of [choose, back]) {
    expect(face.width).toBeGreaterThanOrEqual(89);
    expect(face.height).toBe(face.width);
    expect(face.left).toBeGreaterThanOrEqual(pad.left + pad.width);
    expect(face.left + face.width).toBeLessThanOrEqual(width);
    expect(face.top + face.height).toBeLessThanOrEqual(playHeight);
  }
  // Right and bottom keep their Board 4 relative centres, without empty top/left slots.
  expect(choose.left - back.left).toBeCloseTo(choose.width * 95 / 110);
  expect(back.top - choose.top).toBeCloseTo(choose.height * 95 / 110);
});

// The rendered 50 px header reserves the next phi step (21 px) below it.
// Keep the selection remote's PHONE.face floor when that space is unavailable to play.
it.each([[667,375],[844,390],[390,844]])('CTRL-001 CTRL-002 selection floors clear 89 × 68 header targets at %i × %i', (width,height) => {
  const header = 34+2*8, inset = 21;
  const area = {width,height:height-header-inset};
  const layout: Layout = {revision:1,controls:[
    {kind:'dpad',id:'move'},
    {kind:'button',id:'choose',button:'face-right',label:'Choose'},
    {kind:'button',id:'back',button:'face-bottom',label:'Back'},
  ]};
  const result = placeController(layout,null,area,true,{}, {width,height});
  expect(result.fits).toBe(true);
  const target = {left:width-89,top:0,width:89,height:55+13};
  expect(target.width).toBeGreaterThanOrEqual(89);
  expect(target.height).toBeGreaterThanOrEqual(68);
  for (const part of result.parts) {
    const top = header+inset+part.top;
    expect(part.left+part.width <= target.left || part.left >= target.left+target.width || top >= target.height).toBe(true);
    expect(part.top+part.height).toBeLessThanOrEqual(area.height);
    if (part.control.kind === 'button') expect(part.width).toBeGreaterThanOrEqual(PHONE.face);
  }
});
