import { expect, it } from 'vitest';
import { placeController } from './private-placement';
import type { Layout } from './phone-placement-types';

it.each(['shake', 'tilt'] as const)('CTRL-003 CTRL-007 D-340 %s fits below the status row', kind => {
  const layout: Layout = { revision: 0, controls: [
    { kind: 'stick', id: 'move' },
    ...(['face-top', 'face-left', 'face-right', 'face-bottom'] as const).map(button => ({ kind: 'button' as const, id: button, button, label: button })),
  ] };
  for (const [width, height] of [[844, 390], [390, 844]] as const) {
    const viewport = { width, height };
    const area = { ...viewport, height: viewport.height - 68 - 21 };
    const motion: Layout = { ...layout, controls: [...layout.controls,
      kind === 'shake' ? { kind, id: 'motion', button: 'face-right' } : { kind, id: 'motion' }] };
    const placed = placeController(motion, null, area, true, {}, viewport);
    expect(placed.fits).toBe(true);
    expect(placed.parts).toHaveLength(5);
    const boxes = placed.parts.map(p => ({ ...p, top: p.top + 21 }));
    for (const [i, box] of boxes.entries()) {
      const floor = width >= 844 ? 110 : 89;
      expect(box.width).toBeGreaterThanOrEqual(floor);
      expect(box.height).toBeGreaterThanOrEqual(floor);
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.top).toBeGreaterThanOrEqual(21);
      expect(box.left + box.width).toBeLessThanOrEqual(width);
      expect(box.top + box.height).toBeLessThanOrEqual(height - 68);
      for (const other of boxes.slice(i + 1)) {
        // Face targets are circles; their transparent bounding-box corners may overlap.
        if (box.control.kind === 'button' && other.control.kind === 'button') {
          expect(Math.hypot(box.left + box.width / 2 - other.left - other.width / 2,
            box.top + box.height / 2 - other.top - other.height / 2))
            .toBeGreaterThanOrEqual((box.width + other.width) / 2);
        } else {
          expect(box.left < other.left + other.width && other.left < box.left + box.width &&
            box.top < other.top + other.height && other.top < box.top + box.height).toBe(false);
        }
      }
    }
  }
});
