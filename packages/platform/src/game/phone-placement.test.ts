import { expect, it } from 'vitest';
import { placeLayout } from './phone-placement';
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
