import type { ColourToken } from '@kaki/platform';

export type TerrainPhase = 'clue' | 'guess' | 'answers' | 'reveal' | 'forfeit' | 'over';

export interface TerrainView {
  round: number;
  rounds: number;
  target: number;
  phase: TerrainPhase;
  ticksRemaining: number;
  tick: number;
  setterId: string;
  players: readonly {
    id: string;
    name: string;
    seat: number;
    colour: ColourToken;
    score: number;
    locked: boolean;
    answer?: string;
    awarded: number;
    belowTargetPoints?: number | null;
  }[];
  clues: readonly { text: string; score: number | null; tick: number }[];
  secret?: string;
}
