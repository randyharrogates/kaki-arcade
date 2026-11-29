import type { MusicContext, SoundContext, SoundNode } from '@kaki/platform';

type Action = 'chop' | 'cooking' | 'simmer' | 'brew';
type BufferContext = MusicContext & Pick<BaseAudioContext, 'createBuffer'>;
const cache = new WeakMap<BufferContext, Map<Action, AudioBuffer>>();
const length: Record<Action, number> = { chop: 0.16, cooking: 0.46, simmer: 0.55, brew: 0.38 };

function buffers(context: SoundContext): context is BufferContext {
  return 'createBuffer' in context && 'createBufferSource' in context;
}

/** Generate short mono samples once per audio context, preserving the room effects bus. */
function sample(context: BufferContext, action: Action): AudioBuffer {
  const rate = 16000;
  const buffer = context.createBuffer(1, Math.ceil(rate * length[action]), rate);
  const samples = buffer.getChannelData(0);
  let seed = 123456789;
  let previousNoise = 0;
  let phase = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    const hiss = (noise - previousNoise) * 0.5;
    previousNoise = noise;
    let value: number;
    if (action === 'chop') {
      // Short blade impact followed by the lower resonance of the cutting board.
      value = 0.52 * hiss * Math.exp(-t * 230)
        + 0.38 * Math.sin(2 * Math.PI * 182 * t) * Math.exp(-t * 42)
        + 0.17 * Math.sin(2 * Math.PI * 389 * t) * Math.exp(-t * 68);
    } else if (action === 'cooking') {
      // Dry pan crackle over a quieter steady sizzle.
      const crackle = Math.abs(noise) > 0.97 ? 0.28 : 0.08;
      value = hiss * crackle * (0.76 + 0.24 * Math.sin(2 * Math.PI * 17 * t));
    } else {
      const bubbling = action === 'simmer';
      const cycles = t * (bubbling ? 11 : 23) + 0.18 * Math.sin(t * 29);
      const pulse = cycles - Math.floor(cycles);
      phase += 2 * Math.PI * (bubbling ? 310 : 840) * (1 + 0.75 * pulse) / rate;
      value = Math.sin(phase) * Math.exp(-pulse * 7) * (bubbling ? 0.17 : 0.12) + hiss * (bubbling ? 0.025 : 0.10);
    }
    samples[i] = value * Math.min(1, i / 12, (samples.length - 1 - i) / 240);
  }
  return buffer;
}

export function playKitchenFoley(action: Action, context: SoundContext, time: number, output: SoundNode): boolean {
  if (!buffers(context)) return false;
  let sounds = cache.get(context);
  if (!sounds) { sounds = new Map(); cache.set(context, sounds); }
  let sound = sounds.get(action);
  if (!sound) { sound = sample(context, action); sounds.set(action, sound); }
  const source = context.createBufferSource();
  source.buffer = sound;
  source.connect(output);
  source.addEventListener('ended', () => { source.disconnect(); });
  source.start(time);
  return true;
}
