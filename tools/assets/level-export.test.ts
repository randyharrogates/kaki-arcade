import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FULL_KITCHEN, LEVELS } from '../../games/tabao-rush/src/levels/catalogue';

describe('TR-050 generated level sources', () => {
  for (const level of [...LEVELS, FULL_KITCHEN]) it(level.id, () => {
    const { id, venue, width, height, collision, stations, spawns } = level;
    const source: unknown = JSON.parse(readFileSync(new URL(`../../assets/src/tabao-rush/levels/${id}.json`, import.meta.url), 'utf8'));
    expect(source).toEqual({ id, venue, width, height, collision, stations, spawns });
  });
});

// TR-050/TR-057: round keys are the level IDs used by preload/roundLevelId.
it('registers exactly one shipped Terrazzo set and round for all nine levels', () => {
  const config = JSON.parse(readFileSync(new URL('../../assets/src/pipeline.levels.json', import.meta.url), 'utf8')) as {
    renders: { id: string; args: string[] }[];
    sets: { id: string; levelSource: string; look: string; folder: string }[];
    rounds: Record<string, { sets: string[]; extends: string; stationAnchors: string; collisionMap: string }>;
    generatedSources: { outputs: string[] }[];
  };
  const levels = [...LEVELS, FULL_KITCHEN];
  expect(levels).toHaveLength(9);
  expect(config.sets).toHaveLength(9);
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
