import { expect, test } from 'vitest';
import { branchGuard } from './branch-guard.mjs';

test('main path is allowed', () => {
  expect(branchGuard('/repo/kaki-arcade', ['slice']).allowed).toBe(true);
});
test('issue worktree needs an exception', () => {
  expect(branchGuard('/repo/kaki-arcade-wt/X-22', ['slice']).allowed).toBe(false);
});
test('exception is allowed and stripped', () => {
  expect(branchGuard('/repo/kaki-arcade-wt/X-22', ['slice', '--branch-ok', 'diagnosis', '--production']))
    .toEqual({ allowed: true, args: ['slice', '--production'], reason: 'diagnosis' });
});
test.each([[], [''], ['   '], ['--production']])('invalid reason is refused: %j', (...reason) => {
  expect(branchGuard('/repo/kaki-arcade-wt/X-22', ['slice', '--branch-ok', ...reason]).allowed).toBe(false);
});
