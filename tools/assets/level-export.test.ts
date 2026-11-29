import { readFileSync } from 'node:fs';
import { TUTORIAL_LEVEL } from '../../games/tabao-rush/src/rules/tutorial';
import { TEAM_THEMES } from '../../packages/ui/src/colour';
import { describe, expect, it } from 'vitest';
import { ARENAS, FULL_KITCHEN, LEVELS } from '../../games/tabao-rush/src/levels/catalogue';

describe('TR-050 generated level sources', () => {
  for (const level of [...LEVELS, FULL_KITCHEN, ...ARENAS]) it(level.id, () => {
    const { id, venue, width, height, collision, stations, spawns } = level;
    const source: unknown = JSON.parse(readFileSync(new URL(`../../assets/src/tabao-rush/levels/${id}.json`, import.meta.url), 'utf8'));
    expect(source).toEqual({ id, venue, width, height, collision, stations, spawns,
      ...(ARENAS.includes(level) ? { kitchens: level.kitchens, twists: level.twists,
        teamColours: { 'team-0': TEAM_THEMES.red.colour, 'team-1': TEAM_THEMES.blue.colour } } : {}) });
  });
});

// TR-050/TR-057: round keys are the level IDs used by preload/roundLevelId.
it('registers exactly one shipped Terrazzo set and round for all nine co-op levels and three arenas', () => {
  const config = JSON.parse(readFileSync(new URL('../../assets/src/pipeline.levels.json', import.meta.url), 'utf8')) as {
    renders: { id: string; args: string[]; script: string; inputs: string[]; extraInputs: string[]; outputs: string[]; timeoutSeconds: number }[];
    sets: { id: string; levelSource: string; look: string; folder: string }[];
    rounds: Record<string, { sets: string[]; extends: string; stationAnchors: string; collisionMap: string }>;
    generatedSources: { outputs: string[] }[];
  };
  const levels = [...LEVELS, FULL_KITCHEN, ...ARENAS];
  expect(levels).toHaveLength(12);
  expect(config.sets).toHaveLength(12);
  expect(Object.keys(config.rounds).sort()).toEqual(levels.map(l => l.id).sort());
  expect(config.generatedSources[0]?.outputs.slice().sort()).toEqual([...levels.map(l => `tabao-rush/levels/${l.id}.json`), 'tabao-rush/levels/tutorial.json'].sort());
  for (const level of levels) {
    const source = `tabao-rush/levels/${level.id}.json`;
    const sets = config.sets.filter(s => s.levelSource === source);
    expect(sets).toHaveLength(1);
    const set = sets[0];
    if (!set) throw new Error(`Missing background set for ${level.id}`);
    expect(set.look).toBe('terrazzo');
    expect(config.rounds[level.id]).toEqual({ sets: ARENAS.includes(level) ? [set.id] : [set.id, 'tabao-rush-level-tutorial'],
      ...(!ARENAS.includes(level) ? { files: ['tabao-rush/levels/tutorial/terrazzo/anchors.json'] } : {}), extends: 'tabao-rush',
      stationAnchors: `${set.folder}/anchors.json`, collisionMap: `${set.folder}/collision.json` });
    const jobs = config.renders.filter(j => j.args[1] === level.id);
    const shipped = jobs.filter(j => j.args[3] === 'terrazzo');
    expect(shipped).toHaveLength(1);
    const job = shipped[0];
    expect(job).toMatchObject({ script: 'timber_first_shift.py', inputs: [source], timeoutSeconds: 600,
      outputs: [`${set.folder}/background.png`, `${set.folder}/anchors.json`, `${set.folder}/collision.json`] });
    expect(job?.extraInputs).toEqual(expect.arrayContaining([
      'design-gate/wok-kaki-kitchen-preview/B-kitchen.blend', 'tools/blender/items.py', 'tools/blender/arena_props.py',
      'tools/blender/levels.py', 'tools/blender/kalib.py', 'tools/blender/station_geometry.py', 'tools/assets/pipeline.py',
    ]));
    if (level !== LEVELS[0] && level !== FULL_KITCHEN) expect(jobs).toHaveLength(1);
  }
});

it('leaves every runtime trolley path as unoccupied baked floor', () => {
  let count = 0;
  for (const level of LEVELS) for (const twist of level.twists) if (twist.kind === 'moving-trolley') {
    count++;
    const source = JSON.parse(readFileSync(new URL(`../../assets/src/tabao-rush/levels/${level.id}.json`, import.meta.url), 'utf8')) as {
      collision: string[]; stations: { tile: number }[];
    };
    for (const tile of twist.path) {
      expect(source.collision[tile]).toBe('floor');
      expect(source.stations.some(s => s.tile === tile)).toBe(false);
    }
  }
  expect(count).toBe(3);
});

it('TR-055 TR-041 exports the actual tutorial tiles and registers its kopitiam bake', () => {
  const source = JSON.parse(readFileSync(new URL('../../assets/src/tabao-rush/levels/tutorial.json', import.meta.url), 'utf8')) as {
    id: string; venue: string; width: number; height: number; collision: string[];
    stations: { id: string; tile: number; kind: string; ingredient?: string; facing: number }[];
    spawns: { tile: number; facing: number }[];
  };
  expect(source.id).toBe(TUTORIAL_LEVEL.id);
  expect(source.venue).toBe(LEVELS[0]?.venue);
  expect([source.width, source.height]).toEqual([TUTORIAL_LEVEL.width, TUTORIAL_LEVEL.height]);
  expect(source.collision).toEqual(TUTORIAL_LEVEL.tiles.map(tile => tile.kind === 'station' ? 'counter' : tile.kind));
  expect(source.stations).toEqual(TUTORIAL_LEVEL.tiles.flatMap((tile, index) => tile.kind === 'station' ? [{
    id: tile.stationId, tile: index, kind: tile.ingredient ? 'crate' : tile.stationType,
    facing: tile.facing ?? 2, ...(tile.ingredient ? { ingredient: tile.ingredient } : {}),
  }] : []));
  expect(source.spawns.map(spawn => [spawn.tile, spawn.facing])).toEqual(TUTORIAL_LEVEL.spawns.map(spawn => [Math.floor(spawn.y) * source.width + Math.floor(spawn.x), spawn.facing ?? 2]));
  const config = JSON.parse(readFileSync(new URL('../../assets/src/pipeline.tutorial.json', import.meta.url), 'utf8')) as {
    renders: { timeoutSeconds: number; args: string[] }[]; sets: { id: string; look: string; levelSource: string }[];
    rounds: Record<string, { sets: string[]; files?: string[] }>;
  };
  expect(config.sets[0]).toMatchObject({ id: 'tabao-rush-level-tutorial', look: 'terrazzo', levelSource: 'tabao-rush/levels/tutorial.json' });
  expect(config.renders[0]).toMatchObject({ script: 'timber_first_shift.py', timeoutSeconds: 600, args: ['--level', 'tutorial', '--look', 'terrazzo'] });
  expect(Object.keys(config.rounds)).toEqual(['tutorial']);
  expect(source.stations).toContainEqual({ id: 'cucumber', tile: 30, kind: 'crate', ingredient: 'cucumber', facing: 2 });
  expect(source.stations).toContainEqual({ id: 'tutorial-serving', tile: 45, kind: 'serving', facing: 6 });
  for (const arena of ARENAS) expect(config.rounds[arena.id]).toBeUndefined();
});
