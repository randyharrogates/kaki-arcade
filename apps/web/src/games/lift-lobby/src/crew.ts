import { BUTTON } from '@kaki/platform';
import type { ControllerLayout, StepInputs } from '@kaki/platform';
import type { LiftState, Mover } from './rules';

export const CREW = ['Otter', 'Hornbill', 'Pangolin', 'Community cat', 'Macaque', 'Wild boar', 'Myna', 'Water monitor'] as const;
export const portraitId = (index: number) => 'crew-' + String(index);
export interface CrewPick {
  id: string;
  seat: number;
  cursor: number;
  choice: number | null;
  direction: number;
  online: boolean;
}
export function makePick(mover: Mover, preferred?: number): CrewPick {
  return { id: mover.id, seat: mover.seat, cursor: preferred !== undefined && CREW[preferred] ? preferred : mover.seat - 1,
    choice: null, direction: 0, online: true };
}
const layouts = new WeakMap<CrewPick[], Map<string, ControllerLayout>>();
export function crewLayout(picks: CrewPick[], own: CrewPick): ControllerLayout {
  let seats = layouts.get(picks);
  if (!seats) { seats = new Map(); layouts.set(picks,seats); }
  const existing = seats.get(own.id);
  if (existing) return existing;
  const holder = picks.find(p => p.choice === own.cursor && p.id !== own.id);
  const title = own.choice !== null ? (CREW[own.choice] ?? 'Mover') + ' ready · Tap to change' :
    holder ? 'Taken by P' + String(holder.seat) : 'Choose your mover';
  const layout: ControllerLayout = { revision: 0, controls: [
    { kind: 'text', id: 'header-heading', text: title },
    { kind: 'grid', id: 'crew-pick', rows: 2, cols: 4, cells: CREW.map((name, i) => {
      const owner = picks.find(p => p.choice === i);
      return { label: name, image: portraitId(i), focus: own.cursor === i,
        ...(owner ? { state: owner.id === own.id ? 'selected' as const : 'disabled' as const,
          badge: { colour: ('seat-' + String(owner.seat)) as Mover['colour'], text: 'P' + String(owner.seat), tick: true } } : {}) };
    }) },
    { kind: 'stick', id: 'browse' },
    { kind: 'button', id: 'take', button: 'face-right', label: 'Choose' },
  ] };
  seats.set(own.id,layout);
  return layout;
}
function move(cursor: number, direction: number) {
  if (direction === 1 && cursor % 4 < 3 || direction === -1 && cursor % 4 > 0) return cursor + direction;
  if (direction === 4 && cursor < 4 || direction === -4 && cursor >= 4) return cursor + direction;
  return cursor;
}
/** Touches arrive in host-receipt order. For simultaneous TV-pad edges use seat order. */
export function selectCrew(state: LiftState, before: CrewPick[], inputs: StepInputs): LiftState {
  let picks = before;
  function update(pick: CrewPick) {
    if (picks === before) picks = [...before];
    const i = picks.findIndex(p => p.id === pick.id);
    picks[i] = pick;
  }
  function claim(id: string, target: number) {
    const own = picks.find(p => p.id === id);
    if (!own || !own.online || !Number.isInteger(target) || !CREW[target]) return;
    const taken = picks.some(p => p.id !== id && p.choice === target);
    const choice = taken ? own.choice : target;
    if (own.cursor !== target || choice !== own.choice) update({ ...own, cursor: target, choice });
  }
  for (const p of before) {
    const online = !inputs.disconnected.includes(p.id);
    const frame = online ? inputs.frames.get(p.id) : undefined;
    const x = frame?.axes[0] ?? 0, y = frame?.axes[1] ?? 0;
    const direction = Math.max(Math.abs(x),Math.abs(y)) < .55 ? 0 : Math.abs(x) >= Math.abs(y) ? Math.sign(x) : 4*Math.sign(y);
    const cursor = direction && direction !== p.direction ? move(p.cursor,direction) : p.cursor;
    if (online !== p.online || direction !== p.direction || cursor !== p.cursor) update({ ...p, online, direction, cursor });
  }
  for (const action of inputs.actions) {
    if (action.control === 'crew-pick' && typeof action.value === 'number') claim(action.player, action.value);
  }
  for (const p of picks) {
    if (((inputs.frames.get(p.id)?.pressed ?? 0) & (1 << BUTTON.FACE_RIGHT)) !== 0) claim(p.id, p.cursor);
  }
  // A dropped phone never holds up ready players. Reserve an unclaimed character for its return.
  if (picks.some(p => p.online) && picks.every(p => !p.online || p.choice !== null)) {
    const taken = new Set(picks.map(p => p.choice));
    const characters = new Map(picks.map(p => {
      const index = p.choice ?? (taken.has(p.cursor) ? CREW.findIndex((_,i) => !taken.has(i)) : p.cursor);
      taken.add(index);
      return [p.id, index] as const;
    }));
    const playing = { ...state };
    delete playing.crew;
    return { ...playing, arenas: state.arenas.map(a => ({ ...a, movers: a.movers.map(m => ({
      ...m, characterIndex: characters.get(m.id) ?? m.seat-1, connected: !inputs.disconnected.includes(m.id),
      controlRevision: 1,
    })) })) };
  }
  if (picks === before) return state;
  return { ...state, crew: picks };
}
