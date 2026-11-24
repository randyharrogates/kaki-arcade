/// <reference lib="dom" />
import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { pulse, exitDuration } from '../../../packages/ui/src/index';
import { EMPTY_SETUP } from '../../../packages/platform/src/index';
import { tabaoRush } from '../src/rules/game';
import { createCookPicker } from './cook-picker';
import type { View } from './model';

// Only the DOM operations the picker needs; animation calls remain observable.
class ElementStub {
  className = '';
  style = {};
  dataset = {};
  hidden = false;
  children: ElementStub[] = [];
  animate = vi.fn();
  attributes = new Map<string, string>();
  getAttribute(name: string) { return this.attributes.get(name) ?? null; }
  setAttribute = vi.fn((name: string, value: string) => { this.attributes.set(name, value); });
  append(...children: ElementStub[]) { this.children.push(...children); }
  querySelector(selector: string): ElementStub | undefined {
    return this.children.find(child => `.${child.className}` === selector);
  }
}

afterEach(() => vi.unstubAllGlobals());

it.each([false, true])('TR-064 TR-061 cursor and Ready confirmation respect reduced motion %s', reduced => {
  vi.stubGlobal('document', { createElement: () => new ElementStub() });
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
  const root = new ElementStub();
  const picker = createCookPicker(root as unknown as HTMLElement, new Map());
  const state = tabaoRush.init(42, [{ id: 'p1', seat: 1, name: 'Cook', colour: 'seat-1' }], {}, EMPTY_SETUP);
  const base = tabaoRush.publicView(state) as View;
  picker.update(base, 1920, 1080);
  const layer = root.children[0]?.children[1]?.children[8];
  const badge = layer?.children[0];
  expect(badge).toHaveProperty('textContent', '1');
  expect(badge?.animate).not.toHaveBeenCalled();
  const view = {...base,picks:(base.picks ?? []).map(p=>({...p,ready:true}))};
  picker.update(view,1920,1080);
  if (reduced) expect(badge?.animate).not.toHaveBeenCalled();
  else { const motion = pulse(); expect(badge?.animate).toHaveBeenCalledExactlyOnceWith(motion.keyframes,motion.options); }
  picker.update(view,1920,1080);
  expect(badge?.animate).toHaveBeenCalledTimes(reduced ? 0 : 1);
  const css = readFileSync(new URL('./cook-picker.css', import.meta.url), 'utf8');
  expect(css).toContain('transition:transform var(--ka-duration-base) var(--ka-ease-in-out)');
  expect(css).toContain("[data-held='true'] { transition:none; }");
  expect(css).toContain('@media (prefers-reduced-motion:reduce)');
});

it('TR-064 TR-061 all eight cursors share two columns with token gaps without allocating nodes on publication', () => {
  const createElement = vi.fn(()=>new ElementStub());
  vi.stubGlobal('document',{createElement});
  vi.stubGlobal('matchMedia',()=>({matches:true}));
  const root = new ElementStub(), picker = createCookPicker(root as unknown as HTMLElement,new Map());
  const state = tabaoRush.init(42,Array.from({length:8},(_,i)=>({id:String(i),seat:i+1,name:'Cook',colour:'seat-1' as const})),{},EMPTY_SETUP);
  const base = tabaoRush.publicView(state) as View;
  const view = {...base,picks:(base.picks ?? []).map(p=>({...p,cursor:0}))};
  const mounts = createElement.mock.calls.length;
  picker.update(view,1280,720); picker.update(view,1280,720);
  expect(createElement.mock.calls).toHaveLength(mounts);
  const grid = root.children[0]?.children[1];
  const badges = grid?.children.slice(8).map(layer=>layer.children[0]);
  expect(badges).toHaveLength(8);
  expect(new Set(badges?.map(b=>JSON.stringify(b?.style))).size).toBe(8);
  badges?.forEach((badge,index) => {
    expect(badge?.style).toHaveProperty('top', `calc(var(--ka-space-55) + ${String(Math.floor(index / 2))} * (var(--ka-space-55) + var(--ka-space-5)))`);
    expect(badge?.style).toHaveProperty('left', `calc(var(--ka-space-13) + ${String(index % 2)} * (var(--ka-space-55) + var(--ka-space-13)))`);
  });
  const css = readFileSync(new URL('./cook-picker.css', import.meta.url), 'utf8');
  expect(css).toMatch(/\.tr-cook-art \{[^}]*margin-top: var\(--ka-space-5\)/);
  expect(css).toContain('outline-offset:0');
  const padding=/\.tr-cook-card \{[^}]*padding-left: var\(--ka-space-(\d+)\)/.exec(css)?.[1];
  expect(Number(padding)).toBeGreaterThanOrEqual(13+55+13+55);
  expect(root.children[0]?.style).toHaveProperty('transform', 'translateX(-50%) scale(0.6666666666666666)');
});

it.each([false, true])('TR-064 TR-061 picker exit fades once and hides on completion (reduced=%s)', async reduced => {
  vi.stubGlobal('document', { createElement: () => new ElementStub() });
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
  const root = new ElementStub();
  const picker = createCookPicker(root as unknown as HTMLElement, new Map());
  const state = tabaoRush.init(42, [{ id: 'p1', seat: 1, name: 'Cook', colour: 'seat-1' }], {}, EMPTY_SETUP);
  const view = tabaoRush.publicView(state) as View;
  picker.update(view, 1920, 1080);
  const screen = root.children[0]; if (!screen) throw Error('Missing screen');
  let finish = () => { /* Assigned by the exit promise. */ };
  screen.animate.mockReturnValue({ finished: new Promise<void>(resolve => { finish = resolve; }) });
  const playing = { ...view, phase: 'play' as const };
  picker.update(playing, 1920, 1080);
  picker.update(playing, 1920, 1080);
  expect(screen.hidden).toBe(reduced);
  if (reduced) expect(screen.animate).not.toHaveBeenCalled();
  else {
    expect(screen.animate).toHaveBeenCalledTimes(1);
    expect(screen.animate.mock.calls[0]?.[0]).toEqual([{ opacity: 1 }, { opacity: 0 }]);
    expect(screen.animate.mock.calls[0]?.[1]).toMatchObject({ duration: exitDuration('slow') });
    finish(); await Promise.resolve(); expect(screen.hidden).toBe(true);
  }
});

it.each([false, true])('TR-064 TR-061 first play view leaves the picker hidden (reduced=%s)', reduced => {
  vi.stubGlobal('document', { createElement: () => new ElementStub() });
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
  const root = new ElementStub();
  const picker = createCookPicker(root as unknown as HTMLElement, new Map());
  expect(root.children[0]?.hidden).toBe(true);
  const state = tabaoRush.init(42, [], {}, EMPTY_SETUP);
  picker.update({ ...tabaoRush.publicView(state) as View, phase: 'play' }, 1920, 1080);
  expect(root.children[0]?.hidden).toBe(true);
  expect(root.children[0]?.animate).not.toHaveBeenCalled();
});

it('TR-064 TR-061 TR-053 taken portraits retain tint and owner badge, rail names cooks and team row explains leader focus', () => {
  vi.stubGlobal('document', { createElement: () => new ElementStub() });
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const root = new ElementStub();
  const picker = createCookPicker(root as unknown as HTMLElement, new Map([['cap-mask', 'mask.webp']]));
  const state = tabaoRush.init(42, [
    { id: 'p1', seat: 1, name: 'Randy', colour: 'seat-1' },
    { id: 'p4', seat: 4, name: 'Player 4', colour: 'seat-4' },
  ], {}, EMPTY_SETUP);
  const base = tabaoRush.publicView(state) as View;
  picker.update({ ...base, pickLeader: 'p1', picks: (base.picks ?? []).map(p => ({ ...p, ready: p.player === 'p1' })) }, 1920, 1080);
  const screen = root.children[0], card = screen?.children[1]?.children[0];
  expect(card?.dataset).toHaveProperty('taken', 'true');
  expect(card?.children[1]?.children[1]?.hidden).toBe(false);
  expect(card?.children[1]?.children[1]?.style).toHaveProperty('backgroundColor', 'var(--ka-seat-1)');
  expect(card?.children[3]?.hidden).toBe(false);
  expect(card?.children[3]).toHaveProperty('textContent', '1');
  expect(screen?.children[2]?.children[0]?.children[1]).toHaveProperty('textContent', 'Randy · Cap · ✓ Ready');
  expect(screen?.children[2]?.children[1]?.children[1]).toHaveProperty('textContent', 'Player 4 · choosing');
  expect(screen?.children[3]).toHaveProperty('textContent', 'Leader: ↓ for Team size · 2 cooks');
  const css = readFileSync(new URL('./cook-picker.css', import.meta.url), 'utf8');
  expect(css).not.toContain('--ka-opacity-taken');
});

it('TR-064 TR-061 TR-053 team instructions follow focus and spectators are watching', () => {
  vi.stubGlobal('document', { createElement: () => new ElementStub() });
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const root = new ElementStub();
  const picker = createCookPicker(root as unknown as HTMLElement, new Map());
  const state = tabaoRush.init(42, [{ id: 'p1', seat: 1, name: 'Cook', colour: 'seat-1' }], {}, EMPTY_SETUP);
  const base = tabaoRush.publicView(state) as View;
  picker.update({ ...base, pickLeader: 'p1', picks: base.picks?.map(p => ({ ...p, cursor: 8, teamChoice: 8 })) ?? [] }, 1920, 1080);
  expect(root.children[0]?.children[3]).toHaveProperty('textContent', 'Team size ‹ 8 › · ‹ › to change · Circle confirms · Cross returns');
  picker.update({ ...base, players: base.players.map(p => ({ ...p, spectating: true })) }, 1920, 1080);
  expect(root.children[0]?.children[2]?.children[0]?.children[1]).toHaveProperty('textContent', 'Cook · watching');
  expect(root.children[0]?.children[1]?.children[8]?.hidden).toBe(true);
});


it.each([1, 2])('TR-061 TR-064 team footer names %i cooks with the correct plural', count => {
  vi.stubGlobal('document', { createElement: () => new ElementStub() });
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const root = new ElementStub();
  const picker = createCookPicker(root as unknown as HTMLElement, new Map());
  const players = Array.from({ length: count }, (_, index) => ({
    id: String(index), seat: index + 1, name: 'Cook', colour: 'seat-1' as const,
  }));
  const view = tabaoRush.publicView(tabaoRush.init(42, players, {}, EMPTY_SETUP)) as View;
  picker.update(view, 1920, 1080);
  expect(root.children[0]?.children[3]).toHaveProperty('textContent',
    `Leader: ↓ for Team size · ${String(count)} ${count === 1 ? 'cook' : 'cooks'}`);
});
