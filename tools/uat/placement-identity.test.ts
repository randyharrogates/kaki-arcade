import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it } from 'vitest';

it('CTRL-001/002 excludes only the capture wrapper scroll width, retaining text and viewport faults', () => {
  const source = readFileSync(new URL('../../uat/slices/X-12-rabakz-teams.mjs', import.meta.url), 'utf8');
  const body = source.split("const invalidDescendants = [...node.querySelectorAll('*')].filter(el => !el.closest('.ka-stick')).filter(el => {")[1]?.split('}).map(identity);')[0];
  if (!body) throw new Error('Missing descendant predicate');
  const stick = {};
  const slot = { children: [stick], firstElementChild: stick };
  const box = { left: 5, top: 207, right: 183, bottom: 385, width: 178, height: 178 };
  const element = {
    matches: (selector: string): boolean => selector === 'div.ka-layout-content[data-kind="stick"]',
    children: [slot], firstElementChild: slot, textContent: '',
    getBoundingClientRect: () => box, scrollWidth: 545, clientWidth: 178,
  };
  const invalid = () => runInNewContext(`(el => {${body}})(el)`, {
    el: element, slot, stick,
    getComputedStyle: () => ({ display: 'block', visibility: 'visible' }),
    outsideViewport: (r: typeof box) => r.left < -1 || r.right > 845,
  }) as boolean;
  expect(invalid()).toBe(false);
  element.children.push({} as typeof slot);
  expect(invalid()).toBe(true);
  element.children.pop();
  slot.firstElementChild = {};
  expect(invalid()).toBe(true);
  slot.firstElementChild = stick;
  expect(invalid()).toBe(false);
  element.textContent = 'Label';
  expect(invalid()).toBe(true);
  element.textContent = '';
  element.matches = () => false; // Ordinary label/control/container overflow.
  expect(invalid()).toBe(true);
  element.matches = selector => selector === 'div.ka-layout-content[data-kind="stick"]';
  box.right = 846; // Wrapper bounds are never exempt.
  expect(invalid()).toBe(true);
});

it('PP-005 placement diagnostics identify anonymous spans and their owning controls', () => {
  const source = readFileSync(new URL('../../uat/slices/P-07-full-match.mjs', import.meta.url), 'utf8');
  const body = source.split('const identity = node => {')[1]?.split('\n    };')[0];
  if (!body) throw new Error('Missing identity reporter');
  const node = {
    tagName: 'SPAN', textContent: 'Lock in', attributes: [],
    getAttribute: () => null, getBoundingClientRect: () => ({ left: 5, top: 8, right: 60, bottom: 29, width: 55, height: 21 }),
    clientWidth: 55, clientHeight: 21, scrollWidth: 60, scrollHeight: 21,
    parentElement: { tagName: 'BUTTON', getAttribute: (key: string) => ({ class: 'ka-layout-target', 'data-target': 'lock', 'aria-label': 'Lock in' })[key] },
  };
  const report = runInNewContext(`(node => {${body}})(node)`, { node, getComputedStyle: () => ({ overflowX: 'visible', overflowY: 'visible' }) }) as Record<string, unknown>;
  expect(report).toMatchObject({ tag: 'span', class: null, text: 'Lock in', client: [55, 21], scroll: [60, 21], parent: { target: 'lock', ariaLabel: 'Lock in' } });
  expect(source).toContain('node.scrollWidth > node.clientWidth + 2 || node.scrollHeight > node.clientHeight + 2');
});
