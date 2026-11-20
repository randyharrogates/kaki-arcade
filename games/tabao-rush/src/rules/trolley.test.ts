import { required } from '../levels/journey.fixture';
import { createRng } from '@kaki/sim-core';
import { expect, it } from 'vitest';
import { createTick } from '@kaki/platform';
import { LEVELS } from '../levels/catalogue';
import { loadLevel } from '../levels/loader';
import { validateLevel } from '../levels/validator';
import { advanceTrolley, trolleyCollision, TROLLEY_CADENCE, TROLLEY_WARNING } from './trolley';
import { inventory } from './state';
import { clearOfWalls } from './level';
import { moveCooks } from './movement';
const player = { id: 'p0', seat: 1, name: 'Cook', colour: 'seat-1' as const };
it.each(LEVELS.filter(l => l.twists.some(t => t.kind === 'moving-trolley')))('TR-050 $id trolley is seeded, waits for cooks and blocks movement', level => {
  const state = required(loadLevel(level, 808, [player]).state);
  const path = level.twists.find(t => t.kind === 'moving-trolley');
  if (path?.kind !== 'moving-trolley') throw new Error('Missing path');
  expect(state.trolley?.index).toBe(createRng(808).a % path.path.length);
  expect(advanceTrolley({ ...state, tick: TROLLEY_WARNING })).toEqual({ ...state, tick: TROLLEY_WARNING });
  const ready = { ...state, tick: TROLLEY_WARNING + TROLLEY_CADENCE };
  const moved = advanceTrolley(ready);
  expect(moved.trolley?.index).toBe(((state.trolley?.index ?? 0) + 1) % path.path.length);
  expect(moved).toEqual(advanceTrolley(JSON.parse(JSON.stringify(ready)) as typeof ready));
  const tile = required(moved.trolley).tile;
  const cook = { ...required(state.cooks[0]), x: tile % level.width + 0.5, y: Math.floor(tile / level.width) + 0.5 };
  expect(advanceTrolley({ ...ready, cooks: [cook] }).trolley).toEqual(state.trolley);
  expect(advanceTrolley({...ready,inventory:inventory([{id:0,kind:'raw',place:{kind:'floor',tile}}])}).trolley).toEqual({...state.trolley,blockedSince:ready.tick});
  expect(advanceTrolley({...ready,inventory:{...ready.inventory,reserved:{[tile]:1}}}).trolley).toEqual({...state.trolley,blockedSince:ready.tick});
  expect(clearOfWalls(trolleyCollision(moved), cook.x, cook.y)).toBe(false);
  expect(trolleyCollision({...moved,tick:moved.tick+1})).toBe(trolleyCollision(moved));
  expect(state.level.tiles[tile]?.kind).toBe('floor');
  const neighbour = { ...cook, x: cook.x - 1 };
  let cooks = [neighbour];
  const input = createTick({frames:new Map([['p0',{held:0,pressed:0,released:0,axes:[1,0,0,0],age:0,seq:1}]])});
  for(let tick=0;tick<60;tick++) cooks = [...moveCooks(trolleyCollision(moved), cooks, input, tick)];
  expect(cooks[0]?.x).toBeLessThanOrEqual(tile % level.width - 0.2 + 1e-8);
  expect(validateLevel(level)).toEqual([]);
});
it('TR-050 validator rejects a trolley that strands a station and missing plating capacity', () => {
  const level = required(LEVELS[7]);
  const facing = {...level,stations:level.stations.map(a=>a.tile===33?{...a,facing:4 as const}:a),twists:[{kind:'moving-trolley' as const,path:[31,32,47,46]}]};
  expect(facing.stations.some(a=>a.tile===33)).toBe(true);
  expect(validateLevel(facing).join()).toContain('reachability');
  expect(validateLevel({ ...level, stations: level.stations.filter(a => a.kind !== 'plating' || a === level.stations.find(s => s.kind === 'plating')) }).join()).toContain('two plating');
});

it('TR-050 dropped plates and reserved landings reverse after two seconds; cooks keep waiting', () => {
  const state = required(loadLevel(required(LEVELS[5]), 808, [player]).state);
  const start = {...state, trolley:{index:1,tile:41}, cooks: [], tick: TROLLEY_WARNING + TROLLEY_CADENCE};
  const next = required(advanceTrolley(start).trolley).tile;
  for (const inv of [inventory([{id:0,kind:'plate',place:{kind:'floor',tile:next}}]), {...state.inventory,reserved:{[next]:1}}]) {
    let waiting = advanceTrolley({...start,inventory:inv});
    expect(waiting.trolley?.tile).toBe(start.trolley.tile);
    waiting = advanceTrolley({...waiting,tick:start.tick+TROLLEY_WARNING-1});
    expect(waiting.trolley?.direction).toBeUndefined();
    const reversed = advanceTrolley({...waiting,tick:start.tick+TROLLEY_WARNING});
    expect(reversed.trolley?.direction).toBe(-1);
    const moved = advanceTrolley({...reversed,tick:start.tick+TROLLEY_CADENCE});
    expect(moved.trolley?.tile).not.toBe(start.trolley.tile);
  }
  const cook = {...required(state.cooks[0]),x:next%state.level.width+0.5,y:Math.floor(next/state.level.width)+0.5};
  let waiting = {...start,cooks:[cook]};
  for(let tick=start.tick;tick<start.tick+TROLLEY_CADENCE*3;tick++) waiting=advanceTrolley({...waiting,tick}) as typeof waiting;
  expect(waiting.trolley).toEqual(start.trolley);
});

it.each([
  [3, [35,36,37,38,39,40,50,51,52,53,54,55], [56,57,58,57]],
  [5, [26,27,28,34,36,37,38,39,55,65,66,72,73], [40,41,42,41]],
  [7, [16,19,24,25,26,40,50,52,53,63,73], [36,37,38,37]],
] as const)('TR-050 rejects round 3 parked-trolley chokepoints on level index %s', (index, islands, path) => {
  const level = required(LEVELS[index]);
  // Empty station list isolates the floor graph from changes to station placement.
  const collision = level.collision.map((_,tile) => tile >= 16 && tile <= 73 && tile % 15 > 0 && tile % 15 < 14 && !islands.some(at => at === tile) ? 'floor' as const : 'counter' as const);
  const problems = validateLevel({...level,stations:[],collision,twists:[{kind:'moving-trolley',path:[...path]}]});
  expect(problems.join()).toContain('Trolley must preserve floor without single-tile chokepoints');
  expect(problems.join()).not.toContain('Work floor must have no single-tile chokepoint');
});

it.each(LEVELS.filter(level => level.twists.some(t => t.kind === 'moving-trolley')))('TR-050 $id can reverse away from one dropped plate from every path position', level => {
  const state = required(loadLevel(level,808,[player]).state);
  const twist = level.twists.find(t => t.kind === 'moving-trolley');
  if (twist?.kind !== 'moving-trolley') throw new Error('Missing trolley');
  for(let index=0;index<twist.path.length;index++) {
    const tile = required(twist.path[index]);
    const blocked = required(twist.path[(index+1)%twist.path.length]);
    let waiting = {...state,cooks:[],trolley:{index,tile},inventory:inventory([{id:0,kind:'plate',place:{kind:'floor',tile:blocked}}]),tick:TROLLEY_WARNING+TROLLEY_CADENCE};
    for(let tick=waiting.tick;tick<=TROLLEY_WARNING+TROLLEY_CADENCE*2;tick++) waiting=advanceTrolley({...waiting,tick}) as typeof waiting;
    expect(waiting.trolley.tile).not.toBe(tile);
    expect(waiting.trolley.tile).not.toBe(blocked);
  }
});

it.each(LEVELS.filter(l => l.twists.some(t => t.kind === 'moving-trolley')))('TR-050/D-337 $id drops and throws never rest on any path tile', async level => {
  const { dropLeaving, floorTile, itemPress, landItems, THROW_STEPS } = await import('./items');
  const state = required(loadLevel(level, 811, [player]).state);
  const path = required(level.twists.find(t => t.kind === 'moving-trolley'));
  for (const tile of path.path) {
    const x = tile % level.width + 0.5, y = Math.floor(tile / level.width) + 0.5;
    const cook = { ...required(state.cooks[0]), x, y, facing: 0 as const };
    const item = { id: 1, kind: 'raw' as const, ingredient: 'chicken' as const, processes: [], place: { kind: 'held' as const, cook: player.id } };
    const held = { ...state, cooks: [cook], inventory: { ...inventory(), held: { [player.id]: item } } };
    const expected = state.level.tiles.flatMap((t, i) => t.kind === 'floor' && !path.path.includes(i) ? [i] : []).sort((a, b) => {
      const distance = (i: number) => (i % level.width + 0.5 - x) ** 2 + (Math.floor(i / level.width) + 0.5 - y) ** 2;
      return distance(a) - distance(b) || a - b;
    })[0];
    expect(floorTile(held, cook)).toBe(expected);
    expect(dropLeaving(held, player.id).inventory.floor[required(expected)]).toHaveLength(1);
    // Isolate landing selection: a clear four-tile throw ends on each path tile.
    const launch = { ...cook, x: x < 4.5 ? x + 4 : x - 4, facing: x < 4.5 ? 4 as const : 0 as const };
    const clear = { ...held, cooks: [launch], level: { ...held.level, tiles: held.level.tiles.map(() => ({ kind: 'floor' as const })) } };
    const planned = required(itemPress(clear, player.id, 'triangle').inventory.flights[0]).place;
    if (planned.kind !== 'flight') throw new Error('Missing path landing');
    const nearest = floorTile(clear, cook);
    expect(planned.rest).toEqual({ kind: 'floor', tile: nearest });
    expect(planned.hop?.start).toEqual(planned.end);
    expect(planned.hop?.end).toEqual({ x: nearest % level.width + 0.5, y: Math.floor(nearest / level.width) + 0.5 });
    for (const facing of [0, 2, 4, 6] as const) {
      const thrown = itemPress({ ...held, cooks: [{ ...cook, facing }] }, player.id, 'triangle');
      const flight = required(thrown.inventory.flights[0]).place;
      if (flight.kind !== 'flight') throw new Error('Missing flight');
      if (flight.rest.kind === 'floor') expect(path.path).not.toContain(flight.rest.tile);
      if (!flight.hop) expect(Math.floor(flight.end.y) * level.width + Math.floor(flight.end.x)).toBe(flight.rest.tile);
      else expect(flight.hop.start).toEqual(flight.end);
      const landed = landItems({ ...thrown, tick: thrown.tick + THROW_STEPS });
      for (const pathTile of path.path) expect(landed.inventory.floor[pathTile] ?? []).toHaveLength(0);
    }
  }
});

it.each(LEVELS)('TR-050/D-337 $id validates counter access off trolley paths', level => {
  expect(validateLevel(level)).toEqual([]);
  const tile = level.collision.findIndex(kind => kind === 'counter');
  const collision = level.collision.map((kind, i) => i === tile ? kind : 'wall');
  expect(validateLevel({ ...level, collision }).join()).toContain(`Counter ${String(tile)} needs access floor off the trolley path.`);
});
