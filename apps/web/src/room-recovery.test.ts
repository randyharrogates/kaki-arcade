import { describe, expect, it } from 'vitest';
import { demoInput } from './demo';
import { lobbyView } from './view-model';
import { roomRecovery } from './room-recovery';

describe('unattended room recovery', () => {
  it('shows the same join link throughout play and menus when every controller is away', () => {
    const input = demoInput(2);
    const view = lobbyView({ ...input, origin: 'http://localhost' });
    const players = input.room.players.map(p => ({ ...p, disconnectedAt: 42 }));
    for (const phase of ['lobby', 'playing', 'paused', 'results'] as const) {
      const room = { ...input.room, players, phase };
      expect(roomRecovery(room, false, view)).toBe('scan');
      expect(roomRecovery({ ...room, players: [] }, false, view)).toBe('scan');
      expect(roomRecovery({ ...room, players: input.room.players }, false, view)).toBeNull();
      expect(roomRecovery(room, true, view)).toBeNull();
      expect(roomRecovery(room, false, { ...view, qrPayload: '', pairing: 'closed-room' })).toBe('expired');
    }
  });
});
