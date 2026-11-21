import { expect, it } from 'vitest';
import { applyHostEvent, createRoom } from './room';
import { join } from './test-helpers';
it.each([4, 'purple'])('PLAT-025 room refuses invalid team %s', team => {
  const room = join(createRoom(), 1, 'Player', 0).state;
  expect(applyHostEvent(room, {type: 'team', seat: 1, team}, 1).state).toEqual(room);
});
