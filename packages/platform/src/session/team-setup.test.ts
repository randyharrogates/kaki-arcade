import { expect, it, vi } from 'vitest';
import { createInputBuffer } from '@kaki/sim-core';
import { createSession } from './index';
import { fixture } from './session.fixture';
import { makeRoom, FakeTransport } from './testing.fixture';
it('PLAT-025 runner refuses missing and empty team splits before init', () => {
  for (const mode of ['missing', 'empty'] as const) {
    const init = vi.fn((...args: Parameters<typeof fixture.init>) => fixture.init(...args)); const event = vi.fn();
    const room = makeRoom(2, mode !== 'missing');
    const players = mode === 'empty' ? room.players.map(p => ({ ...p, team: 'red' as const })) : room.players;
    createSession({ game: { ...fixture, init, meta: { ...fixture.meta, teams: 'required' } }, settings: { steps: 30 }, seed: 7,
      room: { ...room, players }, context: { firstInRoom: false, data: {}, saved: null, teams: true }, buffer: createInputBuffer<string>({ axisCount: 4, seqModulus: 65536, staleAfterSteps: 15 }),
      transport: new FakeTransport(), publicView: () => undefined, event });
    expect(init).not.toHaveBeenCalled(); expect(event).toHaveBeenCalledWith(expect.objectContaining({ type: 'error', operation: 'teams' }));
  }
});

it('PLAT-025 D-149 runner initialises an uneven eight-player split', () => {
  const init = vi.fn((...args: Parameters<typeof fixture.init>) => fixture.init(...args));
  const room = makeRoom(8, true);
  createSession({ game: { ...fixture, init, meta: { ...fixture.meta, teams: 'required' } }, settings: { steps: 30 }, seed: 7,
    room: { ...room, players: room.players.map((p, i) => ({ ...p, team: i < 7 ? 'red' as const : 'blue' as const })) },
    context: { firstInRoom: false, data: {}, saved: null, teams: true }, buffer: createInputBuffer<string>({ axisCount: 4, seqModulus: 65536, staleAfterSteps: 15 }),
    transport: new FakeTransport(), publicView: () => undefined, event: () => undefined });
  expect(init).toHaveBeenCalledOnce();
});

it('PLAT-025 four-team runner preserves IDs and pauses when any team empties', () => {
  const room = makeRoom(8, true);
  const teams = ['red', 'blue', 'gold', 'green'] as const;
  const players = room.players.map((p, i) => ({ ...p, team: teams[i % 4] ?? 'red' }));
  const init = vi.fn((...args: Parameters<typeof fixture.init>) => fixture.init(...args));
  const session = createSession({ game: { ...fixture, init, meta: { ...fixture.meta, teams: 'required', maxTeams: 4 } }, settings: { steps: 300 }, seed: 7,
    room: { ...room, players }, context: { firstInRoom: false, data: {}, saved: null, teams: true }, buffer: createInputBuffer<string>({ axisCount: 4, seqModulus: 65536, staleAfterSteps: 15 }), transport: new FakeTransport(), publicView: () => undefined, event: () => undefined });
  expect(init.mock.calls[0]?.[1].map(p => p.team)).toEqual([0, 1, 2, 3, 0, 1, 2, 3]);
  session.updateRoom({ ...room, players: players.filter(p => p.team !== 'green') });
  const state = session.state; session.advance(1000);
  expect(session.state).toBe(state);
});
it('PLAT-025 runner rejects an overfull team', () => {
  const room = makeRoom(8, true);
  const init = vi.fn((...args: Parameters<typeof fixture.init>) => fixture.init(...args));
  createSession({ game: { ...fixture, init, meta: { ...fixture.meta, teams: 'required', maxTeamSize: 4 } }, settings: { steps: 30 }, seed: 7,
    room: { ...room, players: room.players.map((p, i) => ({ ...p, team: i < 5 ? 'red' as const : 'blue' as const })) }, context: { firstInRoom: false, data: {}, saved: null, teams: true }, buffer: createInputBuffer<string>({ axisCount: 4, seqModulus: 65536, staleAfterSteps: 15 }), transport: new FakeTransport(), publicView: () => undefined, event: () => undefined });
  expect(init).not.toHaveBeenCalled();
});
