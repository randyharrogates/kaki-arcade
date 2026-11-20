import { expect, it } from 'vitest';
import { musicFixture } from '../../../packages/platform/src/music.fixture';
import { gameMetas } from './game-registry';
it('D-314 declares approved music lists in module metadata', () => {
  expect(gameMetas.map(game => [game.id, game.music])).toEqual([
    ['tabao-rush', ['music-b-arcade', 'music-c-gamelan']],
    ['peek-poker', ['music-b-arcade', 'music-c-gamelan']],
    ['rabakz', ['music-a-kopitiam']],
  ]);
});
it('PLAT-036 hands the menu loop to the match and back with a fake context', () => {
  const f = musicFixture(); f.player.unlock(true);
  f.player.select('A'); expect(f.player.state().track).toBe('A');
  f.context.currentTime += 2; f.player.select('B'); expect(f.player.state().track).toBe('B');
  f.context.currentTime += 2; f.player.select('A'); expect(f.player.state().track).toBe('A');
  expect(f.sources).toHaveLength(3);
});
