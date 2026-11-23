import { describe, expect, it } from 'vitest';
import { markerDestination, markerFocusDestination, reconcileSettingsFocus, settingsKey } from './tv-selection';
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
  expect(settingsKey(focus, fields, true, 'Enter').change).toEqual({ id: 'categories', value: ['B'] });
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

it('PLAT-025 D-466 phone focus follows columns in reading order and then reaches Start', () => {
  const players = [{id:'a',seat:1,team:0},{id:'b',seat:2,team:1},{id:'c',seat:3,team:0},{id:'d',seat:4,team:1}];
  expect(markerFocusDestination(players, null, 'ArrowUp')).toBe('c');
  expect(markerFocusDestination(players, 'a', 'ArrowUp')).toBe('a');
  expect(markerFocusDestination(players, 'a', 'ArrowRight')).toBe('b');
  expect(markerFocusDestination(players, 'b', 'ArrowDown')).toBe('d');
  expect(markerFocusDestination(players, 'd', 'ArrowLeft')).toBe('c');
  expect(markerFocusDestination(players, 'c', 'ArrowDown')).toBe('b');
  expect(markerFocusDestination(players, 'b', 'ArrowUp')).toBe('c');
  expect(markerFocusDestination(players, 'd', 'ArrowDown')).toBeNull();
});

it('PLAT-020/025 reconciles reordered and removed fields and Teams rows, closing options', () => {
  expect(reconcileSettingsFocus({row:1,option:1}, fields, true, [...fields].reverse(), true)).toEqual({row:0,option:null});
  expect(reconcileSettingsFocus({row:1,option:1}, fields, true, [], true)).toEqual({row:0,option:null});
  expect(reconcileSettingsFocus({row:2,option:null}, fields, true, fields, false)).toEqual({row:2,option:null});
  expect(reconcileSettingsFocus({row:3,option:null}, fields, true, fields, false)).toEqual({row:2,option:null});
  expect(reconcileSettingsFocus({row:1,option:1}, fields, true, fields, true)).toEqual({row:1,option:1});
});

it('RZ-010 RZ-011 PLAT-006 PLAT-025 bounds movement within tabs and toggles Mixed and all Singapore', () => {
  const field: FieldView = {id:'categories',label:'Categories',help:null,kind:'multi',noneLabel:'Mixed',options:Array.from({length:16}, (_,i)=>({value:i,label:String(i),group:i<10?'Around the world':'Singapore',chosen:i===0,reason:null}))};
  const press = (option: number, key: string) => settingsKey({row:0,option}, [field], false, key);
  expect(press(0,'Enter').change?.value).toEqual([]);
  expect(press(0,'ArrowUp').focus.option).toBe(0);
  expect(press(10,'ArrowDown').focus.option).toBe(10);
  expect(press(10,'ArrowRight').focus.option).toBe(11);
  expect(press(11,'Enter').change?.value).toEqual([0,10,11,12,13,14,15]);
  expect(press(11,'ArrowUp').focus.option).toBe(11);
  expect(press(17,'ArrowDown').focus.option).toBe(17);
  expect(press(17,'ArrowRight').focus.option).toBe(11);
  expect(press(17,'ArrowLeft').focus.option).toBe(0);
  expect(press(17,'Enter').change?.value).toEqual([0,15]);
  if (field.kind !== 'multi') throw new Error('Missing categories');
  field.options.forEach(o => { o.chosen = true; });
  expect(press(11,'Enter').change?.value).toEqual([0,1,2,3,4,5,6,7,8,9]);
  expect(press(17,'Escape').focus.option).toBeNull();
});

it.each([2, 3, 4])('PLAT-025 D-466 traverses every marker in uneven %i-team columns using only Up/Down', count => {
  const players = Array.from({length:8}, (_, i) => ({id:String(i),seat:i+1,team:i < 5 ? 0 : (i-5) % (count-1) + 1}));
  const upperRows = Math.max(...[0,1].map(team => players.filter(p => p.team === team).length));
  const order = [...players].sort((a,b) => a.team % 2 - b.team % 2 ||
    (a.team > 1 ? upperRows + 2 : 0) - (b.team > 1 ? upperRows + 2 : 0) || a.seat - b.seat);
  for (let i = 0; i < order.length; i++) {
    expect(markerFocusDestination(players, order[i]?.id ?? null, 'ArrowDown')).toBe(order[i+1]?.id ?? null);
    expect(markerFocusDestination(players, order[i]?.id ?? null, 'ArrowUp')).toBe(order[i-1]?.id ?? order[i]?.id);
  }
});
