import { BUTTON } from '@kaki/platform';
import { wasPressed } from '@kaki/sim-core';
import { SOFT_SEPARATION } from './state';
import { tutorialKitchen } from './tutorial';
import type { ControllerLayout, StepInputs } from '@kaki/platform';
import { targetTile } from './target';
import type { TabaoState } from './state';
export const HEADS = ['cap', 'uncle', 'auntie', 'makcik', 'bun', 'specs', 'turban', 'songkok'] as const;
export const FESTIVAL_HEADS = ['mei', 'nur', 'kavi', 'jun', 'sora', 'rani', 'yue', 'mina'] as const;
export const ALL_HEADS = [...HEADS, ...FESTIVAL_HEADS] as const;

export interface CookPick { readonly player: string; readonly head: number; readonly ready: boolean; readonly cursor?: number; readonly direction?: number; readonly held?: boolean; readonly heldSince?: number; readonly awaitNeutral?: boolean; readonly teamChoice?: number; readonly gridCursor?: number }
/** Simulation seats use spare room seats and the next free character (TR-053). */
function fillTeam(state: TabaoState, size: number): TabaoState {
  const humans = state.players.filter(p => !p.bot);
  const players = [...humans], cooks = state.cooks.filter(c => humans.some(p => p.id === c.id));
  const picks = (state.picks ?? []).filter(p => humans.some(h => h.id === p.player));
  for (let seat = 1; players.length < size && seat <= 8; seat++) {
    if (players.some(p => p.seat === seat)) continue;
    const id = `wok-bot-${String(seat)}`;
    const at = state.level.spawns.find(p => cooks.every(c => Math.hypot(c.x-p.x,c.y-p.y) >= SOFT_SEPARATION));
    if (!at) break;
    players.push({ id, seat, name: 'Bot', colour: `seat-${String(seat)}` as typeof humans[number]['colour'], ...(humans[0]?.team === undefined ? {} : { team: humans[0].team }), bot: true, joinedMidGame: false, spectating: false });
    cooks.push({ id, ...at, vx: 0, vy: 0, facing: at.facing ?? 2, targetTile: targetTile(state.level, at.x, at.y, at.facing ?? 2) });
    picks.push({ player: id, head: HEADS.findIndex((_, i) => !picks.some(p => p.head === i)), ready: true });
  }
  const base = { ...state }; delete base.teamSize;
  return { ...base, ...(size === humans.length ? {} : { teamSize: size }), players: players.sort((a,b) => a.seat-b.seat), cooks, picks };
}
/** D-368: balance once when the round starts, using spare seats and heads. */
export function balanceVersus(state: TabaoState): TabaoState {
  const size = Math.max(...[0, 1].map(team => state.players.filter(p => !p.bot && !p.spectating && p.team === team).length));
  let next = state;
  for (const team of [0, 1] as const) {
    const kitchen = state.level.kitchenIds?.[team];
    while (next.players.filter(p => !p.spectating && p.team === team).length < size) {
      const seat = Array.from({ length: 8 }, (_, i) => i + 1).find(n => !next.players.some(p => p.seat === n));
      const at = next.level.spawns.find(p => p.kitchen === kitchen && next.cooks.every(c => Math.hypot(c.x-p.x,c.y-p.y) >= SOFT_SEPARATION));
      if (seat === undefined || !at) break;
      const id = `wok-bot-${String(seat)}`;
      next = { ...next, players: [...next.players, { id, seat, name: 'Bot', colour: `seat-${String(seat)}` as typeof next.players[number]['colour'], team, bot: true, joinedMidGame: false, spectating: false }].sort((a,b) => a.seat-b.seat),
        cooks: [...next.cooks, { id, ...at, vx: 0, vy: 0, facing: at.facing ?? 2, targetTile: targetTile(next.level, at.x, at.y, at.facing ?? 2) }],
        picks: [...(next.picks ?? []), { player: id, head: HEADS.findIndex((_, i) => !next.picks?.some(p => p.head === i)), ready: true }] };
    }
  }
  return next;
}
/** A connected human is present and every connected cook is Ready (bots are always Ready). */
function everyoneReady(state: TabaoState, picks: readonly NonNullable<TabaoState['picks']>[number][], inputs: StepInputs): boolean {
  return picks.some(p => !state.players.find(h => h.id === p.player)?.bot && !inputs.disconnected.includes(p.player)) && picks.every(p => p.ready || inputs.disconnected.includes(p.player));
}
export function pickStep(state: TabaoState, inputs: StepInputs): TabaoState {
  const before = state;
  const unlocked = inputs.gameData === 'festival-unlocked' && !state.festivalUnlocked;
  if (unlocked) {
    // Move any team-size editor to the new row before the second page opens.
    state = { ...state, festivalUnlocked: true, picks: (state.picks ?? []).map(p =>
      p.cursor === HEADS.length ? { ...p, cursor: ALL_HEADS.length } : p) };
  }
  const teamRow = state.festivalUnlocked ? ALL_HEADS.length : HEADS.length;
  if (state.teamSize && state.players.length < state.teamSize) state = fillTeam(state, Math.max(state.teamSize, state.players.filter(p => !p.bot).length));
  let picks = state.picks ?? [];
  // Seat order is the explicit same-step tie break, independent of frame-map order.
  const seats = state.players.filter(p => !p.bot && !p.spectating).sort((a,b) => a.seat-b.seat);
  for (const player of seats) {
    const current = picks.find(p => p.player === player.id);
    if (!current || inputs.disconnected.includes(player.id)) continue;
    const frame = inputs.frames.get(player.id);
    const x = frame?.axes[0] ?? 0, y = frame?.axes[1] ?? 0;
    const analog = Math.max(Math.abs(x), Math.abs(y)) >= 0.5;
    const down = (frame?.held ?? 0) | (frame?.pressed ?? 0);
    const direction = analog ? (Math.abs(x) > Math.abs(y) ? Math.sign(x) : 4*Math.sign(y))
      : down & (1 << BUTTON.DPAD_UP) ? -4 : down & (1 << BUTTON.DPAD_DOWN) ? 4
      : down & (1 << BUTTON.DPAD_LEFT) ? -1 : down & (1 << BUTTON.DPAD_RIGHT) ? 1 : 0;
    const held = analog || !!(direction && !(frame?.pressed && frame.pressed & down));
    const heldSince = direction !== (current.direction ?? 0) ? (state.pickSteps ?? 0) : current.heldSince;
    const move = !!direction && (direction !== current.direction || (!current.awaitNeutral && ((state.pickSteps ?? 0) - (heldSince ?? 0)) % 12 === 0));
    const canSetSize = !state.versus && !picks.some(p => p.player !== player.id && p.cursor === teamRow && !inputs.disconnected.includes(p.player));
    let cursor = current.cursor ?? current.head;
    let gridCursor = current.gridCursor ?? current.head;
    let teamChoice = Math.max(state.players.filter(p => !p.bot).length, current.teamChoice ?? state.players.length);
    if (move) {
      if (cursor === teamRow) {
        if (!canSetSize || direction === -4) cursor = gridCursor;
        else if (Math.abs(direction) === 1) teamChoice = Math.max(state.players.filter(p => !p.bot).length, Math.min(8, teamChoice+direction));
      } else {
        const moved = moveCursor(cursor, direction, canSetSize, teamRow);
        if (moved === teamRow) { gridCursor = cursor; teamChoice = state.players.length; }
        cursor = moved;
      }
    }
    if (!canSetSize && cursor === teamRow) cursor = gridCursor;
    // Returning from Team size consumes this gesture: a held Up must not also
    // navigate the cook grid before the player releases it (TR-053, TR-064).
    const awaitNeutral = !!direction && ((current.cursor === teamRow && cursor !== teamRow) ||
      (current.awaitNeutral === true && direction === current.direction));
    let next: CookPick = direction || current.direction || frame?.pressed || cursor !== (current.cursor ?? current.head)
      ? { ...current, cursor, direction, held, awaitNeutral, ...(heldSince === undefined ? {} : { heldSince }), teamChoice, gridCursor } : current;
    if (frame && wasPressed(frame, BUTTON.FACE_BOTTOM)) {
      next = cursor === teamRow ? { ...next, cursor: gridCursor, teamChoice: state.players.length } : { ...next, ready: false };
    } else if (frame && wasPressed(frame, BUTTON.FACE_RIGHT)) {
      if (cursor === teamRow && canSetSize) {
        state = fillTeam({ ...state, picks }, teamChoice); picks = state.picks ?? [];
      } else if (!current.ready && !picks.some(p => p.player !== current.player && p.ready && p.head === cursor)) {
        next = { ...next, head: cursor, ready: true };
      }
    }
    if (Object.keys(next).some(key => next[key as keyof CookPick] !== current[key as keyof CookPick])) {
      picks = picks.map(p => p.player === next.player ? next : p);
    }
    if (everyoneReady(state, picks, inputs) && !picks.some(p => p.cursor === teamRow && !inputs.disconnected.includes(p.player))) break;
  }
  const allReady = everyoneReady(state, picks, inputs) && !picks.some(p => p.cursor === teamRow && !inputs.disconnected.includes(p.player));
  // A disconnected, unready seat still needs a distinct head when play begins.
  if (allReady) {
    const taken = new Set(picks.filter(p => p.ready).map(p => p.head));
    picks = picks.map(p => {
      if (p.ready) return p;
      const head = taken.has(p.head) ? HEADS.findIndex((_,i) => !taken.has(i)) : p.head;
      taken.add(head); return head === p.head ? p : { ...p, head };
    });
  }
  const next: TabaoState = { ...state, picks, pickLeader: picks.find(p => p.cursor === teamRow && !inputs.disconnected.includes(p.player))?.player ?? null, pickSteps: (state.pickSteps ?? 0) + 1, pickRevision: state.pickRevision ?? 0, phase: allReady ? 'play' : 'pick' };
  const statusChanged = before.players.some(p => pickStatus(before, p.id) !== pickStatus(next, p.id));
  const published = unlocked || statusChanged || allReady ? { ...next, pickRevision: (state.pickRevision ?? 0) + 1 } : next;
  return allReady && state.tutorial ? tutorialKitchen(published) : allReady && state.versus ? balanceVersus(published) : published;
}
/** Cardinal snapping on a 2 × 4 grid; the shared team-size row is available in co-op. */
export function moveCursor(cursor: number, direction: number, canSetSize = false, teamRow: number = HEADS.length): number {
  if (direction === -1) return cursor % 4 ? cursor-1 : cursor;
  if (direction === 1) return cursor % 4 < 3 ? cursor+1 : cursor;
  if (direction === -4) return cursor >= 4 ? cursor-4 : cursor;
  if (direction === 4) return cursor + 4 < teamRow ? cursor+4 : canSetSize ? teamRow : cursor;
  return cursor;
}
export function cookName(head: number): string {
  const name = ALL_HEADS[head] ?? 'cap'; return name.charAt(0).toUpperCase()+name.slice(1);
}
function pickStatus(state: TabaoState, id: string): string {
  const own = state.picks?.find(p => p.player === id);
  const cursor = own?.cursor ?? own?.head ?? 0;
  const taker = state.picks?.find(p => p.ready && p.head === cursor && p.player !== id);
  const seat = state.players.find(p => p.id === taker?.player)?.seat;
  const teamRow = state.festivalUnlocked ? ALL_HEADS.length : HEADS.length;
  return cursor === teamRow ? `Team: ${String(Math.max(state.players.filter(p => !p.bot).length, own?.teamChoice ?? state.players.length))} · ○ to confirm`
    : own?.ready ? 'Ready · × to release' : taker ? `Taken by Seat ${String(seat)}` : `${cookName(cursor)} · ○ to take`;
}
export function pickLayout(state: TabaoState, id: string): ControllerLayout {
  const status = pickStatus(state, id);
  return { revision: state.pickRevision ?? 0, controls: [
    { kind: 'text', id: 'header-heading', text: status },
    { kind: 'stick', id: 'move' },
    { kind: 'button', id: 'circle', button: 'face-right', label: state.festivalUnlocked ? 'Choose cook' : 'Choose' },
    { kind: 'button', id: 'cross', button: 'face-bottom', label: 'Back' },
  ] };
}
