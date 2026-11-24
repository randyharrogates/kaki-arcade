import { expect, it } from 'vitest';
import { joinCookStatus } from './cook-status';
it('NFR-A11Y joins only present identity/status fields', () => {
  expect(joinCookStatus('Cook 1','')).toBe('Cook 1');
  expect(joinCookStatus('Cook 1','choosing')).toBe('Cook 1 · choosing');
  expect(joinCookStatus('Cook 1','Cap · ✓ Ready')).toBe('Cook 1 · Cap · ✓ Ready');
  expect(joinCookStatus('Cook 1','watching')).toBe('Cook 1 · watching');
});
