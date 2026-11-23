import { multiRows } from './game-setup';
import type { FieldView } from './game-setup';
/** PLAT-025: fixed quadrant adjacency, including the missing fourth quadrant. */
export function markerDestination(team: number, count: number, key: string): number {
  const next = key === 'ArrowLeft' && team % 2 === 1 ? team - 1
    : key === 'ArrowRight' && team % 2 === 0 ? team + 1
    : key === 'ArrowUp' && team >= 2 ? team - 2
    : key === 'ArrowDown' && team < 2 ? team + 2 : team;
  return next < count ? next : team;
}
/** PLAT-025 / D-359: columns follow team parity; rows follow seat order in each quadrant. */
export function markerFocusDestination(players: readonly { id: string; seat: number; team?: number }[], focused: string | null, key: string): string | null {
  const upperRows = Math.max(1, ...[0, 1].map(team => players.filter(p => p.team === team).length));
  const positions = players.map(player => ({ ...player, column: (player.team ?? 0) % 2,
    row: players.filter(p => p.team === player.team && p.seat <= player.seat).length + ((player.team ?? 0) > 1 ? upperRows + 2 : 0) }));
  const current = positions.find(p => p.id === focused);
  if (!current) return key === 'ArrowUp' ? [...positions].sort((a, b) => b.row - a.row || a.column - b.column)[0]?.id ?? null : null;
  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    const column = key === 'ArrowLeft' ? 0 : 1;
    if (column === current.column) return focused;
    return positions.filter(p => p.column === column).sort((a, b) => Math.abs(a.row - current.row) - Math.abs(b.row - current.row) || a.row - b.row)[0]?.id ?? focused;
  }
  if (key === 'ArrowDown') return positions.filter(p => p.column === current.column && p.row > current.row).sort((a, b) => a.row - b.row)[0]?.id ?? positions.filter(p => p.column > current.column).sort((a, b) => a.column - b.column || a.row - b.row)[0]?.id ?? null;
  if (key === 'ArrowUp') return positions.filter(p => p.column === current.column && p.row < current.row).sort((a, b) => b.row - a.row)[0]?.id ?? positions.filter(p => p.column < current.column).sort((a, b) => b.column - a.column || b.row - a.row)[0]?.id ?? focused;
  return focused;
}
export interface SettingsFocus { row: number; option: number | null }
/** PLAT-020/025: preserve the item when rows change; removed items fall back to Teams or Start. */
export function reconcileSettingsFocus(focus: SettingsFocus, before: readonly FieldView[], beforeTeams: boolean,
  after: readonly FieldView[], afterTeams: boolean): SettingsFocus {
  const rows = (fields: readonly FieldView[], teams: boolean) => [
    ...fields.map(field => `field:${field.id}`), ...(teams ? ['teams'] : []), 'start', 'back',
  ];
  const previous = rows(before, beforeTeams), next = rows(after, afterTeams);
  if (previous.length === next.length && previous.every((id, index) => id === next[index])) return focus;
  const row = next.indexOf(previous[focus.row] ?? '');
  return { row: row < 0 ? after.length : row, option: null };
}
/** PLAT-020: reading-order focus; multi choices stay inside their row. */
export function settingsKey(focus: SettingsFocus, fields: readonly FieldView[], teams: boolean, key: string): {
  focus: SettingsFocus; change?: { id: string; value: unknown }; action?: 'start' | 'back' | 'teams-toggle';
} {
  const start = fields.length + Number(teams);
  const last = start + 1;
  const field = fields[focus.row];
  if (key === 'Escape') return focus.option === null ? { focus, action: 'back' } : { focus: { ...focus, option: null } };
  if (field?.kind === 'multi' && focus.option !== null) {
    const rows = multiRows(field);
    const current = rows[focus.option];
    if (!current) return { focus: { ...focus, option: 0 } };
    if (key === 'Enter') return { focus, change: { id: field.id, value: current.values } };
    const groups = [...new Set(rows.map(row => row.group))];
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const tab = Math.max(0, Math.min(groups.length - 1, groups.indexOf(current.group) + (key === 'ArrowLeft' ? -1 : 1)));
      return { focus: { ...focus, option: rows.findIndex(row => row.group === groups[tab]) } };
    }
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      const next = focus.option + (key === 'ArrowUp' ? -1 : 1);
      return { focus: { ...focus, option: rows[next]?.group === current.group ? next : focus.option } };
    }
    return { focus };
  }
  if (key === 'ArrowUp' || key === 'ArrowDown') {
    const delta = key === 'ArrowUp' ? -1 : 1;
    return { focus: { row: Math.max(0, Math.min(last, focus.row + delta)), option: null } };
  }
  if (key === 'Enter' && focus.row === start) return { focus, action: 'start' };
  if (key === 'Enter' && focus.row === last) return { focus, action: 'back' };
  if (focus.row === fields.length && teams && ['ArrowLeft', 'ArrowRight', 'Enter'].includes(key)) return { focus, action: 'teams-toggle' };
  if (!field) return { focus };
  if (field.kind === 'multi') {
    if (focus.option === null && ['Enter', 'ArrowLeft', 'ArrowRight'].includes(key)) return { focus: { ...focus, option: 0 } };
  }
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return { focus };
  const delta = key === 'ArrowLeft' ? -1 : 1;
  if (field.kind === 'toggle') return { focus, change: { id: field.id, value: !field.value } };
  if (field.kind === 'number') return { focus, change: { id: field.id, value: Math.max(field.min, Math.min(field.max, field.value + delta * field.step)) } };
  if (field.kind === 'choice') return { focus, change: { id: field.id, value: field.options[Math.max(0, Math.min(field.options.length - 1, field.options.findIndex(o => o.chosen) + delta))]?.value } };
  return { focus };
}
