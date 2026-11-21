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
