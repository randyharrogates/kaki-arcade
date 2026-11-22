import { expect, it, vi } from 'vitest';
import { unionBox, labelClipped } from './hit-box';
it('unites the visible 34px bar with the D-407 89 × 68 target (CTRL-001/005)', () => {
  const button = { left: 100, top: 20, right: 189, bottom: 54 };
  expect(unionBox(button, { left: 100, top: 12, right: 189, bottom: 80 })).toEqual({ x: 100, y: 12, left: 100, top: 12, right: 189, bottom: 80, width: 89, height: 68 });
  expect(unionBox(button)).toMatchObject({ width: 89, height: 34 });
});
it('preserves protruding edges, containment and fractional scaled coordinates', () => {
  const a = { left: -0.5, top: 2.5, right: 55, bottom: 57.5 };
  expect(unionBox(a, { left: 1, top: 3, right: 50, bottom: 55 })).toEqual(unionBox(a));
  expect(unionBox(a, { left: -5, top: 8, right: 89.5, bottom: 68 })).toMatchObject({ left: -5, top: 2.5, width: 94.5, height: 65.5 });
});

it('CTRL-009 permits 75px font metrics in a 55px line box but detects real clipping', () => {
  let ink = { left: 55, right: 1066, top: 66, bottom: 141, width: 1011, height: 75 };
  const element = { getBoundingClientRect: () => ({ left: 55, right: 1192, top: 76, bottom: 131 }),
    parentElement: null, scrollWidth: 1137, clientWidth: 1137, scrollHeight: 75, clientHeight: 55 };
  let overflow = 'visible', ellipsis = false;
  vi.stubGlobal('NodeFilter', { SHOW_TEXT: 4 });
  vi.stubGlobal('getComputedStyle', () => ({ overflowX: overflow, overflowY: overflow, textOverflow: ellipsis ? 'ellipsis' : 'clip' }));
  vi.stubGlobal('document', {
    createTreeWalker: () => { let read = false; return { nextNode: () => { if (read) return null; read = true; return { parentElement: element }; } }; },
    createRange: () => ({ selectNodeContents: () => undefined, getClientRects: () => [ink] }),
  });
  try {
    expect(labelClipped(element as unknown as Element)).toBe(false);
    for (const mode of ['hidden', 'clip', 'auto', 'scroll']) {
      overflow = mode;
      expect(labelClipped(element as unknown as Element)).toBe(true);
    }
    overflow = 'visible';
    ellipsis = true; element.scrollWidth += 10;
    expect(labelClipped(element as unknown as Element)).toBe(true);
    ellipsis = false; element.scrollWidth = element.clientWidth;
    ink = { ...ink, right: 1200 };
    expect(labelClipped(element as unknown as Element)).toBe(true);
  } finally { vi.unstubAllGlobals(); }
});
