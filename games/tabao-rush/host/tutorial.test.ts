import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { tutorialOutline, TUTORIAL_OFFSET } from './tutorial';
import { TUTORIAL_LEVEL, TUTORIAL_TARGETS } from '../src/rules/tutorial';
import { projectX, projectY, TILE, DEPTH } from './model';
import { labelOrigin } from './text';
import { space } from '../../../packages/ui/src/scale';

const css = readFileSync(new URL('./tutorial.css', import.meta.url), 'utf8');
it.each([0, 1, 2, 3, 4, 5, 6, 7, 8])('clears projected tiles and the Chop label band at step %s (TR-055)', step => {
  const box = tutorialOutline(step, TUTORIAL_LEVEL);
  const tile = TUTORIAL_TARGETS[step] ?? 9;
  const outset = space[8];
  expect(box.x).toBe(projectX(tile % 8, 8) - TUTORIAL_OFFSET - outset);
  expect(box.y).toBe(projectY(Math.floor(tile / 8), 6) - outset);
  expect(box.width).toBe(TILE * ((step === 1 || step === 4) ? 3 : 1) + 2 * outset);
  expect(box.height).toBeCloseTo(TILE * DEPTH + 2 * outset + ((step === 1 || step === 4) ? space[13] : 0));
  expect(css).toContain('border-radius:var(--ka-radius-corner)');
});
it('reserves the same border and padding for every row and uses 34 px for the hint (TR-055)', () => {
  const row = /\.tr-tutorial-steps li \{([^}]+)\}/.exec(css)?.[1];
  const current = /\.tr-tutorial-steps \[data-state='current'\] \{([^}]+)\}/.exec(css)?.[1];
  expect(row).toContain('border-left:var(--ka-space-5) solid transparent');
  expect(row).toContain('padding-left:var(--ka-space-8)');
  expect(current).toBe(' color:var(--ka-panel-ink); border-left-color:var(--ka-highlight); ');
  expect(css).toContain('.tr-tutorial-hint { font-size:var(--ka-type-34)');
  expect(css).toContain('.tr-tutorial-count, .tr-tutorial-hint { font:var(--ka-type-34) var(--ka-font-body)');
});

it('keeps the Chop baseline and a 13 px descender band inside the stroke (TR-055 / D-311)', () => {
  const box = tutorialOutline(1, TUTORIAL_LEVEL);
  for (const tile of [11, 12, 13]) {
    const origin = labelOrigin(TUTORIAL_LEVEL, tile, 'station');
    const x = projectX(tile % 8, 8) - TUTORIAL_OFFSET;
    const y = projectY(Math.floor(tile / 8), 6);
    for (const scale of [1, 2 / 3]) {
      expect((x + origin.x) * scale).toBeGreaterThan((box.x + space[8]) * scale);
      expect((x + origin.x + origin.width) * scale).toBeLessThan((box.x + box.width - space[8]) * scale);
      expect((y + origin.y + space[13]) * scale).toBeLessThan((box.y + box.height - space[8]) * scale);
    }
  }
});

it('TR-055 overview uses the Grill plaque and D-459 names the header Skip',()=>{
  const source=readFileSync(new URL('./tutorial.ts',import.meta.url),'utf8');
  expect(source).toContain("['Pick up satay', 'Chop', 'Grill', 'Plate', 'Serve']");
  expect(source).toContain('Leader: Skip at the top of your phone');
});
