import type { Sound, SoundCue } from '@kaki/platform';
import type { View } from './model';
import { lunchRushStep } from './view-model';
import { TROLLEY_CADENCE, TROLLEY_WARNING } from '../src/rules/trolley';

/** D-346 board A: base Hz, contour, pulses. No downloaded sound assets. */
export const RECIPES = {
  pickup: [440, 1, 1], putdown: [330, -1, 1], throw: [350, 2, 1], catch: [660, -1, 2],
  dash: [220, 3, 1], chop: [260, 0, 1], chopped: [520, 1, 2], cooking: [180, 2, 3],
  cooked: [620, 1, 3], warning: [740, -1, 3], fire: [150, -2, 3], extinguish: [200, 3, 3],
  wash: [390, 2, 2], plate: [780, 0, 2], served: [880, 1, 3], wrong: [240, -1, 2],
  order: [550, 1, 2], impatient: [690, -1, 3], expired: [290, -1, 3],
  trolley: [460, 0, 3], blocked: [190, -1, 2], rush: [580, 1, 4],
  countdown: [420, 0, 1], finished: [390, -1, 5], stars: [660, 1, 6],
  // Additional state transitions requested in T-15; reuse the closest board voices.
  start: [580, 1, 4], burnt: [240, -1, 2], fireOut: [660, -1, 2],
} as const;
export type Cue = keyof typeof RECIPES;
export function scheduleCue(cue: Cue): SoundCue {
  return (context, time, output) => {
    const [base, contour, count] = RECIPES[cue];
    const long = cue === 'finished' || cue === 'stars';
    const gap = long ? 0.144 : 0.070, decay = 0.13 * (long ? 1.618 : 1);
    for (let i = 0; i < count; i++) {
      const frequency = base * 2 ** (Math.sign(contour) * i * 2 / 12);
      for (const [ratio, level, tail] of [[1, 1, 1], [3.93, 0.25, 0.38], [7.1, 0.07, 0.2]] as const) {
        const osc = context.createOscillator(), gain = context.createGain();
        const t = time + i * gap, duration = decay * tail;
        osc.type = base < 400 ? 'triangle' : 'sine';
        osc.frequency.value = Math.min(9000, frequency * ratio);
        osc.frequency.setValueAtTime?.(Math.min(9000, frequency * ratio), t);
        if (Math.abs(contour) > 1) osc.frequency.exponentialRampToValueAtTime?.(Math.max(45, frequency * ratio * (contour === 3 ? 0.35 : 1.3)), t + duration);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.15 * level / (count > 2 ? 1.25 : 1), t + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(gain); gain.connect(output);
        osc.addEventListener('ended', () => { osc.disconnect(); gain.disconnect(); });
        osc.start(t); osc.stop(t + duration + 0.008);
      }
    }
  };
}

/** Compare published state only. Never called by step or by the render frame loop. */
export function cuesFor(previous: View | null, next: View): Cue[] {
  if (next.phase === 'pick') return [];
  const fresh = previous?.level.id !== next.level.id || previous.phase !== next.phase || next.tick < previous.tick;
  if (fresh) return next.phase === 'tutorial' ? [] : ['start'];
  if (next.tick <= previous.tick) return [];
  const cues: Cue[] = [];
  const beforeItems = new Map(previous.items.map(item => [item.id, item]));
  for (const item of next.items) {
    const old = beforeItems.get(item.id);
    if (item.place.kind === 'flight' && old?.place.kind !== 'flight') cues.push('throw');
    else if (item.place.kind === 'held' && (old?.place.kind !== 'held' || old.place.cook !== item.place.cook)) cues.push(old?.place.kind === 'flight' ? 'catch' : 'pickup');
    else if (old?.place.kind === 'held' && item.place.kind !== 'held') cues.push('putdown');
    if (old && item.kind === 'dish' && old.kind !== 'dish') cues.push('plate');
  }
  for (const cook of next.cooks) if ((cook.dashReadyAt ?? 0) > (previous.cooks.find(c => c.id === cook.id)?.dashReadyAt ?? 0)) cues.push('dash');
  for (const station of next.stations) {
    const old = previous.stations.find(s => s.id === station.id);
    if (!old) continue;
    if (station.fire && !old.fire) cues.push('fire');
    if (!station.fire && old.fire) cues.push('fireOut');
    if (station.extinguish > old.extinguish) cues.push('extinguish');
    if (station.warning && !old.warning) cues.push('warning');
    if (station.status === 'burnt' && old.status !== 'burnt') cues.push('burnt');
    if (station.rejection && station.rejection !== old.rejection) cues.push('wrong');
    if (station.progress > old.progress) {
      if (station.type === 'chop') cues.push('chop');
      else if (station.type === 'sink') cues.push('wash');
      else if (old.progress === 0 && station.type !== 'plating') cues.push('cooking');
    }
    if (station.status === 'done' && old.status !== 'done') cues.push(station.type === 'chop' ? 'chopped' : station.type === 'plating' ? 'plate' : 'cooked');
    if (station.type === 'plating' && station.contents && old.contents && station.contents !== old.contents && (station.contents.contents?.length ?? 0) > (old.contents.contents?.length ?? 0)) cues.push('plate');
  }
  for (const kitchen of next.kitchens) {
    const old = previous.kitchens.find(k => k.id === kitchen.id);
    if (!old) continue;
    if (kitchen.stars > old.stars) cues.push('stars');
    for (const order of kitchen.orders) {
      const before = old.orders.find(o => o.id === order.id);
      if (!before) cues.push('order');
      else if (order.warning && !before.warning) cues.push('impatient');
    }
  }
  for (const event of next.orderEvents) if (event.step >= previous.tick && !previous.orderEvents.some(e => JSON.stringify(e) === JSON.stringify(event))) {
    if (event.type === 'served') cues.push('served');
    if (event.type === 'expired') cues.push('expired');
    if (event.type === 'refused') cues.push('wrong');
  }
  if (lunchRushStep(next) !== undefined && lunchRushStep(previous) === undefined) cues.push('rush');
  if (next.trolley) {
    if (next.trolley.blockedSince !== undefined && previous.trolley?.blockedSince === undefined) cues.push('blocked');
    // Same two-second warning window as the authored trolley cadence.
    const window = (tick: number) => Math.floor((tick + TROLLEY_WARNING) / TROLLEY_CADENCE);
    if (window(next.tick) > window(previous.tick)) cues.push('trolley');
  }
  const seconds = Math.ceil(next.timer.remaining / 60);
  if (seconds > 0 && seconds <= 3 && seconds !== Math.ceil(previous.timer.remaining / 60)) cues.push('countdown');
  if (next.timer.remaining === 0 && previous.timer.remaining > 0) cues.push('finished');
  return cues;
}

export interface SoundHistory { previous: unknown }
/** No queue: same-kind bursts collapse, then wait at least the board's 83 ms lane gap. */
export function createKitchenSound() {
  const last = new Map<Cue, number>();
  let local: View | null = null;
  return (next: View, sound?: Sound, history?: SoundHistory) => {
    const previous = history ? history.previous as View | null : local;
    if (previous?.level.id !== next.level.id || next.tick < previous.tick) last.clear();
    const cues = cuesFor(previous, next);
    local = next;
    if (history) history.previous = next;
    if (!sound || sound.getLevel('effects') === 0) return;
    for (const cue of new Set(cues)) if (next.tick - (last.get(cue) ?? -Infinity) >= 5) {
      last.set(cue, next.tick);
      sound.play(scheduleCue(cue));
    }
  };
}
