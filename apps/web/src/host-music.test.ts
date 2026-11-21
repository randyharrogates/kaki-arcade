import { spawnSync } from 'node:child_process';
import { gameMetas } from './game-registry';
import { afterEach, expect, it, vi } from 'vitest';
import { musicFixture } from '../../../packages/platform/src/music.fixture';
import type { DialCallbacks } from './host';
import { createHost } from './host';
import { PROTOCOL_VERSION } from '@kaki/protocol';
import { hostSound, MUSIC_PRELOAD_TIMEOUT_MS } from './host-sound';

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
function fixture() {
  const f = musicFixture();
  let changed = () => { /* Installed on context creation. */ };
  const decode = vi.fn(() => Promise.resolve({ duration: 32 }));
  const context = Object.assign(f.context, {
    addEventListener: (_type: string, callback: () => void) => { changed = callback; },
    removeEventListener: vi.fn(), resume: vi.fn(() => Promise.resolve()), close: vi.fn(() => Promise.resolve()),
    decodeAudioData: decode,
  });
  vi.stubGlobal('AudioContext', vi.fn(function () { return context; }));
  vi.stubGlobal('document', { createElement: () => ({ canPlayType: () => 'probably' }) });
  const fetch = vi.fn((url: URL) => Promise.resolve(url.pathname.endsWith('.json')
    ? { ok: true, json: () => Promise.resolve({ music: { A: { webm: { file: 'A.webm', frames: 1645714, rate: 48000 } }, B: { webm: { file: 'B.webm', frames: 1536000, rate: 48000 } } } }) }
    : { ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(1)) }));
  vi.stubGlobal('fetch', fetch);
  const target = new EventTarget();
  const audio = hostSound(target as unknown as Window);
  return { ...f, context, audio, target, fetch, decode, changed: () => { changed(); } };
}
it('PLAT-036 preload decodes once before Start, stays silent until a TV gesture even with an already running context', async () => {
  const f = fixture(); f.audio.selectMusic('A'); f.audio.pauseMusic(true);
  await f.audio.preloadMusic(['A', 'A', 'B']);
  f.changed(); // Some browsers allow a new context to run before the user gesture.
  expect(f.audio.sound.running?.()).toBe(false);
  expect(f.sources).toHaveLength(0);
  const cue = vi.fn(); f.audio.sound.play(cue); expect(cue).not.toHaveBeenCalled();
  expect(f.fetch.mock.calls.filter(([url]) => url.pathname.endsWith('.json'))).toHaveLength(1);
  expect(f.decode).toHaveBeenCalledTimes(2);
  f.target.dispatchEvent(new Event('keydown'));
  expect(f.audio.sound.running?.()).toBe(true);
  f.audio.sound.play(cue); expect(cue).toHaveBeenCalledOnce();
  expect(f.sources).toHaveLength(1);
  expect(f.sources[0]?.loopEnd).toBe(1645714 / 48000);
  expect(f.gains.some(g => g.gain.setTargetAtTime.mock.calls.some(call => call[0] === 1 / 3))).toBe(true);
  const count = f.fetch.mock.calls.length;
  f.context.currentTime += 2; f.audio.selectMusic('B');
  f.audio.pauseMusic(false); f.audio.sound.setLevel('music', 0);
  expect(f.sources[1]?.stop).toHaveBeenCalled();
  f.audio.sound.setLevel('music', 60);
  expect(f.sources).toHaveLength(3);
  await f.audio.preloadMusic(['A', 'B']);
  expect(f.fetch).toHaveBeenCalledTimes(count);
  expect(f.decode).toHaveBeenCalledTimes(2);
  f.audio.dispose();
});
it('PLAT-036 a missing track warns and resolves the loading gate silently', async () => {
  const f = fixture(); const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  await expect(f.audio.preloadMusic(['missing'])).resolves.toBeUndefined();
  f.audio.selectMusic('missing'); f.target.dispatchEvent(new Event('click'));
  expect(f.sources).toHaveLength(0);
  expect(warning).toHaveBeenCalledWith(expect.stringContaining('continuing silently'), expect.any(Error));
  f.audio.dispose();
});

it('PLAT-036 retries failed tracks on a later Start and reports each fault once', async () => {
  const f = fixture(); const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  f.decode.mockRejectedValueOnce(new Error('decode'));
  await f.audio.preloadMusic(['A']);
  await f.audio.preloadMusic(['A']);
  expect(f.decode).toHaveBeenCalledTimes(2);
  expect(warning).toHaveBeenCalledTimes(1);
  expect(f.fetch.mock.calls.filter(([url]) => url.pathname.endsWith('.json'))).toHaveLength(1);
  f.audio.dispose();
});
it('PLAT-036 retries a rejected manifest request', async () => {
  const f = fixture(); vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  f.fetch.mockRejectedValueOnce(new Error('offline'));
  await f.audio.preloadMusic(['A']); await f.audio.preloadMusic(['A']);
  expect(f.decode).toHaveBeenCalledTimes(1); f.audio.dispose();
});
it('PLAT-036 falls back to AAC after WebM decode fails', async () => {
  const f = fixture();
  f.fetch.mockImplementation((url: URL) => Promise.resolve(url.pathname.endsWith('.json')
    ? { ok: true, json: () => Promise.resolve({ music: { A: {
      webm: { file: 'A.webm', frames: 1645714, rate: 48000 },
      m4a: { file: 'A.m4a', frames: 1645714, rate: 48000 },
    }, B: { webm: { file: 'B.webm', frames: 1536000, rate: 48000 } } } }) }
    : { ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(1)) }));
  f.decode.mockRejectedValueOnce(new Error('unsupported'));
  await f.audio.preloadMusic(['A']); f.audio.selectMusic('A'); f.audio.start();
  expect(f.fetch.mock.calls.map(([url]) => url.pathname.split('/').at(-1))).toEqual(['manifest.json', 'A.webm', 'A.m4a']);
  expect(f.sources[0]?.loopEnd).toBe(1645714 / 48000); f.audio.dispose();
});
it('PLAT-036 catches scheduling faults in select and pause once', async () => {
  const f = fixture(); const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  await f.audio.preloadMusic(['A']); f.audio.start();
  f.context.createBufferSource = () => { throw new Error('scheduling'); };
  expect(() => { f.audio.selectMusic('A'); }).not.toThrow();
  const duck = f.gains[4]; if (duck) duck.gain.setTargetAtTime.mockImplementation(() => { throw new Error('pause'); });
  expect(() => { f.audio.pauseMusic(true); }).not.toThrow();
  expect(warning).toHaveBeenCalledTimes(1); f.audio.dispose();
});

for (const stalled of ['fetch', 'track fetch', 'decode'] as const) it(`PLAT-036 stalled ${stalled} lets Start reach playing and retries without late playback`, async () => {
  vi.useFakeTimers();
  const f = fixture();
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  let settle = () => { /* Resolve the stalled attempt below. */ };
  let stalledSignal: AbortSignal | undefined;
  const fetchTrack = f.fetch.getMockImplementation();
  if (stalled === 'track fetch' && fetchTrack) f.fetch.mockImplementationOnce(fetchTrack);
  if (stalled !== 'decode') f.fetch.mockImplementationOnce((_url: unknown, init?: { signal?: AbortSignal }) => new Promise(resolve => { stalledSignal = init?.signal; settle = () => { resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(1)) }); }; }));
  else f.decode.mockImplementationOnce(() => new Promise(resolve => { settle = () => { resolve({ duration: 32 }); }; }));
  let callbacks: DialCallbacks | undefined;
  const host = createHost({
    clock: { now: () => Date.now(), schedule: (callback, ms) => setTimeout(callback, ms), cancel: handle => { clearTimeout(handle as ReturnType<typeof setTimeout>); } },
    storage: { getItem: () => null, setItem: () => { /* No external side effect in this fixture. */ }, removeItem: () => { /* No external side effect in this fixture. */ } },
    mintToken: () => '1'.repeat(32), lifecycle: { subscribe: () => () => { /* No external side effect in this fixture. */ } },
    dial: (_saved, cb) => { callbacks = cb; return Promise.resolve({ credentials: { code: 'H7KQ9MXR', hostToken: '1'.repeat(32) }, reopened: false, stop: () => { /* No external side effect in this fixture. */ } }); },
    session: { start: () => f.audio.preloadMusic(['A']), stop: () => { /* No external side effect in this fixture. */ } },
  }, () => { /* No external side effect in this fixture. */ });
  try {
    await host.start();
    callbacks?.peer('a', { sendHost: () => true, bindIdentity: () => { /* No external side effect in this fixture. */ }, close: () => { /* No external side effect in this fixture. */ } });
    callbacks?.control('a', { v: PROTOCOL_VERSION, t: 'hello', name: 'Music' });
    for (const action of ['open', 'next', 'select', 'start'] as const) {
      await vi.advanceTimersByTimeAsync(200); host.leaderInput('a', action);
    }
    await vi.advanceTimersByTimeAsync(MUSIC_PRELOAD_TIMEOUT_MS - 1);
    expect(host.room.phase).not.toBe('playing');
    if (stalled === 'track fetch') expect(stalledSignal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(host.room.phase).toBe('playing');
    // Nothing loads during play: the stalled track download is cancelled at the limit.
    if (stalled === 'track fetch') expect(stalledSignal?.aborted).toBe(true);
    expect(warning).toHaveBeenCalledTimes(1);
    f.audio.selectMusic('B'); f.audio.start();
    settle(); await vi.advanceTimersByTimeAsync(0);
    expect(f.sources).toHaveLength(0);
    await f.audio.preloadMusic(['A']);
    expect(f.decode).toHaveBeenCalledTimes(stalled === 'decode' ? 2 : 1);
    f.audio.selectMusic('A'); expect(f.sources).toHaveLength(1);
  } finally { host.stop(); f.audio.dispose(); vi.useRealTimers(); }
});


it('PLAT-036 PERF-023 pipeline tracks and rounds cover actual TypeScript GameMeta music', () => {
  const script = `
import sys,json
sys.path.insert(0,'tools/assets')
from music import TRACKS,attach_music
from pathlib import Path
rounds=json.loads(Path('assets/src/pipeline.json').read_text())['rounds']
rounds.update({g:[] for g in sys.argv[1:]})
rounds['venue-fixture']=['tabao-rush-floor']
m={'rounds':{name:{'sets':sets,'totals':{}} for name,sets in rounds.items()}}
attach_music(m,{t:{c:{'bytes':1} for c in ('webm','m4a')} for t in TRACKS})
print(json.dumps({'tracks':TRACKS,'rounds':m['rounds']}))
`;
  const result = spawnSync('python3', ['-c', script, ...gameMetas.map(game => game.id)], { encoding: 'utf8', timeout: 10_000 });
  expect(result.status, result.stderr).toBe(0);
  const pipeline = JSON.parse(result.stdout) as { tracks: string[]; rounds: Record<string, { sets: string[]; music: string[] }> };
  for (const game of gameMetas) {
    for (const id of game.music ?? []) expect(pipeline.tracks).toContain(id);
    expect(pipeline.rounds[game.id]?.music).toEqual([...new Set(['music-a-kopitiam', ...(game.music ?? [])])]);
  }
  for (const [name, round] of Object.entries(pipeline.rounds)) {
    const game = gameMetas.find(meta => meta.id === name || round.sets.some(set => set.startsWith(meta.id + '-')));
    expect(round.music).toEqual([...new Set(['music-a-kopitiam', ...(game?.music ?? [])])]);
  }
});
