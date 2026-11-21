import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { VNode } from 'preact';
import { GameController } from './phone-route';
import { PhoneMenuHeading, PhoneMenuPanel, PhoneMenuStats } from './phone-menu-panel';
import { phoneView } from './phone';
import { ControllerShell } from '@kaki/controller-kit';
vi.mock('preact/hooks', () => ({
  useRef: () => ({ current: null }),
  useState: (initial: unknown) => [typeof initial === 'function' ? (initial as () => unknown)() : initial, vi.fn()],
  useEffect: vi.fn(), useLayoutEffect: vi.fn(), useMemo: (factory: () => unknown) => factory(),
}));
function nodes(value: unknown): VNode<Record<string, unknown>>[] {
  if (Array.isArray(value)) return value.flatMap(nodes);
  if (!value || typeof value !== 'object' || !('props' in value)) return [];
  const node = value as VNode<Record<string, unknown>>;
  return [node, ...nodes(node.props.children)];
}
it('PLAT-006 / D-210 renders a one-line status and personal Place and Score separately', () => {
  const view = { ...phoneView('lobby', { seat: 1, phase: 'results' }), roomLeaderName: 'Randy', resultStats: [{ label: 'Place', value: '=2' }, { label: 'Score', value: '1,234' }] };
  const tree = nodes(GameController({ view, controller: { seat: 1, name: 'Fern', link: 'connected', theme: 'console' }, send: vi.fn() }));
  const heading = tree.find(node => (node.type as unknown) === ControllerShell)?.props.heading as VNode<Parameters<typeof PhoneMenuHeading>[0]>;
  expect(heading.type).toBe(PhoneMenuHeading);
  const rendered = nodes(PhoneMenuHeading(heading.props));
  expect(rendered.find(node => node.props.class === 'phone-menu-status')?.props.children).toBe('Randy chooses');
  const stats = rendered.find(node => (node.type as unknown) === PhoneMenuStats) as VNode<Parameters<typeof PhoneMenuStats>[0]>;
  expect((PhoneMenuStats(stats.props).props as { children: unknown }).children).toBe('Place =2 · Score 1,234');
});

it('PLAT-023 an unavailable menu panel draws nothing on its first frame, even with a wait message', () => {
  expect(PhoneMenuPanel({ label: 'Players', available: false, initialOpen: true, children: 'x' })).toBeNull();
  expect(PhoneMenuPanel({ label: 'Players', available: true, initialOpen: true, children: 'x' })).not.toBeNull();
});

it('CTRL-001 CTRL-002 keeps the landscape status in the Board 4 bar with its full accessible name', () => {
  const status = 'Questions: 10 · ← → change';
  const heading = nodes(PhoneMenuHeading({ status, stats: [] })).find(node => node.props.class === 'phone-menu-status');
  expect(heading?.props).toMatchObject({ 'aria-label': status, children: status });
  const css = readFileSync(new URL('./phone.css', import.meta.url), 'utf8');
  const landscape = css.slice(css.indexOf('/* C-51 / Board 4:'));
  expect(landscape).toContain('@media (orientation: landscape)');
  expect(landscape).toContain('height: calc(var(--ka-space-34) + var(--ka-space-8) + var(--ka-space-8))');
  expect(landscape).toContain('grid-column: 2; grid-row: 1; min-width: 0;');
  expect(landscape).toContain('overflow: hidden; text-overflow: ellipsis; white-space: nowrap;');
  expect(landscape).toContain('.phone-menu-actions { grid-column: 4; grid-row: 1; height: var(--ka-space-34); min-width: max-content; align-items: start; top: calc(-1 * var(--ka-space-5)); }');
  expect(css).toContain('min-height: var(--ka-space-55);');
  const layoutCSS = readFileSync(new URL('../../../packages/controller-kit/src/layout.css', import.meta.url), 'utf8');
  expect(layoutCSS).not.toMatch(/transition: (?:left|top|width|height)/);
});
