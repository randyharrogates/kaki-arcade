import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { VNode } from 'preact';
import { duration, space, tv, lineHeight } from '@kaki/ui';
import { GRID, CARD } from '../../../games/peek-poker/host/view-model';
import { adaptiveCorner, codePlacement, intersects } from './room-code-layout';
import { RoomCode } from './room-code';
import { fadeChip } from './room-code-fade';

vi.mock('preact/hooks', () => ({
  useState: (initial: unknown) => [initial === null ? adaptiveCorner([]) : typeof initial === 'function' ? (initial as () => unknown)() : initial, vi.fn()],
  useRef: () => ({ current: null }),
  useMemo: (make: () => unknown) => make(),
  useEffect: vi.fn(), useLayoutEffect: vi.fn(),
}));

it.each([[1920, 1080], [1280, 720]])('PP-005 PLAT-002 clears the reveal heading and fits eight hands at %ix%i', (width, height) => {
  const css = readFileSync('games/peek-poker/host/screen.css', 'utf8');
  const side = /\.pp-side \{([^}]+)\}/.exec(css)?.[1];
  expect(side).toContain('align-self: stretch');
  expect(side).toContain('justify-content: flex-start');
  expect(side).toContain('padding-top: calc(var(--ka-space-89) + var(--ka-space-55) + var(--ka-space-21))');
  expect(side).toContain('gap: var(--ka-space-21)');
  // Same grid tracks and token reservation as screen.css; scale with the artboard.
  const column = (tv.width - 2 * space[55] - 2 * space[55] - GRID.width) / 2;
  // screen.css reserves 89 + 55 (= the chip height); fail here if codePlacement() changes size.
  expect(space[89] + space[55]).toBe(codePlacement().height);
  const top = space[55] + space[89] + space[55] + space[21];
  const heading = { x: tv.width - space[55] - column, y: top, width: column, height: space[89] * lineHeight.display };
  const scale = Math.min(width / tv.width, height / tv.height);
  const scaled = (box: typeof heading) => ({ x: box.x * scale, y: box.y * scale, width: box.width * scale, height: box.height * scale });
  expect(intersects(scaled(codePlacement()), scaled(heading))).toBe(false);
  const shared = space[34] * lineHeight.body + space[13] + CARD.contentHeight;
  expect(top + heading.height + shared + space[89] + 8 * space[34] * lineHeight.display + 3 * space[21]).toBeLessThanOrEqual(tv.height - tv.safeMargin);
});

it('PLAT-002 renders one live host chip during play', () => {
  const displays = { get: () => ({ gameId: 'peek-poker', Screen: () => null, view: { phase: 'reveal', round: 1 } }) } as unknown as Parameters<typeof RoomCode>[0]['displays'];
  const tree = RoomCode({ displays, codeGroups: ['FY5Z', 'KPTK'], joinLink: 'http://127.0.0.1:6030/play', playing: true });
  const children = (tree?.props as { children: VNode }).children;
  expect(children.type).toBe('aside');
  expect(children.props).toMatchObject({ class: 'room-code-chip ka-panel' });
  expect(RoomCode({ displays, codeGroups: [], joinLink: '', playing: false })).toBeNull();
});

it('PLAT-002 PLAT-034 permits two chips only within the bounded crossfade window', async () => {
  vi.useFakeTimers();
  const nodes = new Set<unknown>();
  const animation = () => ({ cancel: vi.fn(), finished: new Promise<void>(() => undefined) });
  const current = { parentElement: { append: (node: unknown) => nodes.add(node) }, animate: animation } as unknown as HTMLElement;
  const old = { dataset: {}, setAttribute: vi.fn(), animate: animation, remove: () => nodes.delete(old) } as unknown as HTMLElement;
  nodes.add(current);
  const stop = fadeChip(old, current);
  try {
    expect(nodes.size).toBe(2);
    expect(old.dataset.outgoing).toBe('true');
    const bound = duration.base + 1000 / 60;
    // Stay safely before the bound, allowing timer implementations to round milliseconds.
    await vi.advanceTimersByTimeAsync(Math.floor(bound) - 1);
    expect(nodes.size).toBe(2);
    await vi.advanceTimersByTimeAsync(2);
    expect(nodes.size).toBe(1);
    expect(nodes.has(current)).toBe(true);
    await vi.advanceTimersByTimeAsync(bound);
    expect(nodes.size).toBe(1);
  } finally { stop(); vi.useRealTimers(); }
});

