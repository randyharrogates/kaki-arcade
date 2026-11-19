import { expect, it } from 'vitest';
import { PHI, space } from '@kaki/ui';
import { teamFooterFit, teamFooterWidths } from './view-model';
import { scenario } from './scenarios';
import { rabakz } from '../src';

for (const counts of [[5, 3], [7, 1], [4, 4], [8, 0], [1, 1], [6, 2]] as const) {
  for (const variant of ['b', 'c'] as const) it(`RZ-012 ${variant} widths ${counts.join('–')}`, () => {
    const widths = teamFooterWidths(counts, 1810, variant);
    expect(widths[0] + widths[1]).toBeCloseTo(1810 - space[21]);
    expect(widths.every(width => width > 0)).toBe(true);
    const expected = variant === 'b' ? (counts[0] > 4 ? 2 : 1) / (counts[1] > 4 ? 2 : 1) : counts[0] === counts[1] ? 1 : PHI;
    expect(widths[0] / widths[1]).toBeCloseTo(expected);
    for (const phase of ['question', 'reveal'] as const) {
      const raw = rabakz.publicView(scenario('reveal-teams'));
      const view = { ...raw, phase, players: raw.players.slice(0, counts[0] + counts[1]).map((p, i) => ({ ...p, name: 'W'.repeat(12), team: i < counts[0] ? 0 as const : 1 as const })) };
      const fit = teamFooterFit(view, 1810, space[377], undefined, variant);
      expect(fit.fits).toBe(true);
      expect(fit.halves.every(h => h.nameWidth > 0 && h.needed <= space[377])).toBe(true);
      expect(fit.halves.map(h => h.width)).toEqual(widths);
    }
  });
}
