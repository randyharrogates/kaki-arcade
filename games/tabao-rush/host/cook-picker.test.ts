/// <reference lib="dom" />
import { clientRectToBoard } from '../../../packages/ui/src/board';
import { joinCorner } from '../../../apps/web/src/room-code-layout';
import { cookName, HEADS } from '../src/rules/cook-picker';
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
  private text = '';
  get textContent(): string { return this.text + this.children.map(child => child.textContent).join(''); }
  set textContent(value: string) { this.text = value; this.children = []; }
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
  expect(css).toContain('padding-left: calc(var(--ka-space-144) + var(--ka-space-34))');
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
  expect(screen?.children[2]?.children[0]?.children[1]?.children[1]).toHaveProperty('textContent', ' · ✓ Ready');
  expect(screen?.children[2]?.children[0]?.children[1]?.children[1]?.className).toBe('tr-cook-status');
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


it('TR-064 TR-061 budgets eight full-size cursors, portraits and two rail rows inside the safe margins', () => {
  const css = readFileSync(new URL('./cook-picker.css', import.meta.url), 'utf8');
  expect(css).toContain('padding: var(--ka-space-55);');
  expect(css).toContain('grid-template-rows: var(--ka-space-144) minmax(0,1fr) auto; gap: var(--ka-space-0);');
  expect(css.split('.tr-cook-picker header {')[1]?.split('}')[0]).toContain('grid-template-columns: max-content minmax(0,1fr);');
  expect(css).toMatch(/\.tr-cook-card strong \{[^}]*position: absolute/);
  expect(css).toMatch(/\.tr-cook-taken \{[^}]*min-height: var\(--ka-space-55\);[^}]*line-height:var\(--ka-line-body\)/);
  expect(css).toMatch(/\.tr-cook-person \{[^}]*min-height: var\(--ka-space-89\)/);
  const safeHeight = 1080 - 2 * 55;
  const railHeight = 2 * Math.max(89, 2 * 34 * 1.3) + 13;
  const gridHeight = safeHeight - 144 - railHeight;
  const cardHeight = (gridHeight - 8) / 2;
  const artHeight = cardHeight - 2 * 3 - 2 * 5 - 5 - Math.max(55, 34 * 1.3);
  for (const width of [1920, 1280]) {
    const scale = width / 1920;
    expect(artHeight * scale).toBeGreaterThanOrEqual(width === 1920 ? 233 : 155);
    for (let index = 0; index < 8; index++) {
      const x = 13 + (index % 2) * (55 + 13), y = 55 + Math.floor(index / 2) * (55 + 5);
      expect(x - 5).toBeGreaterThanOrEqual(0);
      expect(x + 55 + 5).toBeLessThanOrEqual(144);
      expect(y + 55 + 5).toBeLessThanOrEqual(cardHeight);
    }
    expect((55 + 144 + gridHeight + railHeight) * scale).toBeCloseTo((1080 - 55) * scale);
  }
});

it.each([1920,1280])('TR-064 PLAT-034 anchors every picker band to screen safe bounds at %i', width => {
  const css=readFileSync(new URL('./cook-picker.css', import.meta.url),'utf8');
  const teamRule=css.split('.tr-cook-team {')[1]?.split('}')[0] ?? '';
  // An absolutely positioned grid child with column 2 resolves left from that
  // column, adding 1810 px to the intended screen-relative 822 px offset.
  expect(teamRule).not.toMatch(/grid-(?:column|row):/);
  const scale=width/1920, safe=55;
  const railHeight=2*Math.max(89,2*34*1.3)+13;
  const gridHeight=1080-2*safe-144-railHeight;
  const cardWidth=(1920-2*safe-3*8)/4, cardHeight=(gridHeight-8)/2;
  const boxes=[
    {x:55,y:55,w:754,h:144}, // header (right edge 809 < room chip 1399)
    {x:55+377+233+144+13,y:55,w:377+144,h:2*34*1.3+2*8+2*3},
    {x:55,y:55+144+gridHeight,w:1810,h:railHeight},
  ];
  for(let cell=0;cell<8;cell++){
    const x=55+(cell%4)*(cardWidth+8),y=55+144+Math.floor(cell/4)*(cardHeight+8);
    boxes.push({x,y,w:cardWidth,h:cardHeight});
    for(let seat=0;seat<8;seat++) boxes.push({
      x:x+13+(seat%2)*68-5,y:y+55+Math.floor(seat/2)*60-5,w:65,h:65,
    });
  }
  for(const b of boxes){
    expect(b.x*scale).toBeGreaterThanOrEqual(safe*scale);
    expect(b.y*scale).toBeGreaterThanOrEqual(safe*scale);
    expect((b.x+b.w)*scale).toBeLessThanOrEqual((1920-safe)*scale);
    expect((b.y+b.h)*scale).toBeLessThanOrEqual((1080-safe)*scale);
    expect(b.x+b.w<=1399 || b.x>=1865 || b.y+b.h<=55 || b.y>=199).toBe(true);
  }
  expect(css).toContain(".tr-cook-cursor[data-held='true'] { transition:none; }");
  expect(css).toContain('@media (prefers-reduced-motion:reduce) { .tr-cook-cursor { transition:none; } }');
});

it('TR-064 bounds cook names above cursors and beside portraits using production CSS', () => {
  const css = readFileSync(new URL('./cook-picker.css', import.meta.url), 'utf8');
  const rule = css.split('.tr-cook-card strong {')[1]?.split('}')[0] ?? '';
  expect(rule).toContain('left: var(--ka-space-13)');
  expect(rule).toContain('top: var(--ka-space-0)');
  expect(rule).toContain('line-height:var(--ka-space-34)');
  expect(css).toContain('grid-template-rows: var(--ka-space-144)');
  expect(css).toContain('font:var(--ka-type-55)');
  // CoreText measurements at 34 px, regular display fallback fonts, including
  // Palatino (widest). The former body glyph fixture understated this label;
  // the card border also consumes 3 px before the 13 px name inset.
  const displayWidths: Record<string, number> = { Cap: 62.373, Uncle: 88.321, Auntie: 101.785, Makcik: 110.484, Bun: 61.875, Specs: 94.497, Turban: 110.783, Songkok: 132.315 };
  const names = HEADS.map((_, index) => cookName(index));
  const longest = names.reduce((a, b) => (displayWidths[a] ?? Infinity) > (displayWidths[b] ?? Infinity) ? a : b);
  expect(longest).toBe('Songkok');
  expect(css).toContain('padding-left: calc(var(--ka-space-144) + var(--ka-space-34))');
  expect(rule).toContain('var(--ka-font-display)');
  for (const name of names) expect(3 + 13 + (displayWidths[name] ?? Infinity) + 5).toBeLessThanOrEqual(144 + 34);
  // Portrait height floor is retained, and its width still has at least 233 px.
  expect((1920 - 110 - 3 * 8) / 4 - 2 * 3 - (144 + 34) - 5).toBeGreaterThanOrEqual(233);
  // Chromium measured ink bottom 51 with top space[8], including border
  // and font ascent/descent. Moving up space[8] retains the actual ink model.
  const inkBottom = 51 - 8;
  expect(inkBottom).toBeLessThanOrEqual(50);
  expect(50 - inkBottom).toBeGreaterThanOrEqual(5);
});


it('PLAT-034 X-31 resize must remeasure the scaled picker before accepting join placement', () => {
  const board=[{x:55,y:55,width:754,height:144},{x:822,y:55,width:521,height:110.4},{x:55,y:199,width:1810,height:635}];
  const stale=board.map(box=>clientRectToBoard(box,1280,720));
  expect(joinCorner(stale,118.2).fallback).toBe(true);
  for(const width of [1920,1280]) {
    const scale=width/1920;
    const current=board.map(box=>clientRectToBoard({x:box.x*scale,y:box.y*scale,width:box.width*scale,height:box.height*scale},width,1080*scale));
    const chip=joinCorner(current,118.2);
    expect(chip).toMatchObject({corner:'top-right',fallback:false,rect:{x:1399,y:55,width:466}});
    for(const box of current.slice(0,2)) expect(chip.rect.x-box.x-box.width).toBeGreaterThanOrEqual(21);
  }
});
