import { expect, it } from 'vitest';
import { advanceLift,initLift } from '../../apps/web/src/games/lift-lobby/src/rules';
import { volumeRehearsal } from './volume-replay';
it.each(['over','blocked','stack'] as const)('plays the physical %s throw from the arcade spawn',job=>{
  const result=volumeRehearsal({advanceLift,initLift},job);
  expect(result.events.some(e=>e.kind==='throw')).toBe(true);
  const landings=result.events.filter(e=>e.kind==='land');
  expect(landings.length).toBeGreaterThan(0);
  expect(result.snapshots.at(-1)?.state.arenas[0]?.items[0]?.vz).toBe(0);
});

it('replays a moving two-person tilt and supported seven-tick release',()=>{volumeRehearsal({advanceLift,initLift},'tilt');});
