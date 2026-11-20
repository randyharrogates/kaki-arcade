import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { tutorialOutline, TUTORIAL_OFFSET } from './tutorial';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { projectX, projectY, TILE, DEPTH } from './model';
import { space } from '../../../packages/ui/src/scale';

const css = readFileSync(new URL('./tutorial.css', import.meta.url), 'utf8');
it('uses one rectangle across all boards without horizontal outset or internal edges (TR-055)', () => {
  const box = tutorialOutline(2, TUTORIAL_LEVEL);
  expect(box.x).toBe(projectX(3, 8) - TUTORIAL_OFFSET);
  expect(box.width).toBe(3 * TILE);
  // The centred Chop labels lie inside the perimeter, including its 8 px stroke.
  for (let board = 0; board < 3; board++) {
    const label = { x: box.x + board * TILE + space[21], y: projectY(1, 6) + 100 };
    expect(label.x).toBeGreaterThan(box.x + space[8]);
    expect(label.x + TILE - 2 * space[21]).toBeLessThan(box.x + box.width - space[8]);
    expect(label.y + space[8]).toBeLessThan(box.y + box.height - space[8]);
  }
  expect(css).toContain('border-radius:var(--ka-radius-corner)');
});
it('keeps the crate label clear of all four sides (TR-055)', () => {
  const box = tutorialOutline(1, TUTORIAL_LEVEL);
  const x = projectX(2, 8) - TUTORIAL_OFFSET, y = projectY(1, 6);
  expect(box.x + space[8]).toBeLessThan(x);
  expect(box.x + box.width - space[8]).toBeGreaterThan(x + TILE - space[5]);
  expect(box.y + space[8]).toBeLessThan(y);
  expect(box.y + box.height - space[8]).toBeGreaterThan(y + TILE * DEPTH);
});
it('reserves the same border and padding for every row and uses 34 px for the hint (TR-055)', () => {
  const row = /\.tr-tutorial-steps li \{([^}]+)\}/.exec(css)?.[1];
  const current = /\.tr-tutorial-steps \[data-state='current'\] \{([^}]+)\}/.exec(css)?.[1];
  expect(row).toContain('border-left:var(--ka-space-5) solid transparent');
  expect(row).toContain('padding-left:var(--ka-space-8)');
  expect(current).toBe(' color:var(--ka-panel-ink); border-left-color:var(--ka-highlight); ');
  expect(css).toContain('.tr-tutorial-hint { font-size:var(--ka-type-34)');
  expect(css).toContain('font:var(--ka-type-21) var(--ka-font-body)');
});
