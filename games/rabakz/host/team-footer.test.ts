import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { TeamId } from '@kaki/platform';
import { PHI, space, tvType, tv } from '@kaki/ui';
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

it('RZ-005 RZ-012 compact two-team rows reserve the visible mark, gap and score units', () => {
  const raw = rabakz.publicView(scenario('reveal-teams'));
  const marks = Math.max(...['✓', '…', '⊘', '→'].map(text => fallbackMeasure(text, tvType.body, 'body')));
  for (const phase of ['question', 'reveal'] as const) {
    const view = { ...raw, phase, players: raw.players.map(p => ({ ...p, score: 15000, gained: 0 })) };
    const expected = marks + space[8] + fallbackMeasure('15300 pts', tvType.body, 'body');
    expect(teamStatusWidth(view, fallbackMeasure, true)).toBe(expected);
    const model = screenModel(view);
    if (!model) throw new Error('Missing model');
    expect(model.compactFooter).toBe(true);
    expect(model.fit.fits).toBe(true);
    for (const half of model.teamFooter.halves) {
      expect(half.statusWidth).toBe(expected);
      expect(half.nameWidth).toBeGreaterThanOrEqual(half.minimumNameWidth);
    }
  }
});

// PLAT-034: use the full bottom-right footprint, even if the shell can choose another corner.
function legalSplits(total: number, teams: number): number[][] {
  if (teams === 1) return [[total]];
  return Array.from({ length: total - teams + 1 }, (_, i) => i + 1)
    .flatMap(first => legalSplits(total - first, teams - 1).map(rest => [first, ...rest]));
}
const splits = [[], ...[2, 3, 4].flatMap(teams =>
  Array.from({ length: 9 - teams }, (_, i) => i + teams).flatMap(total => legalSplits(total, teams)))];
for (const counts of splits) {
  it(`PLAT-034 RZ-012 footer clears room code ${counts.join('-') || 'FFA'}`, () => {
    const raw = rabakz.publicView(scenario('reveal-teams'));
    for (const phase of ['question', 'reveal'] as const) for (const score of [0, 1500, 15000]) {
      const view = { ...raw, phase, teamScores: counts.map(() => score), teamAwards: counts.map(() => 300), teamChanges: counts.map(() => 300),
        players: raw.players.slice(0, counts.length ? counts.reduce((a, b) => a + b, 0) : 4).map((p, i) => {
          const player = { ...p, score };
          delete player.team;
          return { ...player, ...(counts.length ? { team: counts.findIndex((_, id) => i < counts.slice(0, id + 1).reduce((a, b) => a + b, 0)) as TeamId } : {}) };
        }) };
      const model = screenModel(view);
      if (!model) throw new Error('Missing model');
      for (const width of [1920, 1280]) {
        const scale = width / tv.width;
        const panel = { x: (tv.width - tv.safeMargin - space[377] - space[89]) * scale,
          y: (tv.height - tv.safeMargin - space[144]) * scale, width: (space[377] + space[89]) * scale, height: space[144] * scale };
        const box = model.fit.boxes.awards;
        // Free-for-all reserves the full strip; team rows may reflow beside the panel.
        if (!counts.length) expect(box.x * scale + box.width * scale).toBeLessThan(panel.x);
        for (const row of model.teamFooter.rows) {
          const actual = { x: (box.x + row.x) * scale, y: (box.y + row.y) * scale,
            width: row.width * scale, height: row.height * scale };
          expect(actual.x < panel.x + panel.width && actual.x + actual.width > panel.x &&
            actual.y < panel.y + panel.height && actual.y + actual.height > panel.y).toBe(false);
          expect(row.x + row.width).toBeLessThanOrEqual(box.width);
          expect(row.y + row.height).toBeLessThanOrEqual(box.height);
        }
        const minimum = fallbackMeasure('abcdefghijklmnopqrstuvwxyz', tvType.body, 'body') / 26 * 6 + fallbackMeasure('…', tvType.body, 'body');
        expect(model.teamFooter.halves.every(half => half.nameWidth >= minimum)).toBe(true);
        expect(model.fit.fits).toBe(true);
      }
    }
  });
}

it('PLAT-034 reproduces the original 2-2-2-2 seat-8 intersection', () => {
  const raw = rabakz.publicView(scenario('reveal-teams'));
  const view = { ...raw, teamScores: [0, 0, 0, 0], teamAwards: [0, 0, 30, 0],
    players: raw.players.map((p, i) => ({ ...p, team: i % 4 as TeamId })) };
  const model = screenModel(view);
  if (!model) throw new Error('Missing model');
  const legacy = teamFooterFit(view, tv.width - 2 * tv.safeMargin, space[377]);
  const row = legacy.rows.find(r => r.id === raw.players[7]?.id);
  if (!row) throw new Error('Missing seat 8');
  expect(model.fit.boxes.awards.y + row.y).toBe(847);
  expect(model.fit.boxes.awards.y + row.y + row.height).toBe(902);
  const panelTop = tv.height - tv.safeMargin - space[144];
  expect(panelTop).toBe(881);
  expect(row.x + row.width + tv.safeMargin).toBeGreaterThan(tv.width - tv.safeMargin - space[377] - space[89]);
  expect(model.fit.boxes.awards.y + row.y + row.height).toBeGreaterThan(panelTop);
});
