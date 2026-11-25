import { expect, it } from 'vitest';
import { joinCookStatus } from './cook-status';
it('NFR-A11Y joins only present identity/status fields', () => {
  expect(joinCookStatus('Cook 1','')).toBe('Cook 1');
  expect(joinCookStatus('Cook 1','choosing')).toBe('Cook 1 · choosing');
  expect(joinCookStatus('Cook 1','Cap · ✓ Ready')).toBe('Cook 1 · Cap · ✓ Ready');
  expect(joinCookStatus('Cook 1','watching')).toBe('Cook 1 · watching');
});

it('TR-064 keeps the full Bot 8 Songkok status and its ready words together', () => {
  expect(joinCookStatus('Bot 8', 'Songkok · ✓ Ready')).toBe('Bot 8 · Songkok · ✓ Ready');
});
