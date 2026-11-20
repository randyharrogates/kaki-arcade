import { expect, it } from 'vitest';
import { placeController } from './private-placement';
import type { Layout } from './phone-placement-types';

it.each(['shake', 'tilt'] as const)('CTRL-003 CTRL-007 %s preserves existing placement', kind => {
  const layout: Layout = { revision: 0, controls: [
    { kind: 'stick', id: 'move' },
    ...(['face-top', 'face-left', 'face-right', 'face-bottom'] as const).map(button => ({ kind: 'button' as const, id: button, button, label: button })),
  ] };
  for (const [width, height] of [[844, 390], [390, 844]] as const) {
    const viewport = { width, height };
    const area = { ...viewport, height: viewport.height - 68 };
    const baseline = placeController(layout, null, area, true, {}, viewport);
    const motion: Layout = { ...layout, controls: [...layout.controls,
      kind === 'shake' ? { kind, id: 'motion', button: 'face-right' } : { kind, id: 'motion' }] };
    expect(placeController(motion, null, area, true, {}, viewport)).toEqual(baseline);
  }
});
