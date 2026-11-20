import { vi } from 'vitest';
import { createMusicPlayer, createSoundEngine } from './sound';
export function musicFixture() {
  const param = () => ({ value: 1, setValueAtTime: vi.fn(), setTargetAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
  const gain = () => ({ gain: param(), connect: vi.fn(), disconnect: vi.fn() });
  const sources: ReturnType<typeof source>[] = [];
  const gains: ReturnType<typeof gain>[] = [];
  const source = () => ({ buffer: null, loop: false, loopStart: 0, loopEnd: 0, start: vi.fn(), stop: vi.fn(), connect: vi.fn(), disconnect: vi.fn(), addEventListener: vi.fn() });
  const context = {
    currentTime: 10, state: 'running', destination: gain(), createOscillator: vi.fn(),
    createGain() { const node = gain(); gains.push(node); return node; },
    createBufferSource() { const node = source(); sources.push(node); return node; },
    createDynamicsCompressor: () => ({ ...gain(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }),
  };
  const sound = createSoundEngine(context);
  const player = createMusicPlayer(context, sound);
  for (const id of ['A', 'B', 'C']) player.supply(id, { duration: 32 }, { frames: 1536000, rate: 48000 });
  return { context, sound, player, sources, gains };
}
