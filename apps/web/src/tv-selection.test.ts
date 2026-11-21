import { describe, expect, it } from 'vitest';
import { markerDestination, settingsKey } from './tv-selection';
import type { FieldView } from './game-setup';
const fields: FieldView[] = [
  { id: 'time', label: 'Time per question', help: null, kind: 'choice', options: [15, 20, 30].map(value => ({ value, label: `${String(value)} s`, chosen: value === 20, reason: null })) },
  { id: 'categories', label: 'Categories', help: null, kind: 'multi', options: ['A', 'B'].map(value => ({ value, label: value, chosen: false, reason: null })) },
];
describe('PLAT-025 fixed quadrant markers', () => {
  it.each([2, 3, 4])('moves only to existing quadrants with %i teams, without wrap', count => {
    const expected = [[0,1,0,2],[0,1,1,3],[2,3,0,2],[2,3,1,3]];
    for (let team = 0; team < count; team++) for (const [index, key] of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].entries()) {
      const next = expected[team]?.[index] ?? team;
      expect(markerDestination(team, count, key)).toBe(next < count ? next : team);
    }
  });
});
it('PLAT-020 settings focus, bounded value changes, multi toggle and Cross return', () => {
  let focus = { row: 0, option: null as number | null };
  expect(settingsKey(focus, fields, true, 'ArrowRight').change).toEqual({ id: 'time', value: 30 });
  expect(settingsKey(focus, fields, true, 'ArrowLeft').change).toEqual({ id: 'time', value: 15 });
  focus = settingsKey(focus, fields, true, 'ArrowDown').focus;
  focus = settingsKey(focus, fields, true, 'Enter').focus;
  expect(focus).toEqual({ row: 1, option: 0 });
  focus = settingsKey(focus, fields, true, 'ArrowDown').focus;
  expect(settingsKey(focus, fields, true, 'ArrowRight').change).toEqual({ id: 'categories', value: ['B'] });
  focus = settingsKey(focus, fields, true, 'Escape').focus;
  expect(focus).toEqual({ row: 1, option: null });
  focus = settingsKey(focus, fields, true, 'ArrowDown').focus;
  expect(settingsKey(focus, fields, true, 'ArrowRight').action).toBe('teams-toggle');
  focus = settingsKey(focus, fields, true, 'ArrowDown').focus;
  expect(settingsKey(focus, fields, true, 'Enter').action).toBe('start');
  focus = settingsKey(focus, fields, true, 'ArrowDown').focus;
  expect(settingsKey(focus, fields, true, 'Enter').action).toBe('back');
  expect(settingsKey(focus, fields, true, 'Escape').action).toBe('back');
});
