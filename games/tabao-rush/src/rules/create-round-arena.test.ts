import { describe, expect, it } from 'vitest';
import { createRound } from './game';
import { ARENAS, LEVELS } from '../levels/catalogue';

describe('TR-058 C-70 createRound accepts a kitchen or an arena id', () => {
  it('accepts a versus arena id without an explicit mode (the DEV level override)', () => {
    const arena = ARENAS[0]; const kitchen = LEVELS[0];
    if (!arena || !kitchen) throw Error('catalogue empty');
    expect(() => createRound({ levelId: arena.id })).not.toThrow();
    expect(() => createRound({ levelId: kitchen.id })).not.toThrow();
  });
  it('still refuses an unknown id and a kitchen named as an arena', () => {
    const kitchen = LEVELS[0]; if (!kitchen) throw Error('catalogue empty');
    expect(() => createRound({ levelId: 'no-such-level' })).toThrow('Unknown round level: no-such-level');
    expect(() => createRound({ levelId: kitchen.id, versus: true })).toThrow('Unknown round level');
  });
});
