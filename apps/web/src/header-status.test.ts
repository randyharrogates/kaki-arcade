import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { space } from '@kaki/ui';
import { phoneTeamNotice, selectionStatus } from './menu-controller';
import { phoneView } from './phone';

const css = readFileSync(new URL('./phone.css', import.meta.url), 'utf8');
const shell = readFileSync(new URL('../../../packages/controller-kit/src/shell.css', import.meta.url), 'utf8');
const landscape = css.slice(css.indexOf('/* C-51 / Board 4:'));
// No DOM/font rasteriser: use a conservative half-em character budget at 13 px.
// Reserve rounded-up intrinsic widths: longest link (Reconnecting) and Players/Leave.
function columns(width: number, actions = 220, inset = 0) {
  const padding = 2 * space[13];
  const gap = space[8];
  const connection = 110;
  const flexible = Math.max(0, (width - inset - padding - 3 * gap - connection - actions) / 2);
  const statusStart = space[13] + flexible + gap;
  return { status: flexible, statusStart, connectionStart: statusStart + flexible + gap,
    connection, actions, budget: Math.floor(flexible / (13 / 2)) };
}

it('CTRL-001 PLAT-025 uses one landscape column rule, with portrait selection rules isolated', () => {
  expect(landscape).toContain('grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto auto;');
  expect(landscape).toContain('grid-column: 2; grid-row: 1; min-width: 0;');
  expect(landscape).toContain('overflow: hidden; text-overflow: ellipsis; white-space: nowrap;');
  expect(landscape).toContain('grid-column: 3; grid-row: 1; min-width: max-content;');
  expect(landscape).toContain('height: calc(var(--ka-space-34) + var(--ka-space-8) + var(--ka-space-8))');
  expect(shell.indexOf('@media (orientation:portrait)')).toBeLessThan(shell.indexOf(".ka-controller-shell[data-selection-remote='true'] .ka-controller-heading"));
});

const notices = ['Red', 'Blue', 'Green', 'Yellow'].flatMap(team => [
  `${team} needs at least one player.`,
  `Player 2 can't leave ${team}: it needs at least one player.`,
]);
const statuses = [...notices.map(phoneTeamNotice), phoneTeamNotice('Player 2: Teams hold up to 4.'),
  ...['Red', 'Blue', 'Green', 'Yellow'].map(team => `${team} · Stick to move`),
  'Teams on', 'Teams off', 'Circle to start', 'Questions: 10'];
it('PLAT-025 keeps every compact team status meaningful at 667 × 375', () => {
  const { budget } = columns(667);
  expect(budget).toBe(22);
  for (const text of statuses) expect(text.length, text).toBeLessThanOrEqual(budget);
  expect(phoneTeamNotice(notices[1] ?? '')).toBe('Red needs a player');
  const view = { ...phoneView('lobby', { seat: 2 }), teamSetup: { kind: 'team-setup' as const, revision: 1, screen: 'teams' as const, enabled: true, players: [], error: null, notice: notices[1] ?? null } };
  expect(selectionStatus(view)).toBe('Red needs a player');
  expect(selectionStatus({ ...view, teamSetup: { ...view.teamSetup, notice: null } })).toBe('Red · Stick to move');
});

it('CTRL-001 bounds fitted and ellipsised text before the connection at 568–932 px', () => {
  const long = [...notices, 'You are on Blue · Stick to move', 'Circle to start · Cross back', 'Questions: 10 · ← → change', 'A very long player name chooses'];
  for (let width = 568; width <= 932; width++) {
    for (const actions of [0, 89, 220]) {
      for (const inset of [0, 42]) {
        const box = columns(width, actions, inset);
        for (const text of [...statuses, ...long]) {
          const visibleWidth = Math.min(text.length * 13 / 2, box.status);
          expect(box.statusStart + visibleWidth).toBeLessThan(box.connectionStart);
        }
        expect(box.connection).toBe(110);
        expect(box.actions).toBe(actions);
      }
    }
  }
  expect(columns(844).status).toBeGreaterThan(columns(667).status);
  expect(space[34] + 2 * space[8]).toBe(50);
});

it('PLAT-022 CTRL-001 CTRL-005 D-312 Results status and separate stats fit 667 × 375, 844 × 390 and 390 × 844', () => {
  const summaries = ['Place =1st · Score 999999', 'Place =1st · Score 999999 · Best 999999'];
  for (const [width, height] of [[667, 375], [844, 390], [390, 844]] as const) {
    const box = columns(width, 89);
    for (const game of ['peek-poker', 'rabakz']) for (const leader of [true, false]) {
      for (const enabled of [true, false]) for (const starting of [true, false]) {
        for (const teamsOffered of leader ? [true, false] : [true]) {
          const view = { ...phoneView('lobby', { seat: leader ? 1 : 2, phase: 'results' }), leader,
            picker: { v: 1 as const, t: 'picker-state' as const, revision: 1, leaderName: null, game: null, failed: false, screen: starting ? 'starting' as const : 'start' as const, reason: null },
            teamSetup: { kind: 'team-setup' as const, revision: 1, screen: 'choice' as const, enabled, teamsOffered, players: [], error: null, teamsReason: null, settings: null } };
          const status = selectionStatus(view) ?? 'Watch the TV';
          expect(['Teams on', 'Teams off', 'Circle to start', 'The leader chooses']).toContain(status);
          // Portrait status may ellipsise in its narrow header column; stats may not.
          if (width > height) expect(status.length * 13 / 2, `${game} ${String(width)} ${status}`).toBeLessThanOrEqual(box.status);
          // Stats use the full play width, never the narrow heading column.
          for (const summary of summaries) expect(summary.length * 13 / 2).toBeLessThan(width - 2 * space[13]);
          expect(space[21]).toBeLessThanOrEqual(space[34]);
          expect(height - 50 - space[21] - space[21]).toBeGreaterThan(0);
        }
      }
    }
  }
  const route = readFileSync(new URL('./phone-route.tsx', import.meta.url), 'utf8');
  expect(route).toContain('<PhoneMenuHeading stats={[]}');
  expect(route).toContain('<div class="phone-results-summary"><PhoneMenuStats');
  expect(css).toContain('.phone-game-page[data-results="true"] .phone-game-controls { top: var(--ka-space-21); height: calc(100% - var(--ka-space-21)); }');
  expect(css).toContain('.phone-game-page .ka-controller-heading .phone-menu-status { display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }');
  const portraitResults = css.slice(css.lastIndexOf('@media (orientation: portrait) {'));
  expect(portraitResults).toContain('.phone-game-page[data-results="true"] .ka-controller-board { grid-template-columns: minmax(0, 1fr); }');
  expect(portraitResults).toContain('.phone-game-page[data-results="true"] :is(.ka-controller-play, .ka-controller-portrait) { grid-column: 1; min-width: 0; }');
  expect(portraitResults).toContain('.phone-game-page[data-results="true"] .phone-results-summary { left: var(--ka-space-13); right: var(--ka-space-13); }');
});

it('CTRL-001 CTRL-002 PLAT-022 TR-064 C-92 separates portrait selection status from the heading', () => {
  const selector = '.phone-game-page .ka-controller-shell[data-selection-remote="true"] .ka-controller-header .ka-controller-connection .ka-controller-link';
  expect(css).toContain(selector + ' { grid-column: 3; grid-row: 1; }');
  // The kit assigns column 2 with specificity (0,5,0); the app must beat it
  // independently of stylesheet load order. Count classes/attributes/:has.
  const specificity = (s: string) => (s.match(/\.[\w-]+|\[[^\]]+\]/g) ?? []).length;
  const kitSelector = ".ka-controller-shell[data-selection-remote='true'] .ka-controller-header:has(.ka-controller-heading) .ka-controller-link";
  expect(shell).toContain(kitSelector + ' { grid-column:2; grid-row:1; }');
  expect(specificity(selector)).toBeGreaterThan(specificity(kitSelector));
  const fix = css.slice(css.indexOf('/* C-92'));
  expect(fix).toContain('@media (orientation: portrait) and (max-width: 667px)');
  expect(fix).toContain('.ka-controller-word { display: none; }');
  expect(css).toContain('.ka-controller-heading { grid-column: 2; grid-row: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;');
  const route = readFileSync(new URL('../../../packages/controller-kit/src/shell.ts', import.meta.url), 'utf8');
  expect(route).toContain("title: typeof props.heading === 'string' ? props.heading : undefined");
  expect(route).toContain("'aria-label': model.word");
});

it('CTRL-001 CTRL-002 TR-064 C-94 compact portrait instructions claim width before nicknames', () => {
  const priority = css.slice(css.indexOf('/* C-94 / D-433, D-434:'));
  expect(priority).toContain('@media (orientation: portrait) and (max-width: 667px)');
  expect(priority).toContain('.phone-game-page .ka-controller-shell[data-selection-remote="true"] .ka-controller-header {');
  expect(priority).toContain('grid-template-columns: minmax(calc(var(--ka-space-34) + var(--ka-space-8) + var(--ka-space-21)), 1fr) minmax(0, max-content) auto auto;');
  expect(shell).toContain('.ka-controller-player strong { min-width: 0; overflow: hidden; text-overflow: ellipsis;');
  const route = readFileSync(new URL('../../../packages/controller-kit/src/shell.ts', import.meta.url), 'utf8');
  expect(route).toContain("h('strong', { title: model.name }, model.name)");
  // The measured 120 px instruction fits after the fixed parts and minimum
  // nickname; the equal-share template previously gave it only 111 px.
  const available = 390 - 2 * space[13] - 3 * space[8] - space[21] - 89;
  const playerMinimum = space[34] + space[8] + space[21];
  expect(available - playerMinimum).toBeGreaterThanOrEqual(120);
});
