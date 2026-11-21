import { expect, it } from 'vitest';
import { lunchRushStep } from './view-model';
import { ROUND_LEVEL } from '../src/levels/round';
it('TR-050 lunch-rush pop timing survives a skipped TV publication without appearing in the picker/tutorial', () => {
  const view = { level: ROUND_LEVEL, timer: { total: 12600, remaining: 3600 }, tick: 9000, phase: 'play' as const };
  expect(lunchRushStep({ ...view, tick: 8999 })).toBeUndefined();
  expect(lunchRushStep(view)).toBe(9000);
  expect(lunchRushStep({ ...view, tick: 9005 })).toBe(9000);
  expect(lunchRushStep({ ...view, phase: 'pick' })).toBeUndefined();
  expect(lunchRushStep({ ...view, phase: 'tutorial' })).toBeUndefined();
  expect(lunchRushStep({ ...view, level: { ...ROUND_LEVEL, twists: [] } })).toBeUndefined();
});
