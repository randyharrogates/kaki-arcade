import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { lineHeight, space, tv, tvType } from '@kaki/ui';
import { codePlacement } from '../../../apps/web/src/room-code-layout';
import { fallbackMeasure, headerFit, SCREEN } from './view-model';
import { SCOREBOARD_STEPS } from '../src/rules/flow';
import { STEP_MS } from '@kaki/platform';

it.each([1280, 1920, 3840])('PLAT-034 RZ-032 headers clear the room code at %i', width => {
  const css = readFileSync('games/rabakz/host/screen.css', 'utf8');
  const rule = /\.rz-header \{([^}]+)\}/u.exec(css)?.[1];
  expect(rule).toContain('margin-right: calc(var(--ka-space-377) + var(--ka-space-89) + var(--ka-space-21))');
  const panel = codePlacement();
  expect(panel.width).toBe(space[377] + space[89]);
  const available = SCREEN.innerWidth - panel.width - space[21];
  const scale = width / tv.width;
  expect((SCREEN.safe + available) * scale).toBeLessThan(panel.x * scale);
  // Scoreboard puts the entire hint beneath the heading, inside the reserved width.
  expect(css).toContain('.rz-results:not([data-final]) .rz-header { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--ka-space-5); margin-bottom: var(--ka-space-13); }');
  expect(css).toContain('.rz-results:not([data-final]) .rz-header > :last-child { white-space: normal; overflow-wrap: anywhere; line-height: var(--ka-line-body); }');
  // Half the added leading sits below the baseline: 5.1px covers the
  // measured 3px excess. Browser coverage checks actual scroll geometry.
  const bottomSpare = tvType.body * (lineHeight.body - lineHeight.display) / 2;
  expect(bottomSpare).toBeCloseTo(5.1);
  expect(bottomSpare).toBeGreaterThan(3);
  const hint = `○ Leader continues · automatic after ${String(SCOREBOARD_STEPS * STEP_MS / 1000)} s`;
  expect(fallbackMeasure(hint, tvType.body, 'body') * scale).toBeLessThan(available * scale);
  // Question and reveal use the same reduced width in their copy-fit model.
  const fit = headerFit('Question 10 of 10', 'Geography', false, undefined);
  expect(fit.available).toBe(available - fallbackMeasure('Question 10 of 10', tvType.body, 'display') - space[21]);
  expect(fit.fits).toBe(true);
});

it.each([1280, 1920, 3840])('PLAT-034 other TV headers reserve the shared panel at %i', width => {
  const scale = width / tv.width;
  const panel = codePlacement();
  const poker = readFileSync('games/peek-poker/host/screen.css', 'utf8');
  expect(poker).toContain('.pp-results { box-sizing: border-box; padding-top: calc(var(--ka-space-144) + var(--ka-space-21)); }');
  expect((tv.safeMargin + space[144] + space[21]) * scale).toBeGreaterThan((panel.y + panel.height) * scale);
  // Existing play/reveal sidebar already reserves the same height.
  expect(poker).toContain('padding-top: calc(var(--ka-space-89) + var(--ka-space-55) + var(--ka-space-21))');
  const level = readFileSync('games/tabao-rush/host/level-select.css', 'utf8');
  expect(level).toContain('margin-right:calc(var(--ka-space-377) + var(--ka-space-89) + var(--ka-space-21))');
  expect(level).toContain('grid-template-columns:1.618fr 1fr');
  const cook = readFileSync('games/tabao-rush/host/cook-picker.css', 'utf8');
  const header=/\.tr-cook-picker header \{([^}]+)\}/.exec(cook)?.[1] ?? '';
  const tokens=/max-width:\s*calc\((var\(--ka-space-\d+\)(?:\s*\+\s*var\(--ka-space-\d+\))*)\)/.exec(header);
  expect(tokens).not.toBeNull();
  const headerWidth=[...(tokens?.[1]??'').matchAll(/--ka-space-(\d+)/g)].reduce((sum,match)=>sum+Number(match[1]),0);
  expect(headerWidth).toBe(space[377]+space[233]+space[144]);
  expect(headerWidth).toBeLessThanOrEqual(tv.width-2*tv.safeMargin-space[377]-space[89]-space[21]);
  const end = (space[21]+headerWidth)*scale;
  expect(end).toBeLessThan(panel.x * scale);
});


it('RZ-009 keeps final-question detail at its measured width beside the heading', () => {
  const css = readFileSync('games/rabakz/host/screen.css', 'utf8');
  expect(css).toContain('.rz-frame:not(.rz-results) .rz-header > * { flex: none; }');
  const fit = headerFit('Question 1 of 10', 'Singapore arts and sport', true, 999999);
  expect(fit.category).not.toBe('');
  expect(fit.size).toBe(34);
  expect(fit.width).toBeLessThanOrEqual(fit.available);
});
