import { afterEach, expect, it, vi } from 'vitest';
import type { VNode } from 'preact';
import { Overlap } from './Overlap';
const hooks = vi.hoisted((): { ref: { current: unknown }; layers: unknown[]; effects: (() => undefined | (() => void))[] } => ({ ref: { current: undefined }, layers: [], effects: [] }));
vi.mock('preact/hooks', () => ({
  useLayoutEffect: (effect: () => undefined | (() => void)) => { hooks.effects.push(effect); },
  useRef: (initial: unknown) => { hooks.ref.current ??= initial; return hooks.ref; },
  useState: () => [hooks.layers, (update: (old: unknown[]) => unknown[]) => { hooks.layers = update(hooks.layers); }],
}));
afterEach(() => { hooks.ref.current = undefined; hooks.layers = []; hooks.effects = []; vi.unstubAllGlobals(); });
it('PERF-001 promotes the prepared keyed results layer while retaining outgoing game ink', () => {
  const render = (identity: string) => {
    const node = Overlap({ fade: true, surface: true, identity, prepared: identity === 'game' ? { identity: 'results', content: 'prepared result' } : undefined, children: identity });
    const tree = (node.type as (props: unknown) => VNode)(node.props);
    return (tree.props as { children: VNode<{ outgoing?: boolean; done?: () => void; style?: unknown }>[] }).children.flat();
  };
  const before = render('game');
  expect(before.map(node => String(node.key))).toEqual(['0', 'results-1']);
  const prepared = before.find(node => node.key === 'results-1');
  expect(prepared?.props).toMatchObject({ prepared: true, children: 'prepared result' });
  if (!prepared) throw new Error('Missing prepared layer');
  const hidden = (prepared.type as (props: unknown) => VNode)(prepared.props);
  expect(hidden.props).toMatchObject({ 'aria-hidden': true, inert: true, 'data-prepared': true, style: { visibility: 'hidden', pointerEvents: 'none' } });
  expect((hidden.props as { style?: unknown }).style).not.toHaveProperty('position');
  render('results');
  const after = render('results');
  expect(after.map(node => String(node.key))).toEqual(['0', 'results-1']);
  expect(after[0]?.type).toBe(before[0]?.type);
  const visible = after.find(node => node.key === 'results-1');
  expect(visible?.type).toBe(prepared.type);
  if (!visible) throw new Error('Missing promoted layer');
  const promoted = (visible.type as (props: unknown) => VNode)(visible.props);
  expect(promoted.props).toMatchObject({ 'aria-hidden': undefined, inert: undefined, 'data-prepared': undefined, style: undefined });
  expect(visible.props).not.toHaveProperty('prepared', true);
  expect(after.some(node => (node.props as { outgoing?: boolean }).outgoing)).toBe(true);
});

it('NN-5 interrupted outgoing headings retain their independent exits', () => {
  const render = (identity: string) => {
    const node = Overlap({ fade: true, identity, children: identity });
    return ((node.type as (props: unknown) => VNode)(node.props).props as { children: VNode<{ outgoing?: boolean; done?: () => void; style?: unknown }>[] }).children.flat();
  };
  render('picker'); render('starting'); render('game');
  const layers = render('game');
  expect(layers.filter(n => n.props.outgoing).map(n => n.props.children)).toEqual(['picker', 'starting']);
  layers.find(n => n.props.outgoing)?.props.done?.();
  expect(render('game').filter(n => n.props.outgoing).map(n => n.props.children)).toEqual(['starting']);
});

it('PERF-001 raster warm-up yields until after fitting and stays beneath the opaque live surface', () => {
  const node = Overlap({ fade: true, surface: true, identity: 'game', children: 'live game', prepared: { identity: 'results', content: 'preview' } });
  const layers = ((node.type as (props: unknown) => VNode)(node.props).props as { children: VNode[] }).children.flat();
  const prepared = layers.at(-1);
  if (!prepared) throw new Error('Missing prepared layer');
  expect(prepared.props.children).toBe('preview');
  const style = { visibility: 'hidden' };
  hooks.ref.current = { style };
  const frames: (() => void)[] = [];
  vi.stubGlobal('requestAnimationFrame', (callback: () => void) => { frames.push(callback); return 1; });
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  (prepared.type as (props: unknown) => VNode)(prepared.props);
  const cleanup = hooks.effects[0]?.();
  for (let i = 0; i < 7; i++) { frames.shift()?.(); expect(style.visibility).toBe('hidden'); }
  frames.shift()?.(); expect(style.visibility).toBe('visible');
  expect(layers[0]?.props.children).toBe('live game');
  if (cleanup) cleanup();
});
