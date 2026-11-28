import type { RoomState } from '@kaki/platform';
import type { LobbyView } from './view-model';

export function roomRecovery(room: RoomState, lobbyVisible: boolean, view: LobbyView) {
  if (lobbyVisible || room.players.some(player => player.disconnectedAt === null)) return null;
  if (view.qrPayload) return 'scan';
  if (view.pairing === 'closed-room' || view.pairing === 'expired') return 'expired';
  return null;
}
