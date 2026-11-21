import type { GameMeta } from '@kaki/platform';

/** Picker metadata: no simulation or content imports. */
export const meta: GameMeta = { music: ['music-a-kopitiam'],
  id: 'rabakz', name: 'Rabakz', blurb: 'Race to the right answer.',
    players: { min: 1, max: 8 }, teams: 'optional', maxTeams: 4, teamsFromPlayers: 5, coop: false, solo: true, localSeat: 'watch', midGameJoin: true };
