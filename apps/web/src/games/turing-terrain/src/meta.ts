import type { GameMeta } from '@kaki/platform';

export const meta: GameMeta = {
  id: 'turing-terrain',
  name: 'Turing Terrain',
  blurb: 'Give a close clue. Keep the secret from the table.',
  players: { min: 2, max: 8 },
  teams: 'none',
  coop: false,
  solo: false,
  localSeat: 'watch',
  midGameJoin: false,
};
