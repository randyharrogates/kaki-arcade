import { runInNewContext } from 'node:vm';
import type { Page } from 'playwright';
import { expect, it } from 'vitest';
import { assertTileFrame, leaveGeometry } from './C-09-game-picker.mjs';

interface Rect { left: number; top: number; right: number; bottom: number }
const titleRect: Rect = { left: 30, top: 30, right: 500, bottom: 100 };
class Effect {
  getKeyframes() { return [{ opacity: 0 }, { opacity: 1 }]; }
}
class Ink {
  parentElement: Ink | null = null;
  opacity = 1;
  running = true;
  constructor(public tagName: string, public className = '', public rect = titleRect) {}
  matches(selector: string): boolean {
    if (selector === '[inert][aria-hidden="true"]') return this.className === 'outgoing';
    return selector.split(', ').some(s => s.startsWith('.') ? this.className === s.slice(1) : this.tagName.toLowerCase() === s);
  }
  closest(selector: string): Ink | null { return this.matches(selector) ? this : this.parentElement?.closest(selector) ?? null; }
  getAnimations() { return [{ effect: new Effect(), playState: this.running ? 'running' : 'finished' }]; }
  getBoundingClientRect() { return this.rect; }
}
function fixture() {
  const header = new Ink('HEADER');
  const overlap = new Ink('DIV', 'overlap'); overlap.parentElement = header;
  const incoming = new Ink('DIV', 'incoming'); incoming.parentElement = overlap; incoming.opacity = 0.2;
  const outgoing = new Ink('DIV', 'outgoing'); outgoing.parentElement = overlap; outgoing.opacity = 0.8;
  const title = new Ink('H1'); title.parentElement = incoming;
  const oldTitle = new Ink('H1'); oldTitle.parentElement = outgoing;
  const texts = [
    { textContent: 'Wok the Fudge starts with ○', parentElement: title },
    { textContent: 'Pick a game', parentElement: oldTitle },
  ];
  const page = { evaluate: (fn: (...args: never[]) => unknown) => {
    const document = {
      documentElement: header,
      querySelector: (selector: string) => selector === '.picker-screen header' ? header : null,
      querySelectorAll: () => [],
      createTreeWalker: () => { let index = -1; return { nextNode: () => texts[++index], get currentNode() { return texts[index]; } }; },
      createRange: () => { let current = title; return {
        selectNodeContents: (node: typeof texts[number]) => { current = node.parentElement; },
        getClientRects: () => [current.rect],
      }; },
    };
    return Promise.resolve(structuredClone(runInNewContext(`(${String(fn)})('expand')`, {
      document, NodeFilter: { SHOW_TEXT: 4 }, KeyframeEffect: Effect,
      getComputedStyle: (element: Ink) => ({ opacity: String(element.opacity), visibility: 'visible', display: 'block',
        overflowX: 'visible', overflowY: 'visible', clipPath: 'none', getPropertyValue: () => '0.2' }),
    }) as unknown));
  } } as unknown as Page;
  return { page, incoming, outgoing, title, oldTitle, texts, header };
}
it('NFR-DES permits corresponding live header crossfade titles', async () => {
  await expect(assertTileFrame(fixture().page, 'expand')).resolves.toBeUndefined();
});
it.each(['incoming', 'outgoing'] as const)('NFR-DES rejects either %s title colliding with static hints/count', async layer => {
  const f = fixture();
  const hint = new Ink('P', 'host-hints'); hint.parentElement = f.header;
  f.texts.push({ textContent: '○ Start · × Back', parentElement: hint });
  f[layer === 'incoming' ? 'outgoing' : 'incoming'].opacity = 0;
  await expect(assertTileFrame(f.page, 'expand')).rejects.toThrow('○ Start · × Back');
});
it('NFR-DES rejects title/subtitle collisions across fading layers', async () => {
  const f = fixture(); f.oldTitle.tagName = 'P';
  await expect(assertTileFrame(f.page, 'expand')).rejects.toThrow('Overlapping header text');
});
it('NFR-DES rejects same-layer collisions', async () => {
  const f = fixture(); f.oldTitle.parentElement = f.incoming;
  await expect(assertTileFrame(f.page, 'expand')).rejects.toThrow('Overlapping header text');
});
it('NFR-DES rejects overlap after the fade stops and ignores fully transparent ink', async () => {
  const f = fixture(); f.outgoing.running = false;
  await expect(assertTileFrame(f.page, 'expand')).rejects.toThrow('Overlapping header text');
  f.outgoing.opacity = 0;
  await expect(assertTileFrame(f.page, 'expand')).resolves.toBeUndefined();
});

async function leaveFailure(overrides: Partial<{ width: number; height: number; fontSize: string; left: number; clearance: number; clipped: boolean }> = {}) {
  const values = { width: 89, height: 68, fontSize: '13px', left: 466, clearance: 21, clipped: false, ...overrides };
  const box = { left: values.left, top: 3, right: values.left + values.width, bottom: 3 + values.height, width: values.width, height: values.height };
  const button = { closest: () => true, classList: { contains: () => true } };
  const other = { tagName: 'BUTTON', id: 'choose', className: 'console-face', textContent: 'Choose', getAttribute: () => 'Choose', closest: () => false };
  const page = {
    locator: () => ({ count: () => Promise.resolve(0), evaluate: () => Promise.resolve(true) }),
    getByRole: () => ({ evaluate: (fn: (...args: never[]) => unknown) => {
      // Substitute only the browser helper import; execute the real measurement/assertion body.
      const code = String(fn).replace(/await (?:import|__vite_ssr_dynamic_import__)\(geometryPath\)/, 'geometryHelpersMock');
      return Promise.resolve(runInNewContext(`(${code})(button, '')`, {
        button, innerWidth: 568, innerHeight: 320,
        getComputedStyle: () => ({ fontSize: values.fontSize }),
        document: { querySelectorAll: () => [button, other] },
        geometryHelpersMock: { labelClipped: () => values.clipped, hitBox: (element: unknown) => element === button ? box : {
          left: box.left, right: box.right, top: box.bottom + values.clearance, bottom: box.bottom + values.clearance + 89, width: 89, height: 89,
        } },
      }) as Promise<unknown>).then(value => structuredClone(value));
    } }),
  } as unknown as Page;
  const failures: Error[] = [];
  const check = (async (_label: string, run: () => unknown) => {
    try { await run(); } catch (error) { if (error instanceof Error) failures.push(error); else throw error; }
  }) as Parameters<typeof leaveGeometry>[1];
  await leaveGeometry(page, check);
  return failures.map(error => error.message).join('\n');
}
it('CTRL-005 accepts the decided compact Leave target and keeps the 21px clearance', async () => {
  expect(await leaveFailure()).toBe('');
  const failure = await leaveFailure({ clearance: 9 });
  expect(failure).toContain('clearance:');
  expect(failure).toContain('choose');
  expect(failure).toContain('"actual":9');
  expect(failure).toContain('"required":21');
});
it('CTRL-005 reports every failed Leave dimension, label and viewport subcondition with numbers', async () => {
  const failure = await leaveFailure({ width: 88, height: 67, fontSize: '12px', left: 500, clipped: true });
  for (const detail of ['target width', 'target height', 'label size', 'viewport fit', 'label clipped', '"width":88', '"height":67', '12px']) expect(failure).toContain(detail);
});
