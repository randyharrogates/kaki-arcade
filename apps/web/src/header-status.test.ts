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
