import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { tutorialOutline, TUTORIAL_OFFSET } from './tutorial';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { projectX, projectY, TILE, DEPTH } from './model';
import { space } from '../../../packages/ui/src/scale';

const css = readFileSync(new URL('./tutorial.css', import.meta.url), 'utf8');
it.each([0, 1, 2, 3])('hugs the projected target tiles with only the stroke outset at step %s (TR-055)', step => {
  const box = tutorialOutline(step, TUTORIAL_LEVEL);
  const tile = [30, 10, 11, 14][step] ?? 30;
  const outset = space[8];
  expect(box.x).toBe(projectX(tile % 8, 8) - TUTORIAL_OFFSET - outset);
  expect(box.y).toBe(projectY(Math.floor(tile / 8), 6) - outset);
  expect(box.width).toBe(TILE * (step === 2 ? 3 : 1) + 2 * outset);
  expect(box.height).toBeCloseTo(TILE * DEPTH + 2 * outset);
  expect(css).toContain('border-radius:var(--ka-radius-corner)');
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
