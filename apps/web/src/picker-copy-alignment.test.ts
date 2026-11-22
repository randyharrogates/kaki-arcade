import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('PLAT-005 PLAT-006 PLAT-025 gives expanded live and snapshot rows content height, top alignment and φ spacing', () => {
  const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
  const expanded = '.game-tile[data-expanded="true"] > .game-tile-content:not([data-snapshot]), .game-tile-content[data-snapshot="true"]';
  const rule = (selector: string) => css.slice(css.indexOf(`${selector} {`) + selector.length + 2).split('}')[0];
  expect(rule(expanded)).toContain('grid-template-rows: max-content max-content;');
  expect(rule(expanded)).toContain('align-content: start;');
  expect(rule(expanded)).toContain('row-gap: var(--ka-space-13);');
  expect(rule(expanded)).toContain('column-gap: var(--ka-space-21);');
  expect(rule(expanded)).toContain('padding: var(--ka-space-13) var(--ka-space-34);');
  const picture = '.game-tile[data-expanded="true"] > .game-tile-content:not([data-snapshot]) .game-picture-slot, .game-tile-content[data-snapshot="true"] .game-picture-slot';
  expect(rule(picture)).toContain('align-self: start;');
  // Hero centring remains available outside the expanded grid.
  expect(rule('.game-picture-slot')).not.toContain('align-self: start;');
});
