import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { TeamId } from '@kaki/platform';
import { PHI, space, tvType } from '@kaki/ui';
import { screenModel, teamFooterFit, teamFooterWidths, teamStatusWidth, fallbackMeasure } from './view-model';
import { scenario } from './scenarios';
import { rabakz } from '../src';

for (const counts of [[5, 3], [7, 1], [4, 4], [8, 0], [1, 1], [6, 2]] as const) {
  it(`RZ-012 golden-ratio widths ${counts.join('–')}`, () => {
    const widths = teamFooterWidths(counts, 1810);
    expect(widths[0] + widths[1]).toBeCloseTo(1810 - space[21]);
    expect(widths.every(width => width > 0)).toBe(true);
    const expected = counts[0] === counts[1] ? 1 : PHI;
    expect(widths[0] / widths[1]).toBeCloseTo(expected);
    for (const phase of ['question', 'reveal'] as const) {
      const raw = rabakz.publicView(scenario('reveal-teams'));
      const view = { ...raw, phase, players: raw.players.slice(0, counts[0] + counts[1]).map((p, i) => ({ ...p, name: 'W'.repeat(12), team: i < counts[0] ? 0 as const : 1 as const })) };
      const fit = teamFooterFit(view, 1810, space[377], undefined);
      expect(fit.fits).toBe(true);
      expect(fit.halves.every(h => h.nameWidth >= h.minimumNameWidth && h.needed <= space[377])).toBe(true);
      expect(fit.halves.map(h => h.width)).toEqual(widths);
    }
  });
}

it('RZ-012 rejects a footer with less than six average characters and ellipsis', () => {
  const view = rabakz.publicView(scenario('reveal-teams'));
  expect(teamFooterFit(view, 800, space[377]).fits).toBe(false);
});

it('RZ-012 CSS consumes the model block height and bounds its content', () => {
  const css = readFileSync(new URL('./screen.css', import.meta.url), 'utf8');
  expect(css).toContain('.rz-answered-teams[data-multi] .rz-answered-team { height: var(--rz-team-height); }');
  expect(css).toContain('.rz-answered-teams[data-multi] .rz-team-members { grid-auto-rows: var(--ka-space-55); row-gap: var(--ka-space-5); }');
  expect(css).toContain('.rz-answered-teams[data-multi] .rz-team-chip { line-height: var(--ka-space-34); }');
  expect(css).toContain('.rz-answered-teams[data-multi] .rz-team-player { height: var(--ka-space-55); }');
  // At 3–4 teams the glyph and score share one 34 px line ("⊘ 1500"), never a stacked 21 px glyph.
  expect(css).not.toMatch(/\[data-multi\][^{]*\.rz-team-status-mark \{[^}]*display: block/);
});

for (const counts of [[5, 1, 1, 1], [4, 4], [3, 2], [3, 3], [3, 3, 2], [3, 2, 1, 1]]) {
  it(`RZ-012 CSS block budget matches ${counts.join('–')} in question and reveal`, () => {
    const raw = rabakz.publicView(scenario('reveal-teams'));
    const players = raw.players.slice(0, counts.reduce((a, b) => a + b, 0)).map((p, i) => ({ ...p,
      team: counts.findIndex((_, id) => i < counts.slice(0, id + 1).reduce((a, b) => a + b, 0)) as TeamId }));
    for (const phase of ['question', 'reveal'] as const) {
      const view = { ...raw, phase, players, teamScores: counts.map(() => 0), teamAwards: counts.map(() => 0) };
      const fit = teamFooterFit(view, 1810, space[377]);
      const blocks = counts.map(count => {
        const rows = counts.length > 2 ? Math.ceil(count / 2) : 4;
        // CSS: heading + fixed 55px tracks + 5px row gaps (two-team header margin).
        return (counts.length > 2 ? space[34] : space[55] + space[5]) + rows * space[55] + (rows - 1) * space[5];
      });
      expect(fit.halves.map(h => h.needed)).toEqual(blocks);
      const gridHeight = counts.length > 2
        ? Math.max(...blocks.slice(0, 2)) + space[13] + Math.max(...blocks.slice(2))
        : Math.max(...blocks);
      const needed = gridHeight + (phase === 'reveal' ? space[55] + space[8] : 0);
      expect(fit.needed).toBe(needed);
      expect(teamFooterFit(view, 1810, needed).fits).toBe(true);
      expect(teamFooterFit(view, 1810, needed - 1).fits).toBe(false);
    }
  });
}

it('RZ-012 reveal to podium clears the hint band at the 374px worst case', () => {
  const raw = rabakz.publicView(scenario('reveal-teams'));
  const view = { ...raw, teamScores: [0, 0, 0, 0], teamAwards: [0, 0, 0, 0],
    players: raw.players.map((p, i) => ({ ...p, team: (i < 5 ? 0 : i - 4) as TeamId })) };
  const model = screenModel(view);
  expect(model?.teamFooter.needed).toBe(374);
  expect(model?.fit.fits).toBe(true);
  if (!model) throw new Error('Missing model');
  const fit = model.fit;
  expect(screenModel(view, undefined, { ...fit, boxes: { ...fit.boxes, awards: { ...fit.boxes.awards, y: 651 } } })?.fit.fits).toBe(true);
  expect(screenModel(view, undefined, { ...fit, boxes: { ...fit.boxes, awards: { ...fit.boxes.awards, y: 652 } } })?.fit.fits).toBe(false);
});

it('RZ-012 multi-team status reserves exactly marks plus gap plus reachable digits', () => {
  const raw = rabakz.publicView(scenario('reveal-teams'));
  const view = { ...raw, teamScores: [0, 0, 0, 0], players: raw.players.map(p => ({ ...p, score: 1500, gained: 150 })) };
  const marks = Math.max(...['✓', '•••', '⊘', '→'].map(text => fallbackMeasure(text, tvType.body, 'body')));
  expect(teamStatusWidth(view)).toBe(marks + space[8] + fallbackMeasure('1650', tvType.body, 'body'));
  const two = { ...view, teamScores: [0, 0] };
  const twoMarks = Math.max(...['✓ +300', '••• ', '⊘ ', '→ '].map(text => fallbackMeasure(text, tvType.body, 'body')));
  expect(teamStatusWidth(two)).toBe(twoMarks + space[8] + Math.max(space[144], fallbackMeasure('1650 pts', tvType.body, 'body')));
});
