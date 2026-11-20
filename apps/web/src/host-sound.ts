import type { AssetManifest } from '../../../tools/assets/manifest';
import { hostSettings } from './host-settings';
import { createMusicPlayer, createSoundEngine } from '@kaki/platform';
import type { Sound } from '@kaki/platform';
import type { ObservableSound } from './sound-state';

export const MUSIC_PRELOAD_TIMEOUT_MS = 5000;

/** One engine per TV page, initialised synchronously in the first gesture. */
export function hostSound(target: Window = window) {
  let disposed = false;
  let activated = false;
  let context: AudioContext | undefined;
  let engine: Sound | undefined;
  let player: ReturnType<typeof createMusicPlayer> | undefined;
  let requested: string | undefined;
  let paused = false;
  let manifestTask: Promise<AssetManifest> | undefined;
  const manifestURL = new URL('../../../assets/dist/manifest.json', import.meta.url);
  const warned = new Set<string>();
  const fault = (key: string, error: unknown) => {
    if (warned.has(key)) return;
    warned.add(key);
    // eslint-disable-next-line no-console
    console.warn(`Music ${key} unavailable; continuing silently`, error);
  };
  const manifest = () => manifestTask ??= fetch(manifestURL).then(async response => {
    if (!response.ok) throw new Error('Music manifest unavailable');
    return await response.json() as AssetManifest;
  }).catch((error: unknown) => { manifestTask = undefined; throw error; });
  const pending = new Map<string, Promise<void>>();
  const ensure = () => {
    if (!context) {
      context = new AudioContext();
      context.addEventListener('statechange', update);
      // Levels are saved through the console settings record (C-13b), not by the engine.
      engine = createSoundEngine(context, { getItem: () => JSON.stringify(levels), setItem: () => undefined });
      if (requested) { player = createMusicPlayer(context, engine); player.select(requested); player.pause(paused); }
    }
    return context;
  };
  let storage: Storage | undefined;
  try { storage = target.localStorage; } catch { /* Defaults remain available. */ }
  const settings = hostSettings({ getItem: key => storage?.getItem(key) ?? null, setItem: (key, value) => { storage?.setItem(key, value); } });
  const saved = settings.read();
  const levels = { music: saved.music, effects: saved.effects };
  const listeners = new Set<() => void>();
  const options = { capture: true };
  const remove = () => {
    target.removeEventListener('click', start, options);
    target.removeEventListener('keydown', start, options);
  };
  const update = () => {
    if (disposed) return;
    player?.unlock(activated && context?.state === 'running');
    if (activated && context?.state === 'running') remove();
    else {
      target.addEventListener('click', start, options);
      target.addEventListener('keydown', start, options);
    }
    for (const listener of listeners) listener();
  };
  const start = () => {
    activated = true;
    try {
      const context = ensure();
      if (context.state !== 'running' && context.state !== 'closed') void context.resume().then(update).catch(() => undefined);
      update();
    } catch (error) { fault('playback', error); }
  };
  target.addEventListener('click', start, options);
  target.addEventListener('keydown', start, options);
  const sound: ObservableSound = {
      running: () => activated && context?.state === 'running',
      subscribe: listener => { listeners.add(listener); return () => { listeners.delete(listener); }; },
      play: (cue, channel) => { if (activated && context?.state === 'running') engine?.play(cue, channel); },
      getLevel: channel => levels[channel],
      setLevel: (channel, level) => {
        if (!Number.isFinite(level)) return;
        levels[channel] = Math.max(0, Math.min(100, level));
        settings.save({ ...settings.read(), ...levels });
        for (const listener of listeners) listener();
        engine?.setLevel(channel, levels[channel]);
        if (channel === 'music') player?.levelChanged();
      },
    };
  if (import.meta.env.DEV) Reflect.set(target, '__kakiMusic', () => player?.state() ?? { track: null, requested: requested ?? null, paused, unlocked: false });
  return {
    sound,
    selectMusic(id?: string) { requested = id; try { if (context && engine && id && !player) player = createMusicPlayer(context, engine); player?.select(id); player?.unlock(activated && context?.state === 'running'); } catch (error) { fault('playback', error); } },
    pauseMusic(value: boolean) { paused = value; try { player?.pause(value); } catch (error) { fault('playback', error); } },
    async preloadMusic(ids: readonly string[]) {
      if (disposed) return;
      await Promise.all(ids.map(id => {
        let task = pending.get(id);
        if (!task) {
          let expired = false;
          // Cancels a stalled track download at the time limit, so nothing keeps loading into play.
          const abort = new AbortController();
          const isExpired = () => expired;
          let timer: ReturnType<typeof setTimeout>;
          const loading = Promise.resolve().then(async () => {
            try {
              const audio = ensure();
              if (!player && engine) player = createMusicPlayer(audio, engine);
              player?.pause(paused);
              player?.select(requested); player?.unlock(activated && audio.state === 'running');
              const entries = (await manifest()).music?.[id];
              const preferred = document.createElement('audio').canPlayType('audio/webm; codecs="opus"') ? 'webm' : 'm4a';
              let failure: unknown = new Error('Music track missing');
              for (const type of [preferred, preferred === 'webm' ? 'm4a' : 'webm'] as const) {
                try {
                  if (isExpired()) return;
                  const entry = entries?.[type];
                  if (!entry || !(entry.frames > 0) || !(entry.rate > 0)) throw new Error('Music track timing missing');
                  const responseAudio = await fetch(new URL(entry.file, manifestURL), { signal: abort.signal });
                  if (isExpired()) return;
                  if (!responseAudio.ok) throw new Error('Music track unavailable');
                  const data = await responseAudio.arrayBuffer();
                  if (isExpired()) return;
                  const buffer = await audio.decodeAudioData(data);
                  if (!disposed && !isExpired()) player?.supply(id, buffer, entry);
                  return;
                } catch (error) { failure = error; }
              }
              throw failure;
            } catch (error) {
              if (!isExpired()) { pending.delete(id); fault(id, error); }
            }
          });
          task = Promise.race([loading, new Promise<void>(resolve => {
            timer = setTimeout(() => {
              expired = true;
              abort.abort();
              pending.delete(id);
              manifestTask = undefined;
              fault(id, new Error(`Music preload timed out after ${String(MUSIC_PRELOAD_TIMEOUT_MS)} ms`));
              resolve();
            }, MUSIC_PRELOAD_TIMEOUT_MS);
          })]).finally(() => { clearTimeout(timer); });
          pending.set(id, task);
        }
        return task;
      }));
    },
    start,
    dispose() {
      disposed = true;
      remove();
      listeners.clear();
      player?.dispose();
      context?.removeEventListener('statechange', update);
      void context?.close().catch(() => undefined);
    },
  };
}

let shared: ReturnType<typeof hostSound> | undefined;
/** Survives same-document landing → host navigation. */
export function sharedHostSound() { return shared ??= hostSound(); }
