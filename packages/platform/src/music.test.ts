import { expect, it, vi } from 'vitest';
import { rotateMusic } from './sound';
import { createHostSnapshotStore } from './reconnect/host-store';
import { createRoom } from './room/room';
import { musicFixture } from './music.fixture';
it('PLAT-036 loops decoded buffers only after TV unlock and overlaps equal-power transitions', () => {
  const f = musicFixture(); f.player.select('A'); expect(f.sources).toHaveLength(0);
  f.player.unlock(true); expect(f.sources[0]?.loop).toBe(true); expect(f.sources[0]?.start).toHaveBeenCalledWith(10);
  f.context.currentTime = 12; f.player.select('B');
  expect(f.sources[1]?.start).toHaveBeenCalledWith(12);
  expect(f.sources[0]?.stop).toHaveBeenCalledWith(13);
  expect(f.gains[6]?.gain.setValueAtTime).toHaveBeenCalledWith(Math.fround(Math.SQRT1_2), 12.5);
  f.player.select('B'); expect(f.sources).toHaveLength(2);
});
it('PLAT-036 Music zero stops playback, slider restores it, pause ducks without changing the saved level', () => {
  const f = musicFixture(); f.player.unlock(true); f.player.select('A');
  f.player.pause(true); expect(f.gains[4]?.gain.setTargetAtTime).toHaveBeenLastCalledWith(1 / 3, 10, 0.02);
  f.player.pause(false); expect(f.gains[4]?.gain.setTargetAtTime).toHaveBeenLastCalledWith(1, 10, 0.02);
  f.sound.setLevel('music', 0); f.player.levelChanged();
  expect(f.player.state().track).toBeNull(); expect(f.sources[0]?.stop).toHaveBeenLastCalledWith(10);
  f.sound.setLevel('music', 80); f.player.levelChanged();
  expect(f.player.state().track).toBe('A'); expect(f.sound.getLevel('music')).toBe(80);
  expect(f.gains[2]?.gain.setTargetAtTime).toHaveBeenLastCalledWith(0.8, 10, 0.02);
});
it('D-314 rotates in order per game and retains the next track through the room snapshot store', () => {
  const game = { id: 'one', music: ['B', 'C'] };
  let rotated = rotateMusic({}, game); expect(rotated.track).toBe('B');
  let raw: string | null = null;
  const store = createHostSnapshotStore({ clock: { now: () => 1000, schedule: vi.fn(), cancel: vi.fn() }, storage: { getItem: () => raw, setItem: (_key, value) => { raw = value; }, removeItem: vi.fn() }, validateSelection: () => true });
  expect(store.write({ credentials: { code: 'ABCDEFGH', hostToken: 'a'.repeat(64) }, createdAt: 1000, room: createRoom(), scores: {}, results: [], selection: null, musicRotation: rotated.indices })).toBe(true);
  const restored = store.read(); expect(restored).not.toBeNull();
  rotated = rotateMusic(restored?.musicRotation ?? {}, game); expect(rotated.track).toBe('C');
  expect(rotateMusic(rotated.indices, { ...game, id: 'two' }).track).toBe('B');
  expect(rotateMusic(rotated.indices, game).track).toBe('B');
});

it('PLAT-036 schedules native equal-power curves and releases outgoing and disposed loops', () => {
  const f = musicFixture();
  const curves = vi.fn();
  const createGain = f.context.createGain.bind(f.context);
  f.context.createGain = () => Object.assign(createGain(), { gain: {
    value: 1, setValueAtTime: vi.fn(), setTargetAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(), setValueCurveAtTime: curves,
  } });
  f.player.unlock(true); f.player.select('A');
  f.context.currentTime += 2; f.player.select('B');
  const incoming = curves.mock.calls[2]?.[0] as Float32Array;
  const outgoing = curves.mock.calls[1]?.[0] as Float32Array;
  expect(incoming[0]).toBe(0); expect(incoming[64]).toBe(1);
  expect(outgoing[0]).toBe(1); expect(outgoing[64]).toBeCloseTo(0);
  for (let i = 0; i < 65; i++) expect((incoming[i] ?? 0) ** 2 + (outgoing[i] ?? 0) ** 2).toBeCloseTo(1, 6);
  expect(curves.mock.calls[1]?.slice(1)).toEqual([12, 1]);
  const ended = f.sources[0]?.addEventListener.mock.calls[0]?.[1] as (() => void);
  ended(); expect(f.sources[0]?.disconnect).toHaveBeenCalled();
  f.player.dispose(); expect(f.sources[1]?.stop).toHaveBeenCalledWith(12);
});

it('PLAT-036 loops at PCM frames/rate even when the decoder includes padding', () => {
  const f = musicFixture();
  f.player.supply('padded', { duration: 35 }, { frames: 1645714, rate: 48000 });
  f.player.select('padded'); f.player.unlock(true);
  expect(f.sources[0]?.loopStart).toBe(0);
  expect(f.sources[0]?.loopEnd).toBe(1645714 / 48000);
  expect(f.sources[0]?.loopEnd).toBeLessThan(35);
});
