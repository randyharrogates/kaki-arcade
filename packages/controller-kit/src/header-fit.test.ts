import { expect, it } from 'vitest';
import { placeController } from './private-panel';
import type { Layout } from './layout-types';

const layouts: Layout[] = [
  { revision: 1, controls: [
    { kind: 'dpad', id: 'move' },
    { kind: 'button', id: 'choose', button: 'face-right', label: 'Choose' },
    { kind: 'button', id: 'back', button: 'face-bottom', label: 'Back' },
  ] },
  { revision: 1, controls: [
    { kind: 'options', id: 'answers', options: ['Malta', 'Greece', 'France', 'Spain'].map(label => ({ id: label, label, face: 'face-bottom' as const })) },
    { kind: 'options', id: 'skip', options: [{ id: 'skip', label: 'Skip' }] },
  ] },
  { revision: 1, controls: [
    { kind: 'grid', id: 'cards', rows: 4, cols: 4, cells: Array.from({ length: 16 }, () => ({ faceDown: true })) },
    { kind: 'options', id: 'lock', size: 'large', options: [{ id: 'lock', label: 'Lock in', face: 'face-bottom' }] },
  ] },
];
for (const area of [{ width: 667, height: 254 }, { width: 667, height: 288 }, { width: 844, height: 303 }]) {
  it(`CTRL-001 CTRL-002 PLAT-006 packs all targets inside ${String(area.width)} × ${String(area.height)}`, () => {
    for (const layout of layouts) {
      const result = placeController(layout, null, area, true, {}, { width: area.width, height: 375 });
      expect(result.fits).toBe(true);
      for (const part of result.parts) {
        expect(part.left).toBeGreaterThanOrEqual(0);
        expect(part.top).toBeGreaterThanOrEqual(0);
        expect(part.left + part.width).toBeLessThanOrEqual(area.width);
        expect(part.top + part.height).toBeLessThanOrEqual(area.height);
        const cols = part.control.kind === 'grid' ? 4 : part.control.kind === 'dpad' ? 3 : part.control.kind === 'options' && part.control.options.length === 4 ? 2 : 1;
        const rows = part.control.kind === 'grid' ? 4 : part.control.kind === 'dpad' ? 3 : cols;
        const gap = part.control.kind === 'grid' ? result.gap === 5 ? 5 : 8 : result.gap;
        expect((part.width - (cols - 1) * gap) / cols).toBeGreaterThanOrEqual(55);
        expect((part.height - (rows - 1) * gap) / rows).toBeGreaterThanOrEqual(55);
      }
    }
  });
}
it('CTRL-001 recomputes geometry when a second header line removes height', () => {
  for (const layout of layouts) {
    const fit = (height: number) => placeController(layout, null, { width: 667, height }, true, {}, { width: 667, height: 375 });
    expect(fit(288).fits).toBe(true);
    expect(fit(254).fits).toBe(true);
    expect(fit(254).required.height).toBeLessThanOrEqual(254);
  }
});
