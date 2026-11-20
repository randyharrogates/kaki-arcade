import { expect, it } from 'vitest';
import { LEVELS } from '../levels/catalogue';
import { loadLevel } from '../levels/loader';
import { heldItem, itemPress, landItems, THROW_STEPS } from './items';
import { inventory, items } from './state';
import type { Cook, Item, TabaoState } from './state';
import { prepareStations } from './stations';

const players = [
  { id: 'p0', seat: 1, name: 'Cook', colour: 'seat-1' as const },
  { id: 'p1', seat: 2, name: 'Mate', colour: 'seat-2' as const },
];
function fixture(ordinal: number, tile: number, facing: Cook['facing']): TabaoState {
  const def = LEVELS.find(l => l.ordinal === ordinal);
  if (!def) throw new Error('Missing level');
  const state = loadLevel(def, 808, players).state;
  if (!state) throw new Error('Missing state');
  return { ...state, nextItemId: 1000, cooks: state.cooks.map((c, i) => ({ ...c,
    x: i ? 99 : tile % def.width + 0.5,
    y: i ? 99 : Math.floor(tile / def.width) + 0.5, facing, targetTile: null })),
  inventory: inventory([{ id: 999, kind: 'raw', place: { kind: 'held', cook: 'p0' } }]) };
}
it('TR-009 catches the aimed throw on level 4 path tile 65 from tile 20', () => {
  let state = fixture(4, 20, 2);
  state = { ...state, cooks: state.cooks.map(c => c.id === 'p1' ? { ...c,
    x: 65 % state.level.width + 0.5, y: Math.floor(65 / state.level.width) + 0.5 } : c) };
  state = itemPress(state, 'p0', 'triangle');
  for (let i = 0; i <= THROW_STEPS; i++) state = landItems({ ...state, tick: state.tick + 1 });
  expect(heldItem(state, 'p1')?.id).toBe(999);
});
it('TR-050 moved level 8 landings use only floor-adjacent reachable tiles', () => {
  for (const [tile, facing] of [[22, 3], [36, 2]] as const) {
    let state = fixture(8, tile, facing);
    // The six nearer off-path tiles from the review, around path tile 36.
    if (tile === 36) for (const at of [22, 34, 37, 38, 50, 52]) {
      state = { ...state, inventory: inventory([...items(state), { id: at, kind: 'raw', place: { kind: 'floor', tile: at } }]) };
    }
    const flight = items(itemPress(state, 'p0', 'triangle')).find(i => i.id === 999)?.place;
    if (flight?.kind !== 'flight') throw new Error('Missing flight');
    const origin = Math.floor(flight.end.y) * state.level.width + Math.floor(flight.end.x);
    const seen = new Set([origin]);
    for (const at of seen) for (const next of [at - state.level.width, at + state.level.width, at - 1, at + 1]) {
      if (Math.abs(next % state.level.width - at % state.level.width) <= 1 && state.level.tiles[next]?.kind === 'floor') seen.add(next);
    }
    expect(seen.has(flight.rest.tile)).toBe(true);
    const end = { x: flight.rest.tile % state.level.width + 0.5,
      y: Math.floor(flight.rest.tile / state.level.width) + 0.5 };
    for (let i = 0; i <= 200; i++) {
      const x = flight.end.x + (end.x - flight.end.x) * i / 200;
      const y = flight.end.y + (end.y - flight.end.y) * i / 200;
      expect(state.level.tiles[Math.floor(y) * state.level.width + Math.floor(x)]?.kind).toBe('floor');
    }
    expect(flight.rest.tile).not.toBe(tile === 22 ? 50 : 66);
    expect(Math.hypot(flight.end.x - flight.start.x, flight.end.y - flight.start.y)).toBeLessThanOrEqual(4);
  }
});
it('TR-050 separating a cup at a bin beside the path drops it off the path', () => {
  let state = fixture(4, 20, 0);
  const tile = 21;
  const { stations, ...unprepared } = state;
  expect(stations).toBeDefined();
  state = prepareStations({ ...unprepared,
    level: { ...state.level, twists: [{ kind: 'moving-trolley', path: [20] }],
      tiles: state.level.tiles.map((t, i) => i === tile ? { kind: 'station', stationId: 'test-bin', stationType: 'bin' } : [6, 22, 36].includes(i) ? { kind: 'wall' } : t) },
    cooks: state.cooks.map(c => c.id === 'p0' ? { ...c, targetTile: tile } : c) });
  const cup: Item = { id: 1000, kind: 'plate', container: 'cup', contents: [], place: { kind: 'held', cook: 'p0' } };
  state = { ...state, inventory: inventory([{ id: 999, kind: 'dish', container: 'plate',
    contents: [{ id: 1001, kind: 'cooked', ingredient: 'bread', processes: [] }], cup, place: { kind: 'held', cook: 'p0' } }]) };
  const separated = items(itemPress(state, 'p0', 'cross')).find(i => i.id === 1000);
  expect(separated?.place.kind).toBe('floor');
  expect(separated?.place).not.toEqual({ kind: 'floor', tile: 20 });
});

it('TR-009/TR-050 every floor tile and facing publishes a continuous landing, clear or occupied', () => {
  for (const def of LEVELS) for (let tile = 0; tile < def.collision.length; tile++) {
    if (def.collision[tile] !== 'floor') continue;
    for (let facing = 0; facing < 8; facing++) for (const occupied of [false, true]) {
      let state = fixture(def.ordinal, tile, facing as Cook['facing']);
      if (state.level.tiles[tile]?.kind !== 'floor') continue;
      if (occupied) state = { ...state, inventory: inventory([...items(state),
        ...state.level.tiles.flatMap((t, at): Item[] => t.kind === 'floor' || t.kind === 'counter'
          ? [{ id: at + 2000, kind: 'raw', place: { kind: t.kind, tile: at } }] : [])]) };
      const flight = itemPress(state, 'p0', 'triangle').inventory.flights[0]?.place;
      if (flight?.kind !== 'flight') throw new Error('Missing flight');
      const endTile = Math.floor(flight.end.y) * def.width + Math.floor(flight.end.x);
      const path = def.twists.find(t => t.kind === 'moving-trolley')?.path ?? [];
      expect(path).not.toContain(flight.rest.tile);
      if (!flight.hop) {
        expect(endTile).toBe(flight.rest.tile);
        expect(Math.hypot(flight.end.x - (flight.rest.tile % def.width + 0.5),
          flight.end.y - (Math.floor(flight.rest.tile / def.width) + 0.5))).toBeLessThanOrEqual(Math.SQRT1_2);
      } else {
        expect(path).toContain(endTile);
        expect(flight.hop.start).toEqual(flight.end);
        expect(flight.hop.end).toEqual({ x: flight.rest.tile % def.width + 0.5, y: Math.floor(flight.rest.tile / def.width) + 0.5 });
        for (let i = 0; i <= 100; i++) {
          const x = flight.end.x + (flight.hop.end.x - flight.end.x) * i / 100;
          const y = flight.end.y + (flight.hop.end.y - flight.end.y) * i / 100;
          expect(state.level.tiles[Math.floor(y) * def.width + Math.floor(x)]?.kind).toBe('floor');
        }
        const thrower = state.cooks[0], mate = state.cooks[1];
        if (!thrower || !mate) throw new Error('Missing cooks');
        const receiver = { ...mate, x: flight.hop.end.x, y: flight.hop.end.y };
        let thrown = itemPress(state, 'p0', 'triangle');
        thrown = landItems({ ...thrown, cooks: [thrower, receiver], tick: flight.startStep + flight.duration + 1 });
        expect(heldItem(thrown, 'p1')).toBeUndefined();
        expect(thrown.inventory.flights).toHaveLength(1);
        thrown = landItems({ ...thrown, tick: flight.startStep + flight.duration + flight.hop.duration });
        expect(thrown.inventory.floor[flight.rest.tile]?.some(i => i.id === 999)).toBe(true);
      }
    }
  }
}, 60000);
