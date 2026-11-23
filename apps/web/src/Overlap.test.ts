import { afterEach, expect, it, vi } from 'vitest';
import type { VNode } from 'preact';
import { Overlap } from './Overlap';
const hooks = vi.hoisted((): { ref: { current: unknown }; layers: unknown[] } => ({ ref: { current: undefined }, layers: [] }));
vi.mock('preact/hooks', () => ({
  useLayoutEffect: vi.fn(),
  useRef: (initial: unknown) => { hooks.ref.current ??= initial; return hooks.ref; },
  useState: () => [hooks.layers, (update: (old: unknown[]) => unknown[]) => { hooks.layers = update(hooks.layers); }],
}));
afterEach(() => { hooks.ref.current = undefined; hooks.layers = []; });
it('PERF-001 promotes the prepared keyed results layer while retaining outgoing game ink', () => {
  const render = (identity: string) => {
    const node = Overlap({ fade: true, surface: true, identity, prepared: identity === 'game' ? { identity: 'results', content: 'prepared result' } : undefined, children: identity });
    const tree = (node.type as (props: unknown) => VNode)(node.props);
    return (tree.props as { children: VNode[] }).children.flat();
  };
  const before = render('game');
  const prepared = before.find(node => node.key === 'results');
  expect(prepared?.props).toMatchObject({ prepared: true, children: 'prepared result' });
  render('results');
  const after = render('results');
  const visible = after.find(node => node.key === 'results');
  expect(visible?.type).toBe(prepared?.type);
  expect(visible?.props).not.toHaveProperty('prepared', true);
  expect(after.some(node => (node.props as { outgoing?: boolean }).outgoing)).toBe(true);
});
