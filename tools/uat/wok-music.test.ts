import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { recordRoundMusic } from '../../uat/slices/T-17-one-level.mjs';
import type { Harness } from './harness';

it('TR-063 records the observed Wok replay and rejects a requested, silent or paused track', async () => {
  const evidence = await mkdtemp(join(tmpdir(), 'wok-music-'));
  const track = 'music-c-gamelan';
  const playing = { phase: 'play', level: 'kopitiam-first-shift', tick: 120,
    music: { track, requested: track, unlocked: true, paused: false } };
  const samples = [
    { ...playing, phase: 'tutorial' },
    { ...playing, music: { ...playing.music, track: 'music-b-arcade' } },
    { ...playing, music: { ...playing.music, unlocked: false } },
    { ...playing, music: { ...playing.music, paused: true } },
    playing,
  ];
  let index = 0;
  const h = {
    evidence, code: 'TEST',
    host: { evaluate: () => Promise.resolve(samples[index++]) },
    until: async (predicate: () => Promise<boolean>) => {
      while (index < samples.length) if (await predicate()) return;
      throw Error('No matching sample');
    },
  } as unknown as Harness;
  try {
    await recordRoundMusic(h,'replay',track);
    expect(index).toBe(samples.length);
    const record = () => readFile(join(evidence,'music-replay.json'),'utf8').then(text => JSON.parse(text) as unknown);
    expect(await record()).toEqual({round:'replay', room:'TEST', expected:track, observed:playing});
    index = 0;
    samples.pop();
    await expect(recordRoundMusic(h,'replay',track)).rejects.toThrow('No matching sample');
    expect(await record()).toMatchObject({observed:samples.at(-1)});
  } finally {
    await rm(evidence,{recursive:true,force:true});
  }
});
