import { afterEach, expect, it, vi } from 'vitest';
import { measureContent, contentBoundsRegistration } from './room-code-measure';
import type { VNode } from 'preact';
import { HostGameScreen } from './host-game-screen';
import type { MountedHostScreen, ScreenProps } from './session-adapter';

const hooks = vi.hoisted(() => ({ loading: true, slots: [] as unknown[], index: 0, effects: [] as (() => undefined | (() => void))[] }));
vi.mock('preact/hooks', () => ({
  useState: () => [hooks.loading, vi.fn()],
  useRef: (initial: unknown) => hooks.slots[hooks.index++] ?? (hooks.slots[hooks.index - 1] = { current: initial }),
  useMemo: (make: () => unknown, deps: unknown[]) => {
    const index = hooks.index++;
    const old = hooks.slots[index] as { deps: unknown[]; value: unknown } | undefined;
    if (old && deps.every((value, i) => Object.is(value, old.deps[i]))) return old.value;
    const value = make(); hooks.slots[index] = { deps, value }; return value;
  },
  useCallback: (fn: unknown) => hooks.slots[hooks.index++] ?? (hooks.slots[hooks.index - 1] = fn),
  useLayoutEffect: (effect: () => undefined | (() => void)) => { hooks.effects.push(effect); },
}));
afterEach(() => { hooks.loading = true; hooks.slots = []; hooks.index = 0; hooks.effects = []; vi.unstubAllGlobals(); });
it('TR-064 PERF-001 changing MountedScreen props keeps its root attached', () => {
  const root = { parentNode: null as unknown, style: {} };
  vi.stubGlobal('document', { createElement: () => root });
  const Screen: MountedHostScreen = { mount: vi.fn() };
  const render = (view: unknown) => {
    hooks.index = 0;
    const node = HostGameScreen({ Screen, view: view as never, width: 1920, height: 1080 });
    expect((node.props as ScreenProps).contentBounds).toBeTypeOf('function');
    const tree = (node.type as (props: ScreenProps) => VNode)(node.props as ScreenProps);
    const preparation = (tree.props as { children: VNode[] }).children[0];
    return preparation?.ref as (element: HTMLDivElement | null) => void;
  };
  const element = { appendChild: vi.fn(() => { root.parentNode = element; }) };
  const attach = render({ phase: 'pick' });
  attach(element as unknown as HTMLDivElement);
  const next = render({ phase: 'play' });
  expect(next).toBe(attach);
  hooks.loading = false;
  hooks.index = 0;
  const readyNode = HostGameScreen({ Screen, view: {} as never, width: 1920, height: 1080 });
  const readyTree = (readyNode.type as (props: ScreenProps) => VNode)(readyNode.props as ScreenProps);
  const overlap = (readyTree.props as { children: VNode[] }).children[1];
  const content = (overlap?.props as { children: VNode<{ class: string }> }).children;
  expect(content.props.class).toBe('mounted-game-content');
  expect(content.ref).toBe(attach);
  // Even a repeated ref application must not move an already attached renderer.
  next(element as unknown as HTMLDivElement);
  next(null);
  expect(element.appendChild).toHaveBeenCalledExactlyOnceWith(root);
});

it('PLAT-034 component screens receive a provider registration callback', () => {
  const Screen = () => null;
  const node = HostGameScreen({ Screen, view: {} as never, width: 1920, height: 1080 });
  expect(node.type).toBe(Screen);
  expect((node.props as ScreenProps).contentBounds).toBeTypeOf('function');
});

it('TR-054 keeps the previous renderer visible until the replacement is ready', async () => {
  const nodes: { style: { visibility?: string }; append: ReturnType<typeof vi.fn>; remove: ReturnType<typeof vi.fn> }[] = [];
  vi.stubGlobal('document', { createElement: () => { const node = { style: {}, append: vi.fn(), remove: vi.fn() }; nodes.push(node); return node; } });
  let finish = () => { /* Resolved below. */ };
  const first = { ready: Promise.resolve(), update: vi.fn(), destroy: vi.fn() };
  const next = { ready: new Promise<void>(resolve => { finish = resolve; }), update: vi.fn(), destroy: vi.fn() };
  const render = (screen: MountedHostScreen) => {
    hooks.index = 0; hooks.effects = [];
    const node = HostGameScreen({ Screen: screen, view: {} as never, width: 1920, height: 1080 });
    (node.type as (props: ScreenProps) => VNode)(node.props as ScreenProps);
    const effect = hooks.effects[1];
    if (!effect) throw new Error('Missing preparation effect');
    return effect();
  };
  const cleanup = render({ mount: () => first });
  await Promise.resolve();
  expect(nodes[1]?.style.visibility).toBe('');
  if (cleanup) cleanup();
  render({ mount: () => next });
  expect(first.destroy).not.toHaveBeenCalled();
  expect(nodes[2]?.style.visibility).toBe('hidden');
  finish(); await Promise.resolve();
  expect(first.destroy).toHaveBeenCalledOnce();
  expect(nodes[2]?.style.visibility).toBe('');
});

it('PERF-001 unmount hides and pauses immediately while deferring destruction', async () => {
  const frames: (() => void)[] = [];
  const idle: (() => void)[] = [];
  vi.stubGlobal('requestAnimationFrame', (callback: () => void) => { frames.push(callback); });
  vi.stubGlobal('requestIdleCallback', (callback: () => void) => { idle.push(callback); });
  const nodes: { style: { visibility?: string }; append: ReturnType<typeof vi.fn>; remove: ReturnType<typeof vi.fn> }[] = [];
  vi.stubGlobal('document', { createElement: () => { const node = { style: {}, append: vi.fn(), remove: vi.fn() }; nodes.push(node); return node; } });
  const screen = { ready: Promise.resolve(), update: vi.fn(), pause: vi.fn(), destroy: vi.fn() };
  const node = HostGameScreen({ Screen: { mount: () => screen }, view: {} as never, width: 1920, height: 1080 });
  (node.type as (props: ScreenProps) => VNode)(node.props as ScreenProps);
  const prepareCleanup = hooks.effects[1]?.();
  const unmount = hooks.effects[2]?.();
  await Promise.resolve();
  if (prepareCleanup) prepareCleanup();
  if (unmount) unmount();
  expect(nodes[1]?.style.visibility).toBe('hidden'); expect(screen.pause).toHaveBeenCalledOnce();
  expect(screen.destroy).not.toHaveBeenCalled();
  frames.shift()?.(); frames.shift()?.(); expect(screen.destroy).not.toHaveBeenCalled();
  idle.shift()?.(); expect(screen.destroy).toHaveBeenCalledOnce(); expect(nodes[1]?.remove).toHaveBeenCalledOnce();
});

it('PLAT-034 real view fields register incoming keys including tutorial steps without a DOM', () => {
  const Screen = () => null;
  const boxes = [{ x: 92, y: 117, width: 1002, height: 722 }];
  const render = (view: unknown) => {
    hooks.index = 0;
    return (HostGameScreen({ Screen, view: view as never, width: 1920, height: 1080 }).props as ScreenProps).contentBounds;
  };
  try {
    const pick = render({ phase: 'pick' });
    pick?.(() => []);
    expect(measureContent('pick:::')).toEqual([]);
    const tutorial = render({ phase: 'tutorial', round: 1, tutorial: { step: 0 } });
    expect(measureContent('tutorial:1::0')).toBeNull();
    tutorial?.(() => boxes);
    expect(measureContent('tutorial:1::0')).toEqual(boxes);
    expect(render({ phase: 'tutorial', round: 1, tutorial: { step: 0 }, tick: 123 })).toBe(tutorial);
    const step = render({ phase: 'tutorial', round: 1, tutorial: { step: 1 } });
    expect(step).not.toBe(tutorial);
    step?.(() => boxes);
    expect(measureContent('tutorial:1::0')).toBeNull();
    expect(measureContent('tutorial:1::1')).toEqual(boxes);
    render({ phase: 'question', round: 2, question: { id: 'q3' } })?.(() => boxes);
    expect(measureContent('question:2:q3:')).toEqual(boxes);
    expect(measureContent('tutorial:1::1')).toBeNull();
  } finally { contentBoundsRegistration().register(null); }
});
