import { expect, it, vi } from 'vitest';
import { EMPTY_SETUP, rotateMusic, STEPS_PER_SECOND } from '@kaki/platform';
import type { Sound, SoundContext } from '@kaki/platform';
import { tabaoRush } from '../src/rules/playing.fixture';
import { Journey, circle, station as stationTile } from '../src/rules/recipe-journey.fixture';
import { WORK_STEPS, EXTINGUISH_STEPS } from '../src/rules/stations';
import { advanceTrolley } from '../src/rules/trolley';
import { meta } from '../src/rules/meta';
import type { View } from './model';
import { createKitchenSound, cuesFor as detectCues, RECIPES, scheduleCue } from './sound';
import type { Cue } from './sound';

// Materialise detector scratch only in tests, retaining the existing cue assertions.
function cuesFor(previous: View | null, next: View): Cue[] {
  const batch = detectCues(previous, next);
  return batch.cues.slice(0, batch.count);
}

const base = (): View => tabaoRush.publicView(tabaoRush.init(7, [{ id: 'a', name: 'A', seat: 1, colour: 'seat-1' }], {}, EMPTY_SETUP)) as View;
const view = base();
const station = view.stations[0];
const cook = view.cooks[0];
if (!cook) throw new Error('Fixture cook required');
if (!station) throw new Error('Fixture station required');
const item = { id: 100, kind: 'raw' as const, place: { kind: 'held' as const, cook: 'a' } };
const order = { id: 10, dish: 'chicken-rice', remaining: 100, total: 100, warning: false, arrivalStep: 0 };
const kitchen = { id: 'coop', orders: [order], score: 0, tips: 0, stars: 0, completed: 0, expired: 0 };
const initial: View = { ...view, tick: 100, items: [], stations: [station], kitchens: [kitchen], orderEvents: [] };
const cases: [Cue, Partial<View>, Partial<View>][] = [
  ['pickup', {}, { items: [item] }],
  ['handoff', { items: [item] }, { items: [{ ...item, place: { kind: 'held', cook: 'b' } }] }],
  ['simmer', { stations: [{ ...station, type: 'pot', progress: 59 }] }, { stations: [{ ...station, type: 'pot', progress: 60 }] }],
  ['brew', { stations: [{ ...station, type: 'drinks', progress: 59 }] }, { stations: [{ ...station, type: 'drinks', progress: 60 }] }],
  ['putdown', { items: [item] }, { items: [{ ...item, place: { kind: 'counter', tile: 0 } }] }],
  ['throw', { items: [item] }, { items: [{ ...item, place: { kind: 'flight', start: { x: 0, y: 0 }, end: { x: 1, y: 0 }, rest: { kind: 'floor', tile: 1 }, startStep: 100, duration: 20, thrower: 'a' } }] }],
  ['dash', { cooks: [{ ...cook, dashReadyAt: 0 }] }, { cooks: [{ ...cook, dashReadyAt: 160 }] }],
  ...(['chop', 'wash', 'cooking', 'chopped', 'cooked', 'plate', 'warning', 'fire', 'fireOut', 'extinguish', 'burnt', 'wrong'] as const).map((cue): [Cue, Partial<View>, Partial<View>] => {
    const old = { ...station, total: WORK_STEPS, type: cue === 'chop' || cue === 'chopped' ? 'chop' as const : cue === 'wash' ? 'sink' as const : cue === 'plate' ? 'plating' as const : 'wok' as const, progress: 0, status: 'working', fire: cue === 'fireOut', extinguish: 0, warning: false, rejection: null };
    const next = { ...old, progress: 0.4 * STEPS_PER_SECOND, status: ['chopped', 'cooked', 'plate'].includes(cue) ? 'done' : cue === 'burnt' ? 'burnt' : 'working', fire: cue === 'fire', extinguish: cue === 'extinguish' ? 0.4 * STEPS_PER_SECOND : 0, warning: cue === 'warning', rejection: cue === 'wrong' ? { code: 'nothing-to-serve' as const } : null };
    return [cue, { stations: [old] }, { stations: [next], ...(cue === 'wrong' ? { serviceEvents: [{ type: 'rejected' as const, reason: { code: 'nothing-to-serve' as const }, cook: 'a', seat: 1, counter: station.tile, step: 100 }] } : {}) }];
  }),
  ['order', { kitchens: [{ ...kitchen, orders: [] }] }, {}],
  ['impatient', {}, { kitchens: [{ ...kitchen, orders: [{ ...order, warning: true }] }] }],
  ['stars', {}, { kitchens: [{ ...kitchen, stars: 1 }] }],
  ['expired', {}, { kitchens: [{ ...kitchen, expired: 1 }] }],
  ['served', {}, { kitchens: [{ ...kitchen, completed: 1 }] }],
  ['blocked', { trolley: { index: 0, tile: 1 } }, { trolley: { index: 0, tile: 1, blockedSince: 100 } }],
  ['rush', { level: { ...view.level, twists: [{ kind: 'lunch-rush' }] }, tick: 99, timer: { total: 3700, remaining: 3601 } }, { level: { ...view.level, twists: [{ kind: 'lunch-rush' }] }, timer: { total: 3700, remaining: 3600 } }],
  ['countdown', { timer: { total: 1000, remaining: 181 } }, { timer: { total: 1000, remaining: 180 } }],
  ['finished', { timer: { total: 1000, remaining: 1 } }, { timer: { total: 1000, remaining: 0 } }],
];
it.each(cases)('TR-063 maps %s from public transitions', (cue, before, after) => {
  expect(cuesFor({ ...initial, ...before }, { ...initial, tick: 101, ...after })).toContain(cue);
});
it('TR-063 catches flights and starts only on round entry', () => {
  const flight = cases.find(c => c[0] === 'throw')?.[2].items ?? [];
  expect(cuesFor({ ...initial, items: flight }, { ...initial, tick: 101, items: [item] })).toContain('catch');
  expect(cuesFor(null, { ...initial, tick: 1 })).toEqual(['start']);
  expect(cuesFor(null, { ...initial, phase: 'pick' })).toEqual([]);
  expect(cuesFor(initial, initial)).toEqual([]);
  expect(new Set([...cases.map(c => c[0]), 'catch', 'start', 'trolley']).size).toBe(Object.keys(RECIPES).length);
});
it('TR-063 eight cooks collapse to one cue per five steps; mute consumes history', () => {
  const play = vi.fn(); const sound: Sound = { play, getLevel: () => 70, setLevel: vi.fn() };
  const history = { previous: initial }; const update = createKitchenSound();
  const items = Array.from({ length: 8 }, (_, id) => ({ ...item, id, place: { kind: 'held' as const, cook: String(id) } }));
  update({ ...initial, tick: 101, items }, sound, history); expect(play).toHaveBeenCalledTimes(1);
  update({ ...initial, tick: 102 }, sound, history);
  update({ ...initial, tick: 103, items }, sound, history); expect(play).toHaveBeenCalledTimes(1);
  update({ ...initial, tick: 105 }, sound, history);
  update({ ...initial, tick: 106, items }, sound, history); expect(play).toHaveBeenCalledTimes(2);
  const muted = { ...sound, getLevel: () => 0 };
  update({ ...initial, tick: 110 }, muted, history);
  update({ ...initial, tick: 111, items }, muted, history); expect(play).toHaveBeenCalledTimes(2);
  update({ ...initial, tick: 111, items }, sound, history); expect(play).toHaveBeenCalledTimes(2);
});
it.each(Object.keys(RECIPES) as Cue[])('TR-063 synthesises and disconnects every %s partial', cue => {
  const ended: (() => void)[] = [];
  const oscillator = () => ({ type: '', frequency: { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn(), disconnect: vi.fn(), start: vi.fn(), stop: vi.fn(), addEventListener(_type: string, listener: () => void) { ended.push(listener); } });
  const oscillators: ReturnType<typeof oscillator>[] = [];
  const gain = () => ({ connect: vi.fn(), disconnect: vi.fn(), gain: { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), setTargetAtTime: vi.fn() } });
  const gains: ReturnType<typeof gain>[] = [];
  const context = { createOscillator() { const osc = oscillator(); oscillators.push(osc); return osc; }, createGain() { const g = gain(); gains.push(g); return g; } } as unknown as SoundContext;
  scheduleCue(cue)(context, 10, gain());
  expect(oscillators).toHaveLength(RECIPES[cue][2] * 3);
  expect(oscillators[0]?.frequency.value).toBe(RECIPES[cue][0]);
  ended.forEach(f => { f(); });
  oscillators.forEach(osc => { expect(osc.disconnect).toHaveBeenCalledOnce(); expect(osc.stop).toHaveBeenCalled(); });
  gains.forEach(g => { expect(g.disconnect).toHaveBeenCalledOnce(); });
});
it('TR-063 D-314 room rotation for Wok Kaki is B, C, B and independent of other games', () => {
  let indices = { 'peek-poker': 1 }; const tracks = [];
  for (let round = 0; round < 3; round++) { const next = rotateMusic(indices, meta); indices = next.indices as typeof indices; tracks.push(next.track); }
  expect(tracks).toEqual(['music-b-arcade', 'music-c-gamelan', 'music-b-arcade']);
  expect(indices['peek-poker']).toBe(1);
});

it('TR-063 held Circle for a full chop uses work beats and finishes once', () => {
  const journey = new Journey();
  journey.walk(34); journey.press(); // chicken crate
  journey.walk(stationTile('chop')); journey.press();
  let previous = tabaoRush.publicView(journey.state) as View;
  const heard: Cue[] = [];
  for (let i = 0; i < WORK_STEPS; i++) {
    journey.tick(circle);
    const next = tabaoRush.publicView(journey.state) as View;
    heard.push(...cuesFor(previous, next)); previous = next;
  }
  expect(heard.filter(c => c === 'chop').length).toBeGreaterThanOrEqual(WORK_STEPS / (0.4 * STEPS_PER_SECOND) - 1);
  expect(heard.filter(c => c === 'chop').length).toBeLessThanOrEqual(WORK_STEPS / (0.4 * STEPS_PER_SECOND) + 1);
  expect(heard.filter(c => c === 'chopped')).toHaveLength(1);
});
it('plays the board strike when the animated blade lands, including a skipped publication', () => {
  const cutting = (tick: number) => ({ ...initial, tick, stations: [{ ...station, type: 'chop' as const, progress: tick, total: WORK_STEPS }] });
  expect(cuesFor(cutting(1), cutting(16))).not.toContain('chop');
  expect(cuesFor(cutting(16), cutting(18))).toContain('chop');
  expect(cuesFor(cutting(18), cutting(21))).not.toContain('chop');
});
it.each(['chop', 'sink', 'plating'] as const)('TR-063 %s work and extinguishing only cue at beat crossings', type => {
  let previous = { ...initial, stations: [{ ...station, total: WORK_STEPS, type, progress: 0, extinguish: 0 }] };
  const heard: Cue[] = [];
  for (let i = 1; i <= EXTINGUISH_STEPS; i++) {
    const next = { ...previous, tick: initial.tick + i, stations: [{ ...station, total: WORK_STEPS, type, progress: i, extinguish: i }] };
    heard.push(...cuesFor(previous, next)); previous = next;
  }
  expect(heard.filter(c => c === 'extinguish')).toHaveLength(2);
  expect(heard.filter(c => c === (type === 'chop' ? 'chop' : type === 'sink' ? 'wash' : 'plate'))).toHaveLength(2);
});
it('TR-063 totals survive skipped publications and bypass the burst throttle', () => {
  const play = vi.fn(); const sound: Sound = { play, getLevel: () => 70, setLevel: vi.fn() };
  const update = createKitchenSound(); const history = { previous: initial };
  const next = { ...initial, tick: 103, kitchens: [{ ...kitchen, completed: 2, expired: 2 }] };
  expect(cuesFor(initial, next)).toEqual(['served', 'expired']);
  update(next, sound, history);
  update({ ...next, tick: 104, kitchens: [{ ...kitchen, completed: 3, expired: 3 }] }, sound, history);
  expect(play).toHaveBeenCalledTimes(4);
});
it('TR-063 resumes silently and detects a repeated rejection code by service step', () => {
  expect(cuesFor(null, initial)).toEqual([]);
  const event = { type: 'rejected' as const, reason: { code: 'nothing-to-serve' as const }, counter: station.tile, cook: 'a', seat: 1, step: 99 };
  const previous = { ...initial, serviceEvents: [event], stations: [{ ...station, rejection: event.reason }] };
  expect(cuesFor(previous, { ...previous, tick: 101, serviceEvents: [{ ...event, step: 100 }] })).toContain('wrong');
  expect(cuesFor(previous, { ...previous, tick: 101, serviceEvents: [{ ...event }] })).not.toContain('wrong');
});
it('TR-063 trolley warns once at visual warning before real moves, including blocks and reversal', () => {
  const journey = new Journey();
  let state = { ...journey.state, cooks: [], level: { ...journey.state.level, twists: [{ kind: 'moving-trolley' as const, path: [65, 66, 67] }] }, trolley: { index: 0, tile: 65 } };
  let previous = { ...initial, tick: 0, trolley: state.trolley };
  const warnings: number[] = [], moves: number[] = [];
  for (let tick = 1; tick <= 900; tick++) {
    const oldTile = state.trolley.tile;
    state = advanceTrolley({ ...state, tick }) as typeof state;
    if (state.trolley.tile !== oldTile) moves.push(tick);
    const next = { ...previous, tick, trolley: state.trolley };
    if (cuesFor(previous, next).includes('trolley')) warnings.push(tick);
    previous = next;
  }
  expect(warnings).toEqual([120]);
  expect(moves).toEqual([300, 480, 660, 840]);
  for (const trolley of [{ index: 0, tile: 65, blockedSince: 901 }, { index: 0, tile: 65, direction: -1 }]) {
    expect(cuesFor(previous, { ...previous, tick: 1020, trolley })).not.toContain('trolley');
  }
});

it.each(['chop', 'cooking', 'simmer', 'brew'] as const)('renders and reuses the %s action sample on the TV effects bus', cue => {
  const source = { connect: vi.fn(), start: vi.fn(), addEventListener: vi.fn(), disconnect: vi.fn() };
  let samples = new Float32Array(0);
  const createBuffer = vi.fn((_channels: number, frames: number) => {
    samples = new Float32Array(frames);
    return { getChannelData: () => samples };
  });
  const context = { createBuffer, createBufferSource: () => ({ ...source }) } as unknown as SoundContext;
  const output = { connect: vi.fn(), disconnect: vi.fn() };
  const play = scheduleCue(cue);
  play(context, 10, output);
  play(context, 11, output);
  expect(createBuffer).toHaveBeenCalledOnce();
  expect(samples.some(value => Math.abs(value) > 0.05)).toBe(true);
  expect(source.start.mock.calls).toEqual([[10], [11]]);
  expect(source.connect).toHaveBeenCalledWith(output);
});
