import { readFileSync } from 'node:fs';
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
  expect(config.generatedSources[0]?.outputs.slice().sort()).toEqual(levels.map(l => `tabao-rush/levels/${l.id}.json`).sort());
  for (const level of levels) {
    const source = `tabao-rush/levels/${level.id}.json`;
    const sets = config.sets.filter(s => s.levelSource === source);
    expect(sets).toHaveLength(1);
    const set = sets[0];
    if (!set) throw new Error(`Missing background set for ${level.id}`);
    expect(set.look).toBe('terrazzo');
    expect(config.rounds[level.id]).toEqual({ sets: [set.id], extends: 'tabao-rush',
      stationAnchors: `${set.folder}/anchors.json`, collisionMap: `${set.folder}/collision.json` });
    const jobs = config.renders.filter(j => j.args[1] === level.id);
    expect(jobs.filter(j => j.args[3] === 'terrazzo')).toHaveLength(1);
    if (ARENAS.includes(level)) {
      const job = jobs[0];
      expect(job).toMatchObject({ script: 'arena_props.py', inputs: [source], timeoutSeconds: 600,
        outputs: [`${set.folder}/background.png`, `${set.folder}/anchors.json`, `${set.folder}/collision.json`] });
      expect(job?.extraInputs).toEqual(expect.arrayContaining([
        'tools/blender/levels.py', 'tools/blender/kalib.py', 'tools/blender/station_geometry.py', 'tools/assets/pipeline.py', 'packages/ui/src/colour.ts',
      ]));
    }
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
