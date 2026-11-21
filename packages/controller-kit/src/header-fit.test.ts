import { expect, it } from 'vitest';
import { space, lineHeight } from '@kaki/ui';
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
  { revision: 1, controls: [
    { kind: 'stick', id: 'move' },
    { kind: 'button', id: 'take', button: 'face-right', label: 'Take' },
    { kind: 'button', id: 'release', button: 'face-bottom', label: 'Release' },
  ] },
];
// Board 4's single bar ends at 50 px. Account for the wake band too;
// placement itself reserves the inner play margins.
const barHeight = space[34] + 2 * space[8];
const wakeHeight = Math.ceil(13 * lineHeight.body) + space[5];
for (const viewport of [{ width: 667, height: 375 }, { width: 844, height: 390 }]) {
  const area = { ...viewport, height: viewport.height - barHeight - wakeHeight };
  it(`CTRL-001 single Board 4 bar leaves the floor layout at ${String(viewport.width)}`, () => {
    expect(barHeight).toBe(50);
    for (const layout of layouts) {
      const result = placeController(layout, null, area, true, {}, viewport);
      expect(result.fits).toBe(true);
      for (const part of result.parts) {
        expect(part.top + part.height).toBeLessThanOrEqual(area.height);
        expect(part.left + part.width).toBeLessThanOrEqual(area.width);
        if (part.control.kind === 'button') {
          expect(part.width).toBeGreaterThanOrEqual(viewport.width === 844 ? 110 : 89);
          expect(part.height).toBe(part.width);
        }
        const c = part.control;
        const cols = c.kind === 'grid' ? c.cols : c.kind === 'dpad' ? 3 : c.kind === 'options' && c.options.length === 4 ? 2 : 1;
        const rows = c.kind === 'grid' ? c.rows : c.kind === 'dpad' ? 3 : cols;
        const gap = c.kind === 'grid' ? result.gap === 5 ? 5 : 8 : c.kind === 'dpad' ? 0 : result.gap;
        if (['grid', 'dpad', 'options'].includes(c.kind)) {
          expect((part.width - (cols - 1) * gap) / cols).toBeGreaterThanOrEqual(89);
          expect((part.height - (rows - 1) * gap) / rows).toBeGreaterThanOrEqual(68);
        }
        if (part.control.kind === 'stick') expect(part.height).toBeGreaterThanOrEqual(178);
      }
    }
  });
}
it('CTRL-002 rejects a two-line bar box when floors cannot fit', () => {
  const grid = layouts[2];
  if (!grid) throw new Error('Missing grid fixture');
  expect(placeController(grid, null, { width: 667, height: 254 }, true, {}, { width: 667, height: 375 }).fits).toBe(false);
});
