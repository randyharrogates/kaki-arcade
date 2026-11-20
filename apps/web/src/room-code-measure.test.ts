import { afterEach, expect, it, vi } from 'vitest';
import { measureContent } from './room-code-measure';
import { adaptiveCorner, codePlacement, intersects } from './room-code-layout';
import { measureFixtures } from './room-code-measure.fixture';
afterEach(() => { vi.unstubAllGlobals(); });
for (const fixture of measureFixtures) it(`PLAT-034 measures ${fixture.selector} and avoids its content`, () => {
  vi.stubGlobal('innerWidth', 1280);
  vi.stubGlobal('innerHeight', 720);
  const box = codePlacement();
  const scale = 1280 / 1920;
  const element = { className: fixture.selector, closest: () => null, getBoundingClientRect: () => ({ x: box.x * scale, y: box.y * scale, width: box.width * scale, height: box.height * scale }) };
  vi.stubGlobal('document', {
    querySelectorAll: (selectors: string) => selectors.split(', ').includes(fixture.selector) ? [element] : [],
    querySelector: () => null,
  });
  const measured = measureContent(fixture.game);
  expect(measured).toHaveLength(1);
  expect(measured[0]?.x).toBeCloseTo(box.x);
  const placement = adaptiveCorner(measured);
  expect(placement.corner).toBe('bottom-right');
  expect(measured.every(content => !intersects(placement.rect, content))).toBe(true);
});
