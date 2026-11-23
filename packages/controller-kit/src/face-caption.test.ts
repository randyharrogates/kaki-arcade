import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('CTRL-001 CTRL-002 keeps face captions at phone step 13 with body leading', () => {
  const css = readFileSync(new URL('./layout.css', import.meta.url), 'utf8');
  const tokens = readFileSync(new URL('../../ui/tokens.css', import.meta.url), 'utf8');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selector]) => selector?.includes('.ka-layout-face'));
  const caption = rules.filter(([, selector]) => selector?.trim() === '.ka-layout-face > span');
  expect(caption).toHaveLength(1);
  expect(caption[0]?.[2]).toMatch(/font-size:\s*var\(--ka-phone-type-13\);/);
  expect(caption[0]?.[2]).toMatch(/line-height:\s*var\(--ka-line-body\);/);
  // Check every face-specific font declaration, including later overrides.
  const sizes = rules.flatMap(([, , body]) => [...(body ?? '').matchAll(/font(?:-size)?:\s*([^;]+);/g)]);
  expect(sizes.length).toBeGreaterThan(0);
  for (const [, size] of sizes) expect(size).toBe('var(--ka-phone-type-13)');
  expect(tokens).toMatch(/--ka-phone-type-13:\s*13px;/);
  expect(tokens).toMatch(/--ka-line-body:\s*1\.3;/);
});
