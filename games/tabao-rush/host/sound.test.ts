import { expect, it, vi } from 'vitest';
import { EMPTY_SETUP, rotateMusic } from '@kaki/platform';
import type { Sound, SoundContext } from '@kaki/platform';
import { tabaoRush } from '../src/rules/playing.fixture';
import { meta } from '../src/rules/meta';
import type { View } from './model';
import { createKitchenSound, cuesFor, RECIPES, scheduleCue } from './sound';
import type { Cue } from './sound';

const base = (): View => tabaoRush.publicView(tabaoRush.init(7, [{ id: 'a', name: 'A', seat: 1, colour: 'seat-1' }], {}, EMPTY_SETUP)) as View;
const view = base();
const station = view.stations[0];
const cook = view.cooks[0];
if (!cook) throw new Error('Fixture cook required');
if (!station) throw new Error('Fixture station required');
const item = { id: 100, kind: 'raw' as const, place: { kind: 'held' as const, cook: 'a' } };
const order = { id: 10, dish: 'chicken-rice', remaining: 100, total: 100, warning: false, arrivalStep: 0 };
const kitchen = { id: 'coop', orders: [order], score: 0, tips: 0, stars: 0 };
const initial: View = { ...view, tick: 100, items: [], stations: [station], kitchens: [kitchen], orderEvents: [] };
const cases: [Cue, Partial<View>, Partial<View>][] = [
  ['pickup', {}, { items: [item] }],
  ['putdown', { items: [item] }, { items: [{ ...item, place: { kind: 'counter', tile: 0 } }] }],
  ['throw', { items: [item] }, { items: [{ ...item, place: { kind: 'flight', start: { x: 0, y: 0 }, end: { x: 1, y: 0 }, rest: { kind: 'floor', tile: 1 }, startStep: 100, duration: 20, thrower: 'a' } }] }],
  ['dash', { cooks: [{ ...cook, dashReadyAt: 0 }] }, { cooks: [{ ...cook, dashReadyAt: 160 }] }],
  ...(['chop', 'wash', 'cooking', 'chopped', 'cooked', 'plate', 'warning', 'fire', 'fireOut', 'extinguish', 'burnt', 'wrong'] as const).map((cue): [Cue, Partial<View>, Partial<View>] => {
    const old = { ...station, type: cue === 'chop' || cue === 'chopped' ? 'chop' as const : cue === 'wash' ? 'sink' as const : cue === 'plate' ? 'plating' as const : 'wok' as const, progress: 0, status: 'working', fire: cue === 'fireOut', extinguish: 0, warning: false, rejection: null };
    const next = { ...old, progress: 1, status: ['chopped', 'cooked', 'plate'].includes(cue) ? 'done' : cue === 'burnt' ? 'burnt' : 'working', fire: cue === 'fire', extinguish: cue === 'extinguish' ? 1 : 0, warning: cue === 'warning', rejection: cue === 'wrong' ? { code: 'nothing-to-serve' as const } : null };
    return [cue, { stations: [old] }, { stations: [next] }];
  }),
  ['order', { kitchens: [{ ...kitchen, orders: [] }] }, {}],
  ['impatient', {}, { kitchens: [{ ...kitchen, orders: [{ ...order, warning: true }] }] }],
  ['stars', {}, { kitchens: [{ ...kitchen, stars: 1 }] }],
  ['expired', {}, { orderEvents: [{ type: 'expired', kitchen: 'coop', order: 10, dish: 'chicken-rice', step: 100, penalty: 1, delta: -1 }] }],
  ['served', {}, { orderEvents: [{ type: 'served', kitchen: 'coop', order: 10, dish: 'chicken-rice', step: 100, cook: 'a', seat: 1, points: 1, tip: 0, delta: 1 }] }],
  ['trolley', { tick: 59, trolley: { index: 0, tile: 1 } }, { tick: 60, trolley: { index: 0, tile: 1 } }],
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
  expect(cuesFor(null, initial)).toEqual(['start']);
  expect(cuesFor(null, { ...initial, phase: 'pick' })).toEqual([]);
  expect(cuesFor(initial, initial)).toEqual([]);
  expect(new Set([...cases.map(c => c[0]), 'catch', 'start']).size).toBe(Object.keys(RECIPES).length);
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
