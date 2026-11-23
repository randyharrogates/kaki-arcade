import { expect, it } from 'vitest';
import { standardController, phoneLayout, layoutFor, checkLayout } from '@kaki/platform/layout';
import { placeController as standardPlacement } from './private-panel';
import { placeController as conformancePlacement } from '@kaki/platform/private-placement';
import type { Layout } from './layout-types';
const area = { width: 844, height: 319 };
it('CTRL-001/002 keeps all five slots fixed through unused, play and private status changes', () => {
  const idle = standardController<Layout>({ revision: 0, controls: [] });
  const play = standardController<Layout>({ revision: 1, controls: [
    { kind: 'stick', id: 'move' },
    { kind: 'button', id: 'act', button: 'face-right', label: 'Act' },
  ] });
  expect(idle.controls.map(c => c.kind)).toEqual(['stick', 'button', 'button', 'button', 'button']);
  expect(idle.controls.filter(c => c.kind === 'button').every(c => c.disabled)).toBe(true);
  const boxes = (layout: Layout, panel = false) => {
    const placed = standardPlacement(layout, panel ? { revision: 1, blocks: [{ kind: 'stat', label: 'Score', value: 123 }] } : null, area, false, {}, { width: 844, height: 390 });
    expect(placed.fits).toBe(true);
    return placed.parts.map(p => ({ kind: p.control.kind, left: p.left, top: p.top, width: p.width, height: p.height }));
  };
  expect(boxes(play)).toEqual(boxes(idle));
  expect(boxes(play, true)).toEqual(boxes(idle));
});
it('CTRL-001 removes the D-pad from completed layouts', () => {
  expect(standardController<Layout>({ revision: 0, controls: [{ kind: 'dpad', id: 'old' }] }).controls.some(c => c.kind === 'dpad')).toBe(false);
});

it('CTRL-001/002 keeps Ali Bomb reveal cards above the unchanged stick on small landscape phones', () => {
  const layout = standardController<Layout>({ revision: 0, controls: [] });
  const view = { revision: 1, blocks: [{ kind: 'cards' as const, cards: Array.from({ length: 5 }, (_, i) => ({ id: String(i), label: 'Q' })) }, { kind: 'text' as const, text: 'Three of a kind' }, { kind: 'stat' as const, label: 'Points', value: 123 }] };
  const area = { width: 667, height: 307 }, viewport = { width: 667, height: 375 };
  const before = standardPlacement(layout, null, area, false, {}, viewport);
  const after = standardPlacement(layout, view, area, false, {}, viewport);
  expect(after.fits).toBe(true);
  expect(after.parts).toEqual(before.parts);
  expect(after.blockBoxes).toHaveLength(3);
  const cards = after.blockBoxes?.[0], stick = after.parts.find(p => p.control.kind === 'stick');
  if (!cards || !stick || !after.panel) throw Error('Missing private card placement');
  expect(after.panel.top + cards.top + cards.height).toBeLessThanOrEqual(stick.top - 5);
  expect(cards.height * 68 / 93).toBeGreaterThanOrEqual(55);
});

it('CTRL-001/002 phone and conformance share the identical packing function', () => {
  expect(standardPlacement).toBe(conformancePlacement);
});

it.each([[568, 320], [640, 360]])('CTRL-001/002 reserves header and capture at %i × %i', (width, height) => {
  const layout = phoneLayout({ revision: 0, controls: [{ kind: 'stick', id: 'move' }] }, { leader: true });
  const area = { width, height: height - 68 };
  const placed = standardPlacement(layout, null, area, true, {}, { width, height });
  expect(placed.fits).toBe(true);
  for (const part of placed.parts) {
    expect(part.top).toBeGreaterThanOrEqual(0);
    expect(part.top + part.height).toBeLessThanOrEqual(area.height);
    expect(part.width).toBeGreaterThanOrEqual(55);
    expect(part.height).toBeGreaterThanOrEqual(55);
  }
  const stick = placed.parts.find(p => p.control.kind === 'stick');
  expect(stick?.width).toBe(178);
  expect(stick?.capture?.width).toBeGreaterThan(178);
  expect(stick?.capture?.top).toBeGreaterThanOrEqual(0);
  const faces = placed.parts.filter(p => p.control.kind === 'button');
  if (!stick?.capture) throw Error('Missing capture');
  expect(stick.capture.left + stick.capture.width).toBeLessThan(Math.min(...faces.map(p => p.left)));
});
it('CTRL-001 D-454 declares privacy, filters audience, and disables unused slots', () => {
  const layout: Layout = { revision: 1, controls: [{ kind: 'button', id: 'go', button: 'face-right', label: 'Go', audience: 'leader' }] };
  const delivered = phoneLayout(layout, { leader: false });
  expect(delivered.controls).toHaveLength(5);
  expect(delivered.controls.every(c => 'disabled' in c && c.disabled)).toBe(true);
  const privatePick: Layout = { ...layout, privatePick: true };
  expect(phoneLayout(privatePick, { leader: false }).controls).toEqual([]);
  expect(phoneLayout({ revision: 1, controls: [{ kind: 'grid', id: 'generic', rows: 1, cols: 1, cells: [] }] }, { leader: false }).controls).toHaveLength(6);
});

it('CTRL-002 D-454 validates and preserves declared cues and privacy through delivery', () => {
  const layout = { revision: 1, privatePick: true, feedback: 'success' as const, controls: [{ kind: 'stick' as const, id: 'move', disabled: true, audience: 'leader' as const }] };
  expect(checkLayout(layout)).toEqual([]);
  expect(layoutFor(layout, false)).toEqual({ ...layout, controls: [] });
  expect(checkLayout({ ...layout, privatePick: 'yes' }).join(' ')).toContain('privatePick');
  expect(checkLayout({ ...layout, feedback: 'buzz' }).join(' ')).toContain('feedback');
});
