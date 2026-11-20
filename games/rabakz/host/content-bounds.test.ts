import { expect, it, vi } from 'vitest';
import { measureContentBounds } from './content-bounds';
// Frozen selectors from the pre-PLAT-034 shell, independent of the provider.
const legacySelectors = '.rz-header > *, .rz-question, .rz-media, .rz-card-box, .rz-seat-row, .rz-outcome, .rz-final-panel, .rz-results-body, .rz-column-headings, .rz-team-totals';
for (const selector of legacySelectors.split(', ')) it(`PLAT-034 measures ${selector} in board coordinates`, () => {
  const element = { closest: vi.fn<(selector: string) => object | null>(() => null), getBoundingClientRect: () => ({ x: 200, y: 100, width: 80, height: 40 }) };
  const root = { querySelectorAll: (selectors: string) => { expect(selectors).toBe(legacySelectors); return selectors.split(', ').includes(selector) ? [element] : []; } } as unknown as ParentNode;
  expect(measureContentBounds(root, 1280, 720)).toEqual([{ x: 300, y: 150, width: 120, height: 60 }]);
  expect(element.closest).toHaveBeenCalledWith('[inert], [hidden], .rz-old, .rz-block-old');
  element.closest.mockReturnValue({});
  expect(measureContentBounds(root, 1280, 720)).toEqual([]);
  element.closest.mockReturnValue(null);
  element.getBoundingClientRect = () => ({ x: 0, y: 0, width: 0, height: 0 });
  expect(measureContentBounds(root, 1280, 720)).toEqual([]);
});
