import { PHI } from '@kaki/ui';
import { expect, it, vi, afterEach } from 'vitest';
import type { VNode } from 'preact';
import { fadeChip } from './room-code-fade';
import { RoomCode } from './room-code';
import { adaptiveCorner } from './room-code-layout';
import { kitchenDrawnBounds, kitchenFit } from '../../../games/tabao-rush/host/content-bounds';
import { panelContentReservations } from '../../../games/tabao-rush/host/panels';
import { roomSlot } from '../../../games/tabao-rush/host/card-layout';

// Execute the component's measurement and reveal layout effects in Node, without a DOM.
const hooks = vi.hoisted(() => ({ states: [] as unknown[], refs: [] as { current: unknown }[],
  stateIndex: 0, refIndex: 0, effects: [] as (() => unknown)[], mismatch: vi.fn(() => false), measure: vi.fn() }));
vi.mock('./room-code-measure', () => ({ measureContent: hooks.measure, contentBoundsKeyMismatch: hooks.mismatch, subscribeContentBounds: vi.fn() }));
vi.mock('preact/hooks', () => ({
  useState: (initial: unknown) => {
    const index = hooks.stateIndex++;
    if (!(index in hooks.states)) hooks.states[index] = typeof initial === 'function' ? (initial as () => unknown)() : initial;
    return [hooks.states[index], (next: unknown) => { hooks.states[index] = typeof next === 'function' ? (next as (old: unknown) => unknown)(hooks.states[index]) : next; }];
  },
  useRef: (initial: unknown) => hooks.refs[hooks.refIndex++] ?? (hooks.refs[hooks.refIndex - 1] = { current: initial }),
  useMemo: (make: () => unknown) => make(),
  useEffect: vi.fn(), useLayoutEffect: (effect: () => unknown) => { hooks.effects.push(effect); },
}));
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
function harness(boxes: Parameters<typeof adaptiveCorner>[0], joining = false) {
  hooks.mismatch.mockReturnValue(false); hooks.states = []; hooks.refs = []; hooks.measure.mockReturnValue(boxes);
  let settle: () => void = () => undefined;
  vi.stubGlobal('window', { setTimeout: vi.fn((callback: () => void) => { settle = callback; return 1; }) });
  const displays = { get: () => ({ gameId: 'tabao-rush', Screen: Object.assign(() => null, { showsJoinAddress: () => joining }), view: { phase: joining ? 'pick' : 'tutorial' } }) } as unknown as Parameters<typeof RoomCode>[0]['displays'];
  const render = () => {
    hooks.stateIndex = 0; hooks.refIndex = 0; hooks.effects = [];
    return RoomCode({ displays, codeGroups: ['ABCD', 'EFGH'], joinLink: 'http://localhost:6950/play', playing: true });
  };
  render();
  const chip = { getBoundingClientRect: () => ({width:466,height:112.2}), style: { visibility: '' }, querySelector: () => null, removeAttribute: vi.fn() };
  const live = hooks.refs[0];
  if (!live) throw Error('Missing live chip ref');
  live.current = chip;
  const measure = () => { const effect = hooks.effects[1]; if (!effect) throw Error('Missing measurement effect'); effect(); };
  const reveal = () => { const effect = hooks.effects[2]; if (!effect) throw Error('Missing visibility effect'); effect(); };
  return { render, measure, reveal, chip, reset: () => { hooks.effects[0]?.(); }, settle: () => { settle(); } };
}
it('PLAT-034 measured tutorial bottom-left reveals without rechecking stale bounds', () => {
  const source = kitchenDrawnBounds(8, 6);
  const h = harness([{ ...source, x: source.x - Math.round((1920 - 1187) / 2) }, { x: 1208, y: 55, width: 657, height: 970 }]);
  h.measure(); h.render();
  hooks.measure.mockReturnValue([{ x: 0, y: 0, width: 1920, height: 1080 }]);
  h.reveal();
  expect(hooks.states[3]).toMatchObject({ corner: 'bottom-left' });
  expect(h.chip.style.visibility).toBe('');
  expect(hooks.measure).toHaveBeenCalledTimes(1);
});
it('PLAT-034 settled fallback stays visible through resize remeasurement without a slow pass', () => {
  const h = harness([{ x: 0, y: 0, width: 1920, height: 1080 }]);
  h.measure();
  expect(h.chip.style.visibility).toBe('hidden');
  h.settle();
  const tree = h.render(); h.reveal();
  const aside = (tree?.props as { children: VNode }).children;
  expect(aside.props).toMatchObject({ 'data-fit': 'fallback', 'data-compact': 'true', 'data-corner': 'top-right' });
  expect(h.chip.style.visibility).toBe('');
  const placed = hooks.states[3];
  h.measure();
  expect(hooks.states[3]).toBe(placed);
  expect(h.chip.style.visibility).toBe('');
  h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('');
  h.measure();
  expect(h.chip.style.visibility).toBe('');
  expect(hooks.states[3]).toBe(placed);
});
it('PLAT-034 unsafe stale chip hides only until the immediate kitchen placement commits', () => {
  const h = harness([]); h.measure(); h.render(); h.reveal();
  hooks.measure.mockReturnValue([kitchenFit(11, 6).bounds, ...panelContentReservations(false, true)]);
  h.measure();
  expect(h.chip.style.visibility).toBe('hidden');
  h.render(); h.reveal();
  expect(hooks.states[3]).toMatchObject({ rect: roomSlot() });
  expect(h.chip.style.visibility).toBe('');
  const placed = hooks.states[3];
  h.measure();
  expect(hooks.states[3]).toBe(placed);
  expect(h.chip.style.visibility).toBe('');
});

it('PLAT-034 real switch sweep, cards and exiting tutorial rail hide provisional fallback until settled', () => {
  const h = harness([]); h.measure(); h.render(); h.reveal();
  const sweep = { x: -88, y: 60, width: 1692.6432531322764, height: 779 };
  hooks.measure.mockReturnValue([sweep, ...panelContentReservations(false, true), { x: 1208, y: 55, width: 657, height: 970 }]);
  h.measure(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('hidden');
  h.settle(); h.render(); h.reveal();
  expect(hooks.states[3]).toMatchObject({ fallback: true, corner: 'top-right' });
  expect(h.chip.style.visibility).toBe('');
});
it('PLAT-034 Rabakz-style provider re-registration preserves a safe crossfade through two immediate measures', () => {
  const h = harness([]); h.measure(); h.render(); h.reveal();
  const cancel = vi.fn();
  const animation = () => ({ cancel, finished: new Promise<void>(() => undefined) });
  const remove = vi.fn();
  const old = { style: { left: '55px', top: '55px', width: '301px', height: '89px' }, dataset: {}, setAttribute: vi.fn(), remove, animate: animation } as unknown as HTMLElement;
  const incoming = vi.fn(animation);
  const current = { parentElement: { append: vi.fn() }, animate: incoming } as unknown as HTMLElement;
  const cleanup = fadeChip(old, current);
  const stop = vi.fn(cleanup);
  const snapshot = hooks.refs[1]; if (!snapshot) throw Error('Missing snapshot'); snapshot.current = old;
  const owner = hooks.refs[2]; if (!owner) throw Error('Missing fade owner'); owner.current = stop;
  const placed = hooks.states[3];
  h.measure(); h.render(); h.measure();
  expect(hooks.states[3]).toBe(placed);
  expect(stop).not.toHaveBeenCalled();
  expect(remove).not.toHaveBeenCalled();
  expect(cancel).not.toHaveBeenCalled();
  expect(incoming).toHaveBeenCalledOnce();
  cleanup();
});

it('PLAT-034 first tutorial entry stays hidden until incoming kitchen bounds arrive', () => {
  const h = harness([]);
  // A keyed provider returns null until the incoming tutorial has published.
  hooks.measure.mockImplementation((key: string) => key === 'tutorial:::' ? null : []);
  h.measure(); h.render(); h.reveal();
  expect(hooks.states[3]).toBeNull();
  expect(h.chip.style.visibility).toBe('hidden');
  hooks.measure.mockReturnValue([{ x: 92, y: 117.48, width: 1002, height: 721.52 }, { x: 1208, y: 55, width: 657, height: 970 }]);
  h.measure(); h.render(); h.reveal();
  expect(hooks.states[3]).toMatchObject({ corner: 'bottom-left' });
  expect(h.chip.style.visibility).toBe('');
});

it('PLAT-034 stale-key null hides live chip while preserving outgoing snapshot and fade', () => {
  const h = harness([]); h.measure(); h.render(); h.reveal();
  const snapshot = { remove: vi.fn() };
  const stop = vi.fn();
  const previous = hooks.refs[1], fade = hooks.refs[2];
  if (!previous || !fade) throw Error('Missing snapshot/fade refs');
  previous.current = snapshot; fade.current = stop;
  hooks.mismatch.mockReturnValue(true);
  hooks.measure.mockReturnValue(null);
  h.measure(); h.settle(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('hidden');
  expect(previous.current).toBe(snapshot);
  expect(snapshot.remove).not.toHaveBeenCalled();
  expect(stop).not.toHaveBeenCalled();
});

it('PLAT-034 join component measures its rendered height and publishes real corner/fit', () => {
  const boxes=[{x:21,y:21,width:754,height:152},{x:21,y:194,width:1878,height:687},{x:822,y:55,width:521,height:105}];
  const h=harness(boxes,true);
  h.measure();
  const tree=h.render();
  h.reveal();
  const aside=(tree?.props as {children:VNode}).children;
  expect(aside.props).toMatchObject({'data-fit':'fits','data-corner':'top-right'});
  expect(hooks.states[3]).toMatchObject({rect:{height:h.chip.getBoundingClientRect().height},compact:false});
  expect(hooks.measure).toHaveBeenCalled();
  hooks.measure.mockReturnValue([{x:0,y:0,width:1920,height:1080}]);
  h.measure();h.settle();
  const blocked=h.render();
  expect(((blocked?.props as {children:VNode}).children).props).toMatchObject({'data-fit':'fallback'});
});


it('PLAT-034 final resize retains settled fallback through old-scale fits and provider withdrawal', () => {
  // finalCardModel: 860 * PHI by 860, centred in the 1920 by 1080 artboard.
  const panel = { x: (1920 - 860 * PHI) / 2, y: 110,
    width: 860 * PHI, height: 860 };
  const h = harness([panel]);
  h.measure(); h.settle(); h.render(); h.reveal();
  const settled = hooks.states[3];
  const stale = Object.fromEntries(Object.entries(panel).map(([key, value]) => [key, value * 1.5])) as typeof panel;
  expect(adaptiveCorner([stale])).toMatchObject({ fallback: false });
  hooks.measure.mockReturnValue([stale]);
  h.measure(); h.render(); h.reveal();
  expect(hooks.states[3]).toBe(settled);
  expect(h.chip.style.visibility).toBe('');
  hooks.measure.mockReturnValue(null);
  h.measure(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('');
  hooks.measure.mockReturnValue([panel]);
  h.measure(); h.render(); h.reveal();
  expect(hooks.states[3]).toBe(settled);
  expect(h.chip.style.visibility).toBe('');
  h.settle(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('');
});

it('PLAT-034 a new screen fallback still waits for settlement', () => {
  const boxes = [{ x: 0, y: 0, width: 1920, height: 1080 }];
  const h = harness(boxes); h.measure(); h.settle(); h.render(); h.reveal();
  hooks.states[0] = { gameId: 'tabao-rush', hasScreen: true, waiting: false, screenKey: 'final:::' };
  h.render(); h.measure(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('hidden');
  h.settle(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('');
});

it('PLAT-034 a resized join fallback commits its changed footprint without hiding', () => {
  const h = harness([{ x: 0, y: 0, width: 1920, height: 1080 }], true);
  h.measure(); h.settle(); h.render(); h.reveal();
  const previous = hooks.states[3];
  h.chip.getBoundingClientRect = () => ({ width: 466, height: 144 });
  h.measure();
  expect(h.chip.style.visibility).toBe('');
  h.render(); h.reveal();
  expect(hooks.states[3]).not.toBe(previous);
  expect(hooks.states[3]).toMatchObject({ fallback: true, rect: { height: 144 } });
  expect(h.chip.style.visibility).toBe('');
});


it('PLAT-034 leaving settled fallback discards an unsafe outgoing snapshot', () => {
  const h = harness([{ x: 0, y: 0, width: 1920, height: 1080 }]);
  h.measure(); h.settle(); h.render(); h.reveal();
  const remove = vi.fn();
  const rect = adaptiveCorner([{ x: 0, y: 0, width: 1920, height: 1080 }]).rect;
  const snapshot = { style: { left: String(rect.x), top: String(rect.y), width: String(rect.width), height: String(rect.height) }, remove };
  const previous = hooks.refs[1]; if (!previous) throw Error('Missing snapshot');
  previous.current = snapshot;
  // Top-right stays blocked, but bottom-right is now free.
  hooks.measure.mockReturnValue([{ x: 1500, y: 34, width: 365, height: 200 }]);
  h.measure();
  expect(previous.current).toBe(snapshot); // Immediate pass retains fallback.
  h.settle();
  expect(hooks.states[3]).toMatchObject({ corner: 'bottom-right', compact: false });
  expect((hooks.states[3] as { fallback?: boolean }).fallback === true).toBe(false);
  expect(previous.current).toBeNull();
  expect(remove).toHaveBeenCalledOnce();
});

it('PLAT-034 a replacement provider key hides even a settled fallback', () => {
  const h = harness([{ x: 0, y: 0, width: 1920, height: 1080 }]);
  h.measure(); h.settle(); h.render(); h.reveal();
  hooks.measure.mockReturnValue(null);
  hooks.mismatch.mockReturnValue(true);
  h.measure(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('hidden');
  h.settle();
  expect(h.chip.style.visibility).toBe('hidden');
});

it('PLAT-034 same-key mode reset revokes settled fallback visibility and screen provenance', () => {
  const h = harness([{ x: 0, y: 0, width: 1920, height: 1080 }]);
  h.measure(); h.settle(); h.render(); h.reveal();
  h.reset(); h.render(); h.measure(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('hidden');
  expect(hooks.states[3]).toBeNull();
  h.settle(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('');
});


it('PLAT-034 no provider stays hidden immediately and gets the settled compact fallback', () => {
  const h = harness([]);
  hooks.measure.mockReturnValue(null);
  h.measure(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('hidden');
  expect(hooks.states[3]).toBeNull();
  h.settle(); h.render(); h.reveal();
  expect(hooks.states[3]).toMatchObject({compact: true, fallback: true});
  expect(h.chip.style.visibility).toBe('');
});


it('PLAT-034 no-provider picker first visible chip is the join form', () => {
  const h = harness([], true);
  hooks.measure.mockReturnValue(null);
  h.measure(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('hidden');
  h.settle();
  const tree = h.render(); h.reveal();
  const aside = (tree?.props as { children: VNode }).children;
  expect((aside.props as {children: unknown; class: string}).class).toContain('room-code-join');
  expect((aside.props.children as VNode[])[1]?.type).toBe('span');
  expect(h.chip.style.visibility).toBe('');
});

it('PLAT-034 settled no-provider replacement drops the old corner snapshot without fading it', () => {
  const h = harness([]); h.measure(); h.render();
  const remove = vi.fn(), stop = vi.fn();
  const previous = hooks.refs[1], owner = hooks.refs[2];
  if (!previous || !owner) throw Error('Missing fade refs');
  previous.current = {style: {left: '55', top: '900', width: '301', height: '89'}, remove};
  owner.current = stop;
  hooks.measure.mockReturnValue(null);
  h.measure(); h.settle();
  expect(previous.current).toBeNull();
  expect(remove).toHaveBeenCalledOnce();
  expect(stop).toHaveBeenCalledOnce();
});

it('PLAT-034 pending activation remains hidden even on the settled pass', () => {
  const h = harness([]);
  hooks.measure.mockReturnValue(null); hooks.mismatch.mockReturnValue(true);
  h.measure(); h.settle(); h.render(); h.reveal();
  expect(hooks.states[3]).toBeNull();
  expect(h.chip.style.visibility).toBe('hidden');
});

it('PLAT-034 a provider colliding with an unmeasured fallback hides it immediately', () => {
  const h = harness([]); hooks.measure.mockReturnValue(null);
  h.measure(); h.settle(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('');
  hooks.measure.mockReturnValue([{x: 0, y: 0, width: 1920, height: 1080}]);
  h.measure(); h.render(); h.reveal();
  expect(h.chip.style.visibility).toBe('hidden');
});

it('PLAT-034 pick without a declaration renders only code even with a join link', () => {
  const h = harness([]);
  hooks.states[0] = {gameId: 'fixture', hasScreen: true, waiting: false, screenKey: 'pick:::', showsJoinAddress: false};
  h.render(); h.measure();
  const tree = h.render();
  const aside = (tree?.props as {children: VNode}).children;
  expect((aside.props as {children: unknown; class: string}).class).not.toContain('room-code-join');
  expect((aside.props.children as VNode).type).toBe('strong');
});
