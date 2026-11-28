import { describe, expect, it } from 'vitest';
import { gameMetas } from './game-registry';
import { demoInput } from './demo';
import { lobbyView } from './view-model';
import { roomRecovery } from './room-recovery';

describe('unattended room recovery', () => {
  it('shows the QR when the only connected seat is watching at the TV', () => {
    const input = demoInput(1);
    const view = lobbyView({ ...input, origin: 'http://localhost' });
    const players = input.room.players.map(player => ({ ...player, connectionId: 'host-local-player' }));
    const room = { ...input.room, phase: 'playing' as const, players };
    expect(roomRecovery(room, false, view, gameMetas.find(game => game.id === 'rabakz'))).toBe('scan');
    expect(roomRecovery(room, false, view, gameMetas.find(game => game.id === 'tabao-rush'))).toBeNull();
  });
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
