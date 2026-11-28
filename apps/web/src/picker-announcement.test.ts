import { expect, it } from 'vitest';
import { phoneView } from './phone';
import { pickerAnnouncement } from './picker-announcement';
import { gameMetas } from './game-registry';

it('NFR-A11Y announces focus, selection, leadership and starting from a single stable string', () => {
  const meta = gameMetas[0];
  if (!meta) throw new Error('Missing installed game');
  const view = { ...phoneView('lobby', { seat: 1, name: 'Cloud Noodle', leader: true }),
    picker: { v: 1 as const, t: 'picker-state' as const, failed: false, revision: 1, screen: 'picker' as const,
      leaderName: 'Cloud Noodle', game: { id: meta.id, name: meta.name, blurb: meta.blurb, min: 1, max: 8 }, reason: null } };
  expect(pickerAnnouncement(view)).toBe('Choose a game: Wok the Fudge');
  // Connection quality, revisions and unrelated lobby copy must not change the live text.
  expect(pickerAnnouncement({ ...view, detail: 'Unrelated', picker: { ...view.picker, revision: 2 } })).toBe(pickerAnnouncement(view));
  expect(pickerAnnouncement({ ...view, picker: { ...view.picker, game: { ...view.picker.game, name: 'Ali Bomb' } } })).toBe('Choose a game: Ali Bomb');
  expect(pickerAnnouncement({ ...view, leader: false })).toBe('Choose a game: Wok the Fudge');
  expect(pickerAnnouncement({ ...view, picker: { ...view.picker, screen: 'start' } })).toBe('Start Wok the Fudge?');
  expect(pickerAnnouncement({ ...view, picker: { ...view.picker, screen: 'start', failed: true, reason: 'Could not load Wok the Fudge. Try again.' } })).toBe('Could not load Wok the Fudge. Try again.');
  expect(pickerAnnouncement({ ...view, picker: { ...view.picker, reason: 'Could not load availability', failed: false } })).toBe('Choose a game: Wok the Fudge. Could not load availability');
  expect(pickerAnnouncement({ ...view, picker: { ...view.picker, screen: 'starting' } })).toBe('Starting Wok the Fudge');
  expect(pickerAnnouncement({ ...view, picker: { ...view.picker, reason: 'Needs at least 2 players' } })).toBe('Choose a game: Wok the Fudge. Needs at least 2 players');
});

it('PLAT-020 metadata-only exports match the full installed modules', async () => {
  const modules = await Promise.all([
    import('../../../games/tabao-rush/src/index').then(m => m.tabaoRush),
    import('../../../games/peek-poker/src/index').then(m => m.peekPoker),
    import('../../../games/rabakz/src/index').then(m => m.rabakz),
    import('./games/turing-terrain/src/index').then(m => m.createTuringTerrain()),
    import('./games/lift-lobby/src/index').then(m => m.liftLobby),
  ]);
  expect(gameMetas).toEqual(modules.map(game => game.meta));
});
