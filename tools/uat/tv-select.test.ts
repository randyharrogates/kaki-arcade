import { describe, expect, it } from 'vitest';
import { rowDirection, valueDirection } from './tv-select';
describe('D-355 TV navigation decisions', () => {
  it('moves in reading order and stops on the target', () => {
    expect(rowDirection(['Questions', 'Teams', '○ Start'], 'Questions', '○ Start')).toBe('Down');
    expect(rowDirection(['Questions', 'Teams', '○ Start'], '○ Start', 'Teams')).toBe('Up');
    expect(rowDirection(['Teams'], 'Teams', 'Teams')).toBeNull();
  });
  it('rejects absent targets and stale focus rather than navigating blindly', () => {
    expect(() => rowDirection(['Teams'], 'Teams', 'Missing')).toThrow('Missing TV row');
    expect(() => rowDirection(['Teams'], 'Missing', 'Teams')).toThrow('Missing focused TV row');
  });
  it('changes numeric values in the correct direction', () => {
    expect(valueDirection(10, 30)).toBe('Right');
    expect(valueDirection(30, 10)).toBe('Left');
    expect(valueDirection(10, 10)).toBeNull();
    expect(() => valueDirection(NaN, 10)).toThrow('finite');
  });
});
