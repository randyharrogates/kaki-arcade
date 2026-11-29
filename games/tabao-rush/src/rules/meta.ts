import type { GameMeta } from '@kaki/platform';

/** Picker metadata: no simulation or content imports. */
export const meta: GameMeta = {
    music: ['music-b-arcade', 'music-c-gamelan'],
    id: 'tabao-rush',
    name: 'Wok the Fudge',
    blurb: 'Move together around a Singapore hawker stall.',
    players: { min: 1, max: 8 },
    teams: 'optional',
    maxTeams: 2,
    maxTeamSize: 4,
    coop: true,
    solo: true, localSeat: 'watch', midGameJoin: true,
  };
