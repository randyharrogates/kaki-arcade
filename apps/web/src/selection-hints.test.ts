import { expect, it } from 'vitest';
import { createRoom, LOCAL_CONNECTION } from '@kaki/platform';
import type { RoomState } from '@kaki/platform';
import { keyboardLeader } from './selection-hints';

function room(connectionId: string): RoomState {
  return { ...createRoom(), leader: 1, players: [{ seat: 1, connectionId, name: 'Leader', colour: 0, disconnectedAt: null, seatToken: 'test', deviceId: connectionId, midGameJoin: false, team: null, quality: null }] };
}

it('PLAT-024/025 gives keyboard hints only to the local keyboard leader', () => {
  expect(keyboardLeader(room(LOCAL_CONNECTION), 'keyboard')).toBe(true);
  expect(keyboardLeader(room(LOCAL_CONNECTION), 'controller')).toBe(false);
  expect(keyboardLeader(room('phone'), 'keyboard')).toBe(false);
  expect(keyboardLeader(createRoom(), 'keyboard')).toBe(false);
});

