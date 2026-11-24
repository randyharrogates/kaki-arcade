import { expect, it } from 'vitest';
import { coverageObstacles } from './wok-coverage';
import { floorRoute } from './walk';
import { compileLevel } from '../../games/tabao-rush/src/levels/loader';
import { LEVELS } from '../../games/tabao-rush/src/levels/catalogue';
import type { SampledInput } from '../../packages/sim-core/src/index';
import type { Page } from 'playwright';
import type { Harness } from './harness';
import type { View } from '../../games/tabao-rush/host/model';

it('TR-010/TR-050 routes level 4 around the trolley at the batch-5 blocked waypoint', () => {
  const definition = LEVELS[3]; if (!definition) throw Error('Level 4');
  const level = compileLevel(definition);
  const blocked = coverageObstacles({ level, cooks: [], trolley: { index: 3, tile: 64 } }, 'seat-1');
  expect([...blocked].sort((a, b) => a - b)).toEqual([49, 50, 64, 65]);
  const targets = level.tiles.flatMap((tile, at) => tile.kind === 'station' &&
    (tile.ingredient === 'rice' || tile.stationType === 'rice') ? [at] : []);
  expect(targets).toHaveLength(2);
  for (const target of targets) {
    const tile = level.tiles[target]; if (tile?.kind !== 'station') throw Error('Station');
    const directions = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const direction = directions[tile.facing ?? 2]; if (!direction) throw Error('Facing');
    const goal = target + (direction[0] ?? 0) + (direction[1] ?? 0) * level.width;
    const route = floorRoute(level, { x: 5.2, y: 4.5 }, goal, blocked);
    expect(route.every(at => !blocked.has(at))).toBe(true);
    expect(route.at(-1)).toBe(goal);
  }
});

it('TR-022 keeps parked cooks blocked and excludes the actor', () => {
  const level = { width: 10, twists: [] } as unknown as View['level'];
  const cooks = [{ id: 'a', x: 1.5, y: 1.5, vx: 0, vy: 0, facing: 0, targetTile: null }, { id: 'b', x: 2.5, y: 1.5, vx: 0, vy: 0, facing: 0, targetTile: null }] as View['cooks'];
  expect([...coverageObstacles({ level, cooks }, 'a')]).toEqual([12]);
});

it('DATA-005 spends eight burst tokens, then waits only for refill', async () => {
  const { roomCreationPacer } = await import('./wok-coverage');
  const pace = roomCreationPacer();
  for (let i = 0; i < 8; i++) expect(pace(1000)).toBe(0);
  expect(pace(1000)).toBe(60000);
  expect(pace(22000)).toBe(39000);
  expect(pace(61000)).toBe(0);
  expect(pace(61000)).toBe(60000);
  expect(pace(181000)).toBe(0);
  expect(pace(181000)).toBe(0);
  expect(pace(181000)).toBe(60000);
});

it.each([6,10,12,18,19].flatMap(cadence=>[false,true].flatMap(batch7=>Array.from({length:8},(_,phase)=>({cadence,batch7,phase})))).concat([{cadence:0,batch7:true,phase:1}]))('TR-022 clears the throat at $cadence ticks (batch7 positions: $batch7, priority phase: $phase)', async ({cadence,batch7,phase}) => {
  const { corridorWaypoint } = await import('./wok-coverage');
  const { moveCooks } = await import('../../games/tabao-rush/src/rules/movement');
  const { createTick } = await import('../../packages/platform/src/index');
  const definition = LEVELS[2]; if (!definition) throw Error('Level 3');
  const level = compileLevel(definition), w = level.width;
  const floor = (at: number) => level.tiles[at]?.kind === 'floor';
  const throat = level.tiles.findIndex((t, at) => t.kind === 'floor' && floor(at-w) && floor(at+w) && !floor(at-1) && !floor(at+1));
  expect(throat).toBeGreaterThanOrEqual(0);
  const row = Math.floor(throat / w);
  const candidates = level.tiles.flatMap((t, at) => t.kind === 'floor' ? [at] : []).filter(at => at !== throat)
    .sort((a,b) => Math.abs(a%w-throat%w)+Math.abs(Math.floor(a/w)-row)-Math.abs(b%w-throat%w)-Math.abs(Math.floor(b/w)-row));
  const starts = [...candidates.filter(at=>Math.floor(at/w)<row).slice(0,4), ...candidates.filter(at=>Math.floor(at/w)>row).slice(0,4)];
  const exits = [...candidates.filter(at=>Math.floor(at/w)>row).slice(-4), ...candidates.filter(at=>Math.floor(at/w)<row).slice(-4)];
  let cooks: Parameters<typeof moveCooks>[1] = starts.map((at,i)=>({id:`p${String(i)}`,x:at%w+.5,y:Math.floor(at/w)+.5,vx:0,vy:0,facing:0,targetTile:null}));
  if(batch7){const positions=[[1.5723354198083246,2.6929445893719377],[1.351181102362206,1.5],[2.2577856301374073,2.52311301531961],[2.5356194377224233,1.5577486284624649],[1.5043600384988614,4.528082993354099],[2.373901364220536,4.492724351546918],[3.5015340748303263,4.44353999253049],[4.387388079732474,4.495674968889804]];cooks=cooks.map((c,i)=>({...c,x:positions[i]?.[0]??c.x,y:positions[i]?.[1]??c.y}));}
  const crossed = new Set<string>();
  let frames = new Map<string,SampledInput>();
  // cadence 0 replays the supplied run's positive feedback gaps; priority phase 1 is tick 1441.
  const recordedGaps=[14,2,11,11,11,8,7,11,11,7,8,14,1,19,6,7,8,13,1,8,7,14,1,8,7,8,18,1,10,13,6,8,12,7,10,5,8,7,9,11,8,8,8,13,1,14,7,6,1,8,7,14,8,7,11,12,12,6,12,7,8,13,7,6,10,11,13,7,2,13,1,12,8,1,13,7,2,8,11,16,6,6,7,13,7,4,12,14,5,9,11,8,12,7,7,14,6,2,12,11,8,14,14,7,7,7,1,8,11,13,7,1,12,14,1,12,15,9,7,1,12,7,7,12,7,7,9,16,2,16,7,7,2,14,6,6,12,2,8,6,12];
  let sampleAt=0,sampleIndex=0;
  for (let tick=0; tick<1200; tick++) {
    // Six ticks is the ideal 100 ms cadence; the supplied run reaches 19 ticks between reads.
    if(tick===sampleAt){frames = new Map(cooks.map((c,i)=>{
      const exit=exits[i];if(exit===undefined)throw Error('Exit');
      const point=corridorWaypoint(level,c,throat,i<4,exit),dx=point.x-c.x,dy=point.y-c.y,len=Math.max(.1,Math.hypot(dx,dy));
      return [c.id,{axes:[dx/len,dy/len,0,0] as const,held:0,pressed:0,released:0,age:0,seq:tick}];
    }));sampleAt+=cadence||(recordedGaps[sampleIndex++]??19);}
    const previous=cooks;
    cooks=moveCooks(level,cooks,createTick({frames}),tick+phase);
    for (const [i,c] of cooks.entries()) {
      const before=previous[i];if(!before)throw Error('Cook');
      const line=row+.5;
      if(i<4?before.y<=line&&c.y>line:before.y>=line&&c.y<line){const x=before.x+(c.x-before.x)*(line-before.y)/(c.y-before.y);if(x>=throat%w&&x<=throat%w+1)crossed.add(c.id);}
      for(const other of cooks)if(other.id!==c.id)expect(Math.hypot(c.x-other.x,c.y-other.y)).toBeGreaterThanOrEqual(.355);
    }
  }
  expect(cooks.filter((c,i)=>crossed.has(c.id)&&(i<4?c.y>row+1:c.y<row)).length,JSON.stringify(cooks)).toBeGreaterThanOrEqual(6);
  expect(corridorWaypoint(level,{x:throat%w+.25,y:row+.5},throat,true,exits[0]??0).x).toBe(throat%w+.25);
});

it('TR-010 batch6 route is cut by parking, not by the trolley alone', async () => {
  const { readFile } = await import('node:fs/promises');
  const data = JSON.parse(await readFile(new URL('./fixtures/wok-coverage-batch6-view.json', import.meta.url), 'utf8')) as { view: View };
  const v = data.view, actor = v.cooks[0];if(!actor)throw Error('Cook');
  expect(()=>floorRoute(v.level,actor,63,coverageObstacles(v,actor.id))).toThrow('No floor route from 18 to 63');
  const route=floorRoute(v.level,actor,63,coverageObstacles({...v,cooks:[]},actor.id));
  expect(route.at(-1)).toBe(63);
  expect(v.cooks.some(c=>c.id!==actor.id&&route.includes(Math.floor(c.y)*v.level.width+Math.floor(c.x)))).toBe(true);
});

it('TR-001/TR-054 rechecks position after release and corrects station-column drift', async () => {
  const { settledWalk } = await import('../../uat/slices/T-19-wok-coverage.mjs');
  const goal={x:9.5,y:1.5};let position={...goal},down=false,releases=0;
  const phone={
    locator:(selector:string)=>selector.includes('.ka-stick')?{boundingBox:()=>Promise.resolve({x:0,y:0,width:178,height:178})}:{count:()=>Promise.resolve(0)},
    mouse:{move:()=>Promise.resolve(),down:()=>{down=true;return Promise.resolve();},up:()=>{down=false;releases++;if(releases===1)position={x:8.69,y:1.5};return Promise.resolve();}},
    waitForTimeout:()=>Promise.resolve(),
  } as unknown as Page;
  const read=()=>{if(down)position={...goal};return Promise.resolve({...position,id:'p1',vx:0,vy:0,facing:6 as const,targetTile:null});};
  const notes: unknown[]=[];
  const h={note:(_name:string,value:unknown)=>notes.push(value),until:async(predicate:()=>Promise<boolean>)=>{for(let i=0;i<20;i++)if(await predicate())return;throw Error('Predicate never settled');}} as unknown as Harness;
  await settledWalk(h,phone,read,[goal]);
  expect(releases).toBe(2);expect(position).toEqual(goal);
  expect(notes).toHaveLength(4);expect(notes[0]).toBeCloseTo(.81);expect(notes.slice(1)).toEqual([0,0,1]);
});

it('TR-001 rejects an old neutral snapshot while a walking release is still in flight', async () => {
  const { settledWalk } = await import('../../uat/slices/T-19-wok-coverage.mjs');
  const goal = { x: 9.5, y: 1.5 };
  let position = { ...goal }, down = false, releases = 0, queued = 0;
  const phone = {
    locator: (selector: string) => selector.includes('.ka-stick')
      ? { boundingBox: () => Promise.resolve({ x: 0, y: 0, width: 178, height: 178 }) }
      : { count: () => Promise.resolve(0) },
    mouse: {
      move: () => Promise.resolve(),
      down: () => { down = true; return Promise.resolve(); },
      up: () => { down = false; if (++releases === 1) queued = 3; return Promise.resolve(); },
    },
    waitForTimeout: () => Promise.resolve(),
  } as unknown as Page;
  const read = () => {
    if (down) position = { ...goal };
    // Two old neutral publications precede the last non-neutral packet reaching the host.
    if (queued > 0 && --queued === 0) position = { x: goal.x + 0.35, y: goal.y };
    return Promise.resolve({ ...position, id: 'p1', vx: 0, vy: 0, facing: 6 as const, targetTile: null });
  };
  const h = {
    note: () => undefined,
    until: async (predicate: () => Promise<boolean>) => {
      for (let i = 0; i < 20; i++) if (await predicate()) return;
      throw Error('Release never settled');
    },
  } as unknown as Harness;
  await settledWalk(h, phone, read, [goal]);
  expect(queued).toBe(0);
  expect(releases).toBe(2);
  const after = await read();
  expect(Math.hypot(after.x - goal.x, after.y - goal.y)).toBeLessThanOrEqual(0.2);
});

it('TR-021 fixture reference geometry equals production for every fixture target and crew size', async () => {
  const { fixturePlaqueReference } = await import('./wok-coverage');
  const { targetPlaque } = await import('../../games/tabao-rush/host/target-highlight');
  const { stationLabel } = await import('../../games/tabao-rush/src/rules/route');
  const { PLAQUE_Y } = await import('../../games/tabao-rush/host/plaque-layout');
  const { FULL_KITCHEN, FIRST_KITCHEN } = await import('../../games/tabao-rush/src/levels/catalogue');
  for (const count of [1, 2, 8]) for (const definition of [FULL_KITCHEN, FIRST_KITCHEN]) {
    const level = compileLevel(definition);
    const tile = level.tiles.findIndex((t, at) => t.kind === 'station' && !!targetPlaque(level, at, false));
    expect(tile, `fixture crew ${String(count)}`).toBeGreaterThanOrEqual(0);
    for (const [at] of level.tiles.entries()) {
      const word = stationLabel(level, at); if (!word) continue;
      for (const versus of [false, true]) {
        const reference = fixturePlaqueReference(level, at, word, versus);
        expect(reference.plaque).toEqual(targetPlaque(level, at, versus));
        expect(reference.height).toBe(reference.plaque.height);
        expect(reference.textTop + reference.plaque.top).toBe(PLAQUE_Y);
        expect(reference.width).toBe(120);
      }
    }
  }
});

it.each([6, 7, 8])('TR-001 old reading order accepts before %s queued walking ticks arrive', async queuedTicks => {
  const { moveCooks } = await import('../../games/tabao-rush/src/rules/movement');
  const { createTick } = await import('../../packages/platform/src/index');
  const { walkPoints } = await import('./walk');
  const definition = LEVELS[0]; if (!definition) throw Error('Level 1');
  const level = compileLevel(definition), goal = { x: 3.5, y: 2.5 };
  let cooks: Parameters<typeof moveCooks>[1] = [{ ...goal, id: 'p1', vx: 0, vy: 0, facing: 0, targetTile: null }];
  let pending = 0;
  const phone = {
    locator: (selector: string) => selector.includes('.ka-stick') ? { boundingBox: () => Promise.resolve({ x: 0, y: 0, width: 178, height: 178 }) } : { count: () => Promise.resolve(0) },
    mouse: { move: () => Promise.resolve(), down: () => Promise.resolve(), up: () => { pending = 3; return Promise.resolve(); } },
  } as unknown as Page;
  const held = createTick({ frames: new Map([['p1', { axes: [1, 0, 0, 0] as const, held: 0, pressed: 0, released: 0, age: 0, seq: 1 }]]) });
  const read = () => {
    if (pending > 0 && --pending === 0) {
      for (let tick = 0; tick < queuedTicks; tick++) cooks = moveCooks(level, cooks, held, tick);
      cooks = moveCooks(level, cooks, createTick(), queuedTicks);
    }
    const cook = cooks[0]; if (!cook) throw Error('Cook');
    return Promise.resolve(cook);
  };
  // Reproduce the old order: walk/release, accept the first neutral publication,
  // then measure. Both reads can predate the final held packets reaching the host.
  await walkPoints(phone, read, [goal], 0.2);
  expect((await read()).vx).toBe(0);
  const accepted = await read();
  expect(Math.hypot(accepted.x - goal.x, accepted.y - goal.y)).toBe(0);
  const eventual = await read();
  const drift = Math.hypot(eventual.x - goal.x, eventual.y - goal.y);
  expect(drift).toBeCloseTo(queuedTicks * 0.05, 12);
  expect(drift).toBeGreaterThanOrEqual(0.28);
  expect(drift).toBeLessThanOrEqual(0.44);
  expect(drift).toBeGreaterThan(0.2);
});

it('TR-021 counts native canvas pixels once at kitchen and screenshot scales', async () => {
  const { nativeFramePixels } = await import('./wok-coverage');
  const texels = [{ x: 0.5, y: 0.5 }, { x: 1.5, y: 0.5 }];
  for (const [fit, expected] of [[0.5, 1], [1, 2], [2, 8]] as const) {
    const points = nativeFramePixels([...texels, ...texels], 10.25, 20.25, fit, 0);
    expect(points).toHaveLength(expected);
    expect(new Set(points.map(p => `${String(p.x)},${String(p.y)}`)).size).toBe(expected);
    // CSS 2x presents each sample as four screenshot pixels, still one native pixel.
    for (const css of [1, 2]) expect(new Set(points.map(p => `${String(p.x * css)},${String(p.y * css)}`)).size).toBe(expected);
  }
});

it('TR-001/TR-020 waits for three neutral input observations while passive motion is still reported', async () => {
  const { settledWalk } = await import('../../uat/slices/T-19-wok-coverage.mjs');
  const goal = { x: 3.5, y: 2.5 }; let samples = 0, releases = 0;
  const phone = {
    locator: (selector: string) => selector.includes('.ka-stick') ? { boundingBox: () => Promise.resolve({ x: 0, y: 0, width: 178, height: 178 }) } : { count: () => Promise.resolve(0) },
    mouse: { move: () => Promise.resolve(), down: () => Promise.resolve(), up: () => { releases++; return Promise.resolve(); } },
  } as unknown as Page;
  const h = { note: () => undefined, until: async (predicate: () => Promise<boolean>) => {
    for (let i = 0; i < 20; i++) if (await predicate()) return;
    throw Error('Input release not acknowledged');
  } } as unknown as Harness;
  const read = () => Promise.resolve({ ...goal, id: 'p1', vx: 0.01, vy: 0, facing: 0 as const, targetTile: null });
  await settledWalk(h, phone, read, [goal], () => Promise.resolve(++samples >= 3));
  expect(samples).toBe(5); // two pending observations, then the unchanged three neutral observations
  expect(releases).toBe(1);
});
