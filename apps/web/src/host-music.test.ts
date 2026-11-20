import { afterEach, expect, it, vi } from 'vitest';
import { musicFixture } from '../../../packages/platform/src/music.fixture';
import { hostSound } from './host-sound';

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
    ? { ok: true, json: () => Promise.resolve({ music: { A: { webm: { file: 'A.webm' } }, B: { webm: { file: 'B.webm' } } } }) }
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
  expect(f.decode).toHaveBeenCalledTimes(2);
  f.target.dispatchEvent(new Event('keydown'));
  expect(f.audio.sound.running?.()).toBe(true);
  f.audio.sound.play(cue); expect(cue).toHaveBeenCalledOnce();
  expect(f.sources).toHaveLength(1);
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
