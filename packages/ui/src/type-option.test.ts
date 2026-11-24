import { describe, expect, it } from 'vitest';
import { typeOption } from './type-option';
describe('NFR-A11Y comparison flag', () => {
  it('never reads the production URL', () => {
    expect(typeOption(false, () => { throw new Error('production read'); })).toBeUndefined();
  });
  it('accepts only complete screen and option pairs', () => {
    for (const screen of ['cook','setup','refusal','choices','settings','removal','address']) {
      for (const option of ['A','B','A-phi']) expect(typeOption(true, () => `?type=${screen}-${option}`)).toBe(`${screen}-${option}`);
    }
    expect(typeOption(true, () => '?type=cook-A-%CF%86')).toBe('cook-A-phi');
    expect(typeOption(true, () => '?type=coop-K1')).toBe('coop-K1');
    for (const value of ['cook-K1', 'coop-A', 'cook-B-extra', '']) expect(typeOption(true, () => `?type=${value}`)).toBeUndefined();
  });
});
