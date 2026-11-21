import { expect, it } from 'vitest';
// C-62: exercise the game's published headings, rather than a second copy list.
// C-53's 13 px half-em estimate reserves 110 px for Reconnecting and 220 px
// for Players/Leave, plus 26 px padding and three 8 px gaps at 667 px.
it('CTRL-001 PLAT-025 TR-061 TR-064 Wok Kaki selection headings fit without ellipsis', async () => {
  const { tabaoRush } = await import('./game');
  const { HEADS, pickLayout } = await import('./cook-picker');
  const { selectionLayout } = await import('../level-select');
  const { EMPTY_SETUP } = await import('@kaki/platform');
  const players = Array.from({ length: 8 }, (_, i) => ({ id: `p${String(i)}`, seat: i + 1, name: 'A very long player name', colour: 'seat-1' as const }));
  const state = tabaoRush.init(42, players, {}, EMPTY_SETUP);
  const headings = new Set<string>();
  function collect(layout: ReturnType<typeof pickLayout>) {
    for (const control of layout.controls) {
      if (control.kind === 'text' && control.id === 'header-heading') headings.add(control.text);
    }
  }
  for (let cursor = 0; cursor < HEADS.length; cursor++) {
    for (const ready of [false, true]) for (const taken of [false, true]) {
      collect(pickLayout({ ...state, picks: [
        { player: 'p0', head: cursor, cursor, ready },
        { player: 'p7', head: cursor, ready: taken },
      ] }, 'p0'));
    }
  }
  // Include the missing-pick fallback and every team-size confirmation.
  collect(pickLayout({ ...state, picks: [] }, 'p0'));
  for (let count = 1; count <= 8; count++) {
    collect(pickLayout({ ...state, players: state.players.slice(0, count), picks: [
      { player: 'p0', head: 0, cursor: 8, ready: false, teamChoice: count },
    ] }, 'p0'));
  }
  for (const versus of [false, true]) collect(selectionLayout({ ...state, versus }));
  expect(headings).toContain('Songkok · ○ to take');
  expect(headings).toContain('Ready · × to release');
  expect(headings).toContain('Taken by Seat 8');
  expect(headings).toContain('Team: 8 · ○ to confirm');
  expect(headings).toContain('You choose the level');
  for (const width of [667, 844]) {
    const budget = Math.floor(((width - 26 - 3 * 8 - 110 - 220) / 2) / (13 / 2));
    for (const text of headings) expect(text.length, text).toBeLessThanOrEqual(budget);
  }
  // Portrait selection status has its own full-width second row.
  for (const text of headings) expect(text.length * 13 / 2, text).toBeLessThanOrEqual(390 - 26);
});
