import { expect, it } from 'vitest';
import { checkPrivateView } from './layout';
it('PLAT-025 validates generic header badges strictly', () => {
  const view = { revision: 0, blocks: [], headerBadge: { text: 'Red team', colour: 'team-red' } };
  expect(checkPrivateView(view)).toEqual([]);
  for (const badge of [
    { text: 'W'.repeat(14), colour: 'team-red' },
    { text: 'Blue team', colour: 'blue' },
    { text: 'Red team', colour: 'team-red', team: 0 },
  ]) expect(checkPrivateView({ ...view, headerBadge: badge }).length).toBeGreaterThan(0);
});
