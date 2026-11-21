import { expect, it } from 'vitest';
import { unionBox } from './hit-box';
it('unites the visible 34px bar with the D-407 89 × 68 target (CTRL-001/005)', () => {
  const button = { left: 100, top: 20, right: 189, bottom: 54 };
  expect(unionBox(button, { left: 100, top: 12, right: 189, bottom: 80 })).toEqual({ x: 100, y: 12, left: 100, top: 12, right: 189, bottom: 80, width: 89, height: 68 });
  expect(unionBox(button)).toMatchObject({ width: 89, height: 34 });
});
it('preserves protruding edges, containment and fractional scaled coordinates', () => {
  const a = { left: -0.5, top: 2.5, right: 55, bottom: 57.5 };
  expect(unionBox(a, { left: 1, top: 3, right: 50, bottom: 55 })).toEqual(unionBox(a));
  expect(unionBox(a, { left: -5, top: 8, right: 89.5, bottom: 68 })).toMatchObject({ left: -5, top: 2.5, width: 94.5, height: 65.5 });
});
