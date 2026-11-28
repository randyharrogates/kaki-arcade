import { gamePlayers } from '@kaki/platform';
import type { GameMeta, RoomState } from '@kaki/platform';
import type { LobbyView } from './view-model';

export function roomRecovery(room: RoomState, lobbyVisible: boolean, view: LobbyView, game?: GameMeta) {
  const controllers = game && room.phase !== 'lobby' ? gamePlayers(game, room) : room.players;
  if (lobbyVisible || controllers.some(player => player.disconnectedAt === null)) return null;
  if (view.qrPayload) return 'scan';
  if (view.pairing === 'closed-room' || view.pairing === 'expired') return 'expired';
  return null;
}
