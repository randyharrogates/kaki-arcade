import { SOFT_SEPARATION } from './state';
import { tutorialKitchen } from './tutorial';
import type { ControllerLayout, StepInputs } from '@kaki/platform';
import { targetTile } from './target';
import type { TabaoState } from './state';
export const HEADS = ['cap', 'uncle', 'auntie', 'makcik', 'bun', 'specs', 'turban', 'songkok'] as const;
export interface CookPick { readonly player: string; readonly head: number; readonly ready: boolean }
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
  return { ...base, ...(size === humans.length ? {} : { teamSize: size }), players: players.sort((a,b) => a.seat-b.seat), cooks, picks, pickRevision: (state.pickRevision ?? 0) + 1 };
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
  if (state.teamSize && state.players.length < state.teamSize) state = fillTeam(state, Math.max(state.teamSize, state.players.filter(p => !p.bot).length));
  let picks = state.picks ?? [];
  const seen = new Set<string>();
  for (const action of inputs.actions) {
    const key = `${action.player}:${action.control}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const current = picks.find(p => p.player === action.player);
    if (!current || inputs.disconnected.includes(current.player)) continue;
    if (!state.versus && action.control === 'header-action' && action.player === inputs.leader && typeof action.value === 'string') {
      const size = Number(action.value), count = state.players.filter(p => !p.bot).length;
      if (Number.isInteger(size) && size >= count && size <= 8 && size !== state.players.length) {
        state = fillTeam({ ...state, picks }, size); picks = state.picks ?? [];
      }
    }
    if (action.control === 'ready') picks = picks.map(p => p === current ? { ...p, ready: !p.ready } : p);
    else if (action.control === 'cooks' && action.value !== current.head && !current.ready && typeof action.value === 'number' && Number.isInteger(action.value) && action.value >= 0 && action.value < HEADS.length && !picks.some(p => p.player !== current.player && p.head === action.value)) {
      picks = picks.map(p => p === current ? { ...p, head: action.value as number } : p);
    }
    // CTRL-006 (conformance repeat-taps): once everyone is Ready the round starts and the
    // new layout offers no picker controls, so later taps in the same step are refused.
    if (everyoneReady(state, picks, inputs)) break;
  }
  const allReady = everyoneReady(state, picks, inputs);
  const next: TabaoState = { ...state, picks, pickSteps: (state.pickSteps ?? 0) + 1, pickRevision: (state.pickRevision ?? 0) + (picks === state.picks && !allReady ? 0 : 1), phase: allReady ? 'play' : 'pick' };
  return allReady && state.tutorial ? tutorialKitchen(next) : allReady && state.versus ? balanceVersus(next) : next;
}
export function pickLayout(state: TabaoState, id: string): ControllerLayout {
  const own = state.picks?.find(p => p.player === id);
  const viewer = state.players.find(p => p.id === id);
  return { revision: state.pickRevision ?? 0, controls: [
    { kind: 'text', id: 'pick-title', text: 'Pick your cook', tone: 'note' },
    { kind: 'grid', id: 'cooks', rows: 2, cols: 4, cells: HEADS.map((head, index) => {
      const pick = state.picks?.find(p => p.head === index);
      const player = state.players.find(p => p.id === pick?.player);
      const apron = player ?? viewer;
      return { image: `cook-${head}`, ...(apron ? { colour: apron.team === undefined ? apron.colour : apron.team === 0 ? 'team-red' as const : 'team-blue' as const } : {}), label: player?.bot ? `Bot ${String(player.seat)}` : head.charAt(0).toUpperCase() + head.slice(1),
        state: pick?.player === id ? 'selected' : pick ? 'disabled' : 'plain',
        ...(player ? { badge: { colour: player.colour, text: String(player.seat), ...(player.bot ? { label: `Bot ${String(player.seat)}` } : {}), tick: pick?.ready === true } } : {}) };
    }) },
    { kind: 'text', id: 'pick-prompt', text: 'Tap a cook', tone: 'title' },
    { kind: 'text', id: 'pick-note', text: `Faded ones are taken. Your apron stays your ${state.players.some(p => p.team !== undefined) ? 'team' : 'seat'} colour.`, tone: 'note' },
    ...(!state.versus ? [{ kind: 'options' as const, id: 'header-action', audience: 'leader' as const, options: [{ id: String(state.players.length < 8 ? state.players.length + 1 : state.players.filter(p => !p.bot).length), label: `Team: ${String(state.players.length)} → ${String(state.players.length < 8 ? state.players.length + 1 : state.players.filter(p => !p.bot).length)}` }] }] : []),
    { kind: 'options', id: 'ready', options: [{ id: 'ready', label: own?.ready ? 'Ready ✓' : 'Ready', state: own?.ready ? 'selected' : 'plain' }] },
  ] };
}
