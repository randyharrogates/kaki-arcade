import { isLocalSeat } from '@kaki/platform';
import type { RoomState } from '@kaki/platform';

/** PLAT-024/025: keyboard copy belongs to the local keyboard leader. */
export function keyboardLeader(room: Pick<RoomState, 'players' | 'leader'>, device: 'keyboard' | 'controller'): boolean {
  return device === 'keyboard' && room.players.some(player => isLocalSeat(player) && player.disconnectedAt === null);
}

