import type { GameMeta } from '@kaki/platform';
export const meta: GameMeta = {
  id: 'lift-lobby', name: 'Shift House', blurb: 'Carry, pivot and pack the lorry together, or race the crew next door.',
  players: { min: 1, max: 8 }, teams: 'optional', maxTeams: 4, maxTeamSize: 4, coop: true,
  solo: true, localSeat: 'play', midGameJoin: false,
};
