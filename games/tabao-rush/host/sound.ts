/* eslint-disable @typescript-eslint/prefer-for-of -- Indexed publication loops avoid iterator allocation. */
import { STEPS_PER_SECOND } from '@kaki/platform';
import type { Sound, SoundCue } from '@kaki/platform';
import type { View } from './model';
import { boardContactPhase, chopCycles } from './chop-timing';
import { playKitchenFoley } from './kitchen-foley';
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
  simmer: [280, 1, 2], brew: [830, -1, 2], handoff: [490, 1, 2],
  start: [580, 1, 4], burnt: [240, -1, 2], fireOut: [660, -1, 2],
} as const;
export type Cue = keyof typeof RECIPES;
export function scheduleCue(cue: Cue): SoundCue {
  return (context, time, output) => {
    if ((cue === 'chop' || cue === 'cooking' || cue === 'simmer' || cue === 'brew') && playKitchenFoley(cue, context, time, output)) return;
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

// Build audio callbacks once; the audio port invokes them only when playing a cue.
const scheduled = new Map<Cue, SoundCue>();
for (const cue of Object.keys(RECIPES) as Cue[]) scheduled.set(cue, scheduleCue(cue));

// Synchronous scratch, bounded to one entry per recipe in first-detected order.
interface CueBatch { readonly cues: readonly Cue[]; count: number }
const cueSlots = Object.keys(RECIPES) as Cue[];
const batch: CueBatch = { cues: cueSlots, count: 0 };
function addCue(cue: Cue): void {
  for (let i = 0; i < batch.count; i++) if (cueSlots[i] === cue) return;
  cueSlots[batch.count++] = cue;
}

const WORK_BEAT = 0.4 * STEPS_PER_SECOND;
const beatRises = (before: number, after: number) => Math.floor(after / WORK_BEAT) > Math.floor(before / WORK_BEAT);
// Reused synchronous detector scratch: no per-publication maps or repeated entity scans.
const itemsBefore = new Map<number, View['items'][number]>();
const cooksBefore = new Map<string, View['cooks'][number]>();
const stationsBefore = new Map<string, View['stations'][number]>();
const kitchensBefore = new Map<string, View['kitchens'][number]>();
const ordersBefore = new Map<number, View['kitchens'][number]['orders'][number]>();

/** Compare published state only. Result is scratch, valid until the next call. */
export function cuesFor(previous: View | null, next: View): CueBatch {
  batch.count = 0;
  if (next.phase === 'pick') return batch;
  const fresh = previous?.level.id !== next.level.id || previous.phase !== next.phase || next.tick < previous.tick;
  if (fresh) {
    if (next.phase !== 'tutorial' && next.tick <= STEPS_PER_SECOND) addCue('start');
    return batch;
  }
  if (next.tick <= previous.tick) return batch;
  itemsBefore.clear(); cooksBefore.clear(); stationsBefore.clear(); kitchensBefore.clear();
  for (let i = 0; i < previous.items.length; i++) {
    const item = previous.items[i];
    if (!item) continue;
    itemsBefore.set(item.id, item);
  }
  for (let i = 0; i < previous.cooks.length; i++) {
    const cook = previous.cooks[i];
    if (!cook) continue;
    cooksBefore.set(cook.id, cook);
  }
  for (let i = 0; i < previous.stations.length; i++) {
    const station = previous.stations[i];
    if (!station) continue;
    stationsBefore.set(station.id, station);
  }
  for (let i = 0; i < previous.kitchens.length; i++) {
    const kitchen = previous.kitchens[i];
    if (!kitchen) continue;
    kitchensBefore.set(kitchen.id, kitchen);
  }
  for (let i = 0; i < next.items.length; i++) {
    const item = next.items[i];
    if (!item) continue;
    const old = itemsBefore.get(item.id);
    if (item.place.kind === 'flight' && old?.place.kind !== 'flight') addCue('throw');
    else if (item.place.kind === 'held' && (old?.place.kind !== 'held' || old.place.cook !== item.place.cook)) addCue(old?.place.kind === 'flight' ? 'catch' : old?.place.kind === 'held' ? 'handoff' : 'pickup');
    else if (old?.place.kind === 'held' && item.place.kind !== 'held') addCue('putdown');
    if (old && item.kind === 'dish' && old.kind !== 'dish') addCue('plate');
  }
  for (let i = 0; i < next.cooks.length; i++) {
    const cook = next.cooks[i];
    if (!cook) continue;
    if ((cook.dashReadyAt ?? 0) > (cooksBefore.get(cook.id)?.dashReadyAt ?? 0)) addCue('dash');
  }
  for (let i = 0; i < next.stations.length; i++) {
    const station = next.stations[i];
    if (!station) continue;
    const old = stationsBefore.get(station.id);
    if (!old) continue;
    if (station.fire && !old.fire) addCue('fire');
    if (!station.fire && old.fire) addCue('fireOut');
    if (beatRises(old.extinguish, station.extinguish)) addCue('extinguish');
    if (station.warning && !old.warning) addCue('warning');
    if (station.status === 'burnt' && old.status !== 'burnt') addCue('burnt');
    if (station.progress > old.progress) {
      if (station.type === 'chop' && station.total > 0 && Math.floor(chopCycles(station.progress, station.total) - boardContactPhase) > Math.floor(chopCycles(old.progress, station.total) - boardContactPhase)) addCue('chop');
      else if (station.type === 'sink' && beatRises(old.progress, station.progress)) addCue('wash');
      else if (station.type === 'plating' && beatRises(old.progress, station.progress)) addCue('plate');
      else if (old.progress === 0 || Math.floor(station.progress / STEPS_PER_SECOND) > Math.floor(old.progress / STEPS_PER_SECOND)) {
        if (station.type === 'wok' || station.type === 'grill') addCue('cooking');
        else if (station.type === 'rice' || station.type === 'pot') addCue('simmer');
        else if (station.type === 'drinks') addCue('brew');
      }
    }
    if (station.status === 'done' && old.status !== 'done') addCue(station.type === 'chop' ? 'chopped' : station.type === 'plating' ? 'plate' : 'cooked');
    if (station.type === 'plating' && station.contents && old.contents && station.contents !== old.contents && (station.contents.contents?.length ?? 0) > (old.contents.contents?.length ?? 0)) addCue('plate');
  }
  for (let i = 0; i < next.kitchens.length; i++) {
    const kitchen = next.kitchens[i];
    if (!kitchen) continue;
    const old = kitchensBefore.get(kitchen.id);
    if (!old) continue;
    if (kitchen.stars > old.stars) addCue('stars');
    if (kitchen.completed > old.completed) addCue('served');
    if (kitchen.expired > old.expired) addCue('expired');
    ordersBefore.clear();
    for (let j = 0; j < old.orders.length; j++) {
      const order = old.orders[j];
      if (!order) continue;
      ordersBefore.set(order.id, order);
    }
    for (let j = 0; j < kitchen.orders.length; j++) {
      const order = kitchen.orders[j];
      if (!order) continue;
      const before = ordersBefore.get(order.id);
      if (!before) addCue('order');
      else if (order.warning && !before.warning) addCue('impatient');
    }
  }
  if (next.orderEvents !== previous.orderEvents) for (let i = 0; i < next.orderEvents.length; i++) {
    const event = next.orderEvents[i];
    if (!event) continue;
    if (event.type === 'refused' && event.step >= previous.tick) addCue('wrong');
  }
  if (next.serviceEvents && next.serviceEvents !== previous.serviceEvents) for (let i = 0; i < next.serviceEvents.length; i++) {
    const event = next.serviceEvents[i];
    if (!event) continue;
    if (event.type !== 'rejected' || event.step < previous.tick) continue;
    let known = false;
    if (previous.serviceEvents) for (let j = 0; j < previous.serviceEvents.length; j++) {
      const old = previous.serviceEvents[j];
      if (old?.type === 'rejected' && old.counter === event.counter && old.step === event.step) { known = true; break; }
    }
    if (!known) addCue('wrong');
  }
  if (lunchRushStep(next) !== undefined && lunchRushStep(previous) === undefined) addCue('rush');
  if (next.trolley) {
    if (next.trolley.blockedSince !== undefined && previous.trolley?.blockedSince === undefined) addCue('blocked');
    // One cue with panels.ts's visual warning at tick 120; first move is tick 300.
    if (previous.tick < TROLLEY_WARNING && next.tick >= TROLLEY_WARNING && next.tick < TROLLEY_WARNING + TROLLEY_CADENCE) addCue('trolley');
  }
  const seconds = Math.ceil(next.timer.remaining / 60);
  if (seconds > 0 && seconds <= 3 && seconds !== Math.ceil(previous.timer.remaining / 60)) addCue('countdown');
  if (next.timer.remaining === 0 && previous.timer.remaining > 0) addCue('finished');
  return batch;
}

export interface SoundHistory { previous: unknown }
/** No queue: same-kind bursts collapse, then wait at least the board's 83 ms lane gap. */
export function createKitchenSound() {
  const last = new Map<Cue, number>();
  let local: View | null = null;
  return (next: View, sound?: Sound, history?: SoundHistory) => {
    const previous = history ? history.previous as View | null : local;
    if (previous?.level.id !== next.level.id || next.tick < previous.tick) last.clear();
    const detected = cuesFor(previous, next);
    local = next;
    if (history) history.previous = next;
    if (!sound || sound.getLevel('effects') === 0) return;
    for (let i = 0; i < detected.count; i++) {
      const cue = detected.cues[i];
      if (!cue) continue;
      if (cue === 'served' || cue === 'expired' || next.tick - (last.get(cue) ?? -Infinity) >= 5) {
        last.set(cue, next.tick);
        const schedule = scheduled.get(cue);
        if (schedule) sound.play(schedule);
      }
    }
  };
}
