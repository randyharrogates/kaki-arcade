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

it('TR-022 preserves lateral passing lanes and clears the throat on the authored level', async () => {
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
  const crossed = new Set<string>();
  let frames = new Map<string,SampledInput>();
  for (let tick=0; tick<1200; tick++) {
    // The live driver samples every 100 ms, holding each direction for six ticks.
    if(tick%6===0)frames = new Map(cooks.map((c,i)=>{
      const exit=exits[i];if(exit===undefined)throw Error('Exit');
      const point=corridorWaypoint(level,c,throat,i<4,exit),dx=point.x-c.x,dy=point.y-c.y,len=Math.max(.1,Math.hypot(dx,dy));
      return [c.id,{axes:[dx/len,dy/len,0,0] as const,held:0,pressed:0,released:0,age:0,seq:tick}];
    }));
    const previous=cooks;
    cooks=moveCooks(level,cooks,createTick({frames}),tick);
    for (const [i,c] of cooks.entries()) {
      const before=previous[i];if(!before)throw Error('Cook');
      const line=row+.5;
      if(i<4?before.y<=line&&c.y>line:before.y>=line&&c.y<line){const x=before.x+(c.x-before.x)*(line-before.y)/(c.y-before.y);if(x>=throat%w&&x<=throat%w+1)crossed.add(c.id);}
      for(const other of cooks)if(other.id!==c.id)expect(Math.hypot(c.x-other.x,c.y-other.y)).toBeGreaterThanOrEqual(.355);
    }
  }
  expect(cooks.filter((c,i)=>crossed.has(c.id)&&(i<4?c.y>row+1:c.y<row)).length).toBeGreaterThanOrEqual(6);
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
  const h={note:(_name:string,value:unknown)=>notes.push(value),until:async(predicate:()=>Promise<boolean>)=>{expect(await predicate()).toBe(true);}} as unknown as Harness;
  await settledWalk(h,phone,read,[goal]);
  expect(releases).toBe(2);expect(position).toEqual(goal);
  expect(notes).toHaveLength(4);expect(notes[0]).toBeCloseTo(.81);expect(notes.slice(1)).toEqual([0,0,1]);
});
