import { expect, it } from 'vitest';
import { createInputBuffer } from '@kaki/sim-core';
import { applyHostEvent, applyPhoneEvent, AXIS_COUNT, BUTTON, createSession, reconcileTeams, STEP_MS } from '@kaki/platform';
import type { PlayerInfo } from '@kaki/platform';
import { FakeTransport, joinRoom, makeRoom, token } from '../../../packages/platform/src/session/testing.fixture';
import { createRound } from './rules/game';
import { takeCooks } from './rules/picker.fixture';

it.each([true, false])('TR-056 TR-052 TR-053 PLAT-034 session late join watches and plays next round (versus %s)', teams => {
  const game = createRound(teams ? { levelId: 'arena-3' } : {});
  let room = makeRoom(4, teams);
  if (teams) for (let seat = 1; seat <= 4; seat++) room = applyHostEvent(room,
    { type: 'team', seat, team: seat <= 3 ? 'red' : 'blue' }, room.clock).state;
  const context = { firstInRoom: false, data: {}, saved: null, teams };
  const buffer = createInputBuffer<string>({ axisCount: AXIS_COUNT, seqModulus: 65536, staleAfterSteps: 15 });
  const transport = new FakeTransport();
  const session = createSession({ game, settings: {}, seed: 808, room, context, buffer, transport,
    assignTeam(seat, team) {
      room = applyHostEvent(room, { type: 'team', seat, team: team === 0 ? 'red' : 'blue' }, room.clock).state;
      session.updateRoom(room);
    }, publicView: () => undefined, event: () => undefined });
  for (let seat = 1; seat <= 4; seat++) buffer.receive(`seat-${String(seat)}`, 0, 1 << BUTTON.FACE_RIGHT, [0, 0, 0, 0]);
  session.advance(STEP_MS);
  session.advance(STEP_MS);
  const before = session.state;
  if (!before) throw new Error('Missing session state');
  expect(before.phase).toBe('play');
  const bots = before.players.filter(p => p.bot);
  expect(bots).toHaveLength(teams ? 2 : 0);
  room = joinRoom(room, 5); session.updateRoom(room);
  const joined = session.state;
  expect(joined.players.find(p => p.id === 'seat-5')).toMatchObject({ spectating: true, joinedMidGame: true, ...(teams ? { team: 1 } : {}) });
  expect(joined.cooks).toEqual(before.cooks);
  expect(joined.players.filter(p => p.bot).map(p => p.id).sort()).toEqual(bots.map(p => p.id).sort());
  expect(transport.lastLayout.get('c5')?.controls).toEqual([{ kind: 'text', id: 'watch', text: 'Watch until the next round' }, ...[{ kind: 'stick', id: 'unused-stick', disabled: true }, ...(['face-right', 'face-bottom', 'face-left', 'face-top'] as const).map(button => ({ kind: 'button', id: `unused-${button}`, button, label: ({ 'face-right': 'Circle', 'face-bottom': 'Cross', 'face-left': 'Square', 'face-top': 'Triangle' } as const)[button], disabled: true }))]]);
  // D-358: rank a watcher's zero against both positive and negative team scores.
  if (teams) for (const score of [300, -300]) {
    const result = game.results({ ...joined, kitchens: (joined.kitchens ?? []).map(k => ({ ...k, score })) });
    expect(result.players.find(p => p.id === 'seat-5')).toMatchObject({ score: 0, place: score > 0 ? 5 : 1 });
  }
  session.dispose();
  const players: PlayerInfo[] = room.players.map(p => ({ id: `seat-${String(p.seat)}`, seat: p.seat, name: p.name,
    colour: `seat-${String(p.seat)}` as PlayerInfo['colour'], ...(p.team === null ? {} : { team: p.team === 'red' ? 0 : 1 }) }));
  // Play again starts a fresh module with the room's human seats and retained team choices.
  const nextPlayers = teams ? reconcileTeams(players, players, room.leader, game.meta) : players;
  const next = takeCooks(game.init(809, nextPlayers, {}, context), nextPlayers.map(p => p.id), game);
  expect(next.phase).toBe('play');
  expect(next.players.find(p => p.id === 'seat-5')).toMatchObject({ spectating: false, joinedMidGame: false });
  expect(next.cooks.some(c => c.id === 'seat-5')).toBe(true);
  expect(next.players.filter(p => p.bot)).toHaveLength(teams ? 1 : 0);
  if (teams) expect([0, 1].map(team => next.players.filter(p => p.team === team).length)).toEqual([3, 3]);
});

it('TR-056 TR-052 late team reservations count humans including watchers, never bots', () => {
  const game = createRound({ levelId: 'arena-3' });
  let room = makeRoom(4, true);
  const players: PlayerInfo[] = room.players.map(p => ({ id: `seat-${String(p.seat)}`, seat: p.seat, name: p.name,
    colour: `seat-${String(p.seat)}` as PlayerInfo['colour'], team: p.seat <= 3 ? 0 : 1 }));
  let state = takeCooks(game.init(808, players, {}, { teams: true, firstInRoom: false, saved: null, data: {} }), players.map(p => p.id), game);
  for (let seat = 5; seat <= 8; seat++) {
    const team = game.joinTeam?.(state);
    expect(team).toBe(seat <= 6 || seat === 8 ? 1 : 0);
    room = joinRoom(room, seat);
    state = game.join(state, { id: `seat-${String(seat)}`, seat, name: 'Late watcher', colour: `seat-${String(seat)}` as PlayerInfo['colour'], ...(team === undefined ? {} : { team }) });
  }
  expect(state.players.filter(p => !p.bot)).toHaveLength(8);
  expect(state.cooks).toHaveLength(6);
  expect(state.players.filter(p => p.bot)).toHaveLength(2);
  const ninth = applyPhoneEvent(room, { deviceId: 'd9', connectionId: 'c9' },
    { type: 'join', name: 'Ninth', seatToken: token(9) }, room.clock);
  expect(ninth.result).toMatchObject({ ok: false, reason: 'room-full' });
});
