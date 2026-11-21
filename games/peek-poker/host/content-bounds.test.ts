import { expect, it, vi } from 'vitest';
import { measureContentBounds } from './content-bounds';
// Frozen selectors from the pre-PLAT-034 shell, independent of the provider.
const legacySelectors = '.pp-player, .pp-grid, .pp-side > *, .pp-best, .pp-results > *';
for (const selector of legacySelectors.split(', ')) it(`PLAT-034 measures ${selector} in board coordinates`, () => {
  const element = { closest: vi.fn<(selector: string) => object | null>(() => null), getBoundingClientRect: () => ({ x: 200, y: 100, width: 80, height: 40 }) };
  const root = { querySelectorAll: (selectors: string) => { expect(selectors).toBe(legacySelectors); return selectors.split(', ').includes(selector) ? [element] : []; } } as unknown as ParentNode;
  expect(measureContentBounds(root, 1280, 720)).toEqual([{ x: 300, y: 150, width: 120, height: 60 }]);
  expect(element.closest).toHaveBeenCalledWith('[inert], [hidden]');
  element.closest.mockReturnValue({});
  expect(measureContentBounds(root, 1280, 720)).toEqual([]);
  element.closest.mockReturnValue(null);
  element.getBoundingClientRect = () => ({ x: 0, y: 0, width: 0, height: 0 });
  expect(measureContentBounds(root, 1280, 720)).toEqual([]);
});
