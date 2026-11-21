/** Host-only Web Audio service (RZ-033); games supply their own schedulers. */
// Structural Web Audio ports keep the pure platform package independent of DOM libs.
export interface SoundNode { connect(node: SoundNode): unknown; disconnect(): void }
export interface SoundParam {
  value: number;
  cancelScheduledValues?(time: number): unknown;
  setValueCurveAtTime?(values: Float32Array, time: number, duration: number): unknown;
  setValueAtTime(value: number, time: number): unknown;
  exponentialRampToValueAtTime(value: number, time: number): unknown;
  setTargetAtTime(value: number, time: number, constant: number): unknown;
}
export interface MusicBuffer { readonly duration: number }
export interface MusicSource extends SoundNode {
  buffer: MusicBuffer | null; loop: boolean; loopStart?: number; loopEnd?: number;
  start(time: number): void; stop(time: number): void;
  addEventListener(type: 'ended', listener: () => void): void;
}
export interface MusicContext extends SoundContext { createBufferSource(): MusicSource }
export interface SoundGain extends SoundNode { gain: SoundParam }
export interface SoundOscillator extends SoundNode {
  type: string; frequency: { value: number; setValueAtTime?(value: number, time: number): unknown; exponentialRampToValueAtTime?(value: number, time: number): unknown };
  start(time: number): void; stop(time: number): void;
  addEventListener(type: 'ended', listener: () => void): void;
}
export interface SoundLimiter extends SoundNode { threshold: SoundParam; knee: SoundParam; ratio: SoundParam; attack: SoundParam; release: SoundParam }
export interface SoundContext {
  readonly currentTime: number; readonly state: string; readonly destination: SoundNode;
  createDynamicsCompressor(): SoundLimiter;
  createGain(): SoundGain; createOscillator(): SoundOscillator;
}
export interface SoundStorage { getItem(key: string): string | null; setItem(key: string, value: string): void }
export type SoundChannel = 'effects' | 'music';
export type SoundCue = (context: SoundContext, time: number, output: SoundNode) => void;
export interface Sound {
  play(cue: SoundCue, channel?: SoundChannel): void;
  setLevel(channel: SoundChannel, level: number): void;
  getLevel(channel: SoundChannel): number;
  musicOutput?: SoundNode;
}
export const SOUND_STORAGE_KEY = 'kaki.sound.levels';
export function soundLevels(storage?: SoundStorage) {
  const levels = { effects: 70, music: 55 };
  try {
    const saved: unknown = JSON.parse(storage?.getItem(SOUND_STORAGE_KEY) ?? 'null');
    if (saved && typeof saved === 'object') for (const channel of ['effects', 'music'] as const) {
      const value: unknown = Reflect.get(saved, channel);
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100) levels[channel] = value;
    }
  } catch { /* Storage can be blocked on a shared TV. */ }
  return levels;
}
export function createSoundEngine(context: SoundContext, storage?: SoundStorage): Sound {
  const levels = soundLevels(storage);
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -6; limiter.knee.value = 0; limiter.ratio.value = 20;
  limiter.attack.value = 0.001; limiter.release.value = 0.1;
  const master = context.createGain();
  const outputs = { effects: context.createGain(), music: context.createGain() };
  master.connect(context.destination);
  for (const channel of ['effects', 'music'] as const) {
    outputs[channel].gain.value = levels[channel] / 100;
    outputs[channel].connect(channel === 'effects' ? limiter : master);
  }
  const compensation = context.createGain();
  // With knee 0, full-range gain at 0 dB is 10^(threshold * (1 - 1/ratio) / 20).
  // Web Audio makeup gain is (1 / full-range gain)^0.6; cancel it after limiting.
  const fullRangeGain = 10 ** (limiter.threshold.value * (1 - 1 / limiter.ratio.value) / 20);
  compensation.gain.value = fullRangeGain ** 0.6;
  limiter.connect(compensation);
  compensation.connect(master);
  return {
    musicOutput: outputs.music,
    play(cue, channel = 'effects') {
      cue(context, context.currentTime + 0.02, outputs[channel]);
    },
    getLevel: channel => levels[channel],
    setLevel(channel, value) {
      if (!Number.isFinite(value)) return;
      levels[channel] = Math.max(0, Math.min(100, value));
      outputs[channel].gain.setTargetAtTime(levels[channel] / 100, context.currentTime, 0.02);
      try { storage?.setItem(SOUND_STORAGE_KEY, JSON.stringify(levels)); } catch { /* Keep the session's level. */ }
    },
  };
}

/** The outgoing shell surface must not schedule game cues during its overlap exit. */
export function activeScreenSound(active: boolean, sound: Sound): Sound | undefined {
  return active ? sound : undefined;
}

/** Neutral C5 Mallet confirmation (RZ-033, D-168), through the saved Effects bus. */
export const confirmationTone: SoundCue = (context, time, output) => {
  for (const [ratio, level, decay] of [[1, 1, 0.42], [3.93, 0.28, 0.09], [9.2, 0.06, 0.03]] as const) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 440 * 2 ** ((72 - 69) / 12) * ratio;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.38 * level, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    oscillator.connect(gain); gain.connect(output);
    oscillator.addEventListener('ended', () => { oscillator.disconnect(); gain.disconnect(); });
    oscillator.start(time); oscillator.stop(time + decay + 0.02);
  }
};

/** PLAT-036: decoded, gapless loops through the existing Music bus. */
export function createMusicPlayer(context: MusicContext, sound: Sound) {
  const buffers = new Map<string, { buffer: MusicBuffer; end: number }>();
  let desired: string | undefined;
  let enabled = false;
  let paused = false;
  let current: { id: string; source: MusicSource; gain: SoundGain; started: number } | undefined;
  const voices = new Set<{ source: MusicSource; gain: SoundGain }>();
  const duck = context.createGain();
  if (sound.musicOutput) duck.connect(sound.musicOutput);
  function envelope(gain: SoundGain, values: Float32Array, time: number, duration: number) {
    gain.gain.cancelScheduledValues?.(time);
    if (gain.gain.setValueCurveAtTime) gain.gain.setValueCurveAtTime(values, time, duration);
    else values.forEach((value, i) => gain.gain.setValueAtTime(value, time + i / (values.length - 1) * duration));
  }
  function sync() {
    if (!enabled || sound.getLevel('music') === 0) {
      for (const voice of voices) { voice.source.stop(context.currentTime); voice.source.disconnect(); voice.gain.disconnect(); }
      voices.clear(); current = undefined;
      return;
    }
    const id = desired;
    if (id === current?.id) return;
    const buffer = id ? buffers.get(id) : undefined;
    const now = context.currentTime;
    // A missing loop is silent; no loading is performed here.
    const old = current; current = undefined;
    if (old) {
      const level = Math.sin(Math.min(1, now - old.started) * Math.PI / 2);
      envelope(old.gain, Float32Array.from({ length: 65 }, (_, i) => level * Math.cos(i / 64 * Math.PI / 2)), now, 1);
      old.source.stop(now + 1);
    }
    if (!id || !buffer || !sound.musicOutput) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer.buffer; source.loop = true;
    source.loopStart = 0; source.loopEnd = buffer.end;
    source.connect(gain); gain.connect(duck);
    const voice = { id, source, gain, started: now }; voices.add(voice); current = voice;
    source.addEventListener('ended', () => { source.disconnect(); gain.disconnect(); voices.delete(voice); });
    envelope(gain, Float32Array.from({ length: 65 }, (_, i) => Math.sin(i / 64 * Math.PI / 2)), now, 1);
    source.start(now);
  }
  return {
    supply(id: string, buffer: MusicBuffer, loop: { frames: number; rate: number }) { buffers.set(id, { buffer, end: loop.frames / loop.rate }); sync(); },
    select(id?: string) { desired = id; sync(); },
    unlock(value: boolean) { enabled = value; sync(); },
    levelChanged() { sync(); },
    pause(value: boolean) { paused = value; duck.gain.setTargetAtTime(value ? 1 / 3 : 1, context.currentTime, 0.02); },
    state: () => ({ track: current?.id ?? null, requested: desired ?? null, paused, unlocked: enabled }),
    dispose() { for (const voice of voices) { voice.source.stop(context.currentTime); voice.source.disconnect(); voice.gain.disconnect(); } voices.clear(); current = undefined; duck.disconnect(); },
  };
}

/** D-314: the next index belongs to the room snapshot, independently per game. */
export function rotateMusic(indices: Readonly<Record<string, number>>, game: { id: string; music?: readonly string[] }) {
  const tracks = game.music ?? [];
  const index = indices[game.id] ?? 0;
  return { track: tracks[index % tracks.length], indices: { ...indices, [game.id]: tracks.length ? (index + 1) % tracks.length : 0 } };
}
