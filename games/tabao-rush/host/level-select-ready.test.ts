import { afterEach, expect, it, vi } from 'vitest';
import { selectionLevels } from '../src/level-select';
import { createSelectorScreen } from './level-select';

afterEach(() => vi.unstubAllGlobals());

it('TR-054 tolerates missing fonts after decoding previews and propagates a failed preview', async () => {
  const atlases = selectionLevels(false).map(level => ({
    id: `level-preview-${level.id}`, full: { file: `${level.id}.webp`, gpuBytes: 100 },
  }));
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: () => ({ atlases }) }));
  const decode = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('Image', class { decode = decode; });
  const load = vi.fn().mockRejectedValue(new Error('Font unavailable'));
  vi.stubGlobal('document', { fonts: { load, ready: Promise.resolve() } });
  const cancelled = vi.fn(() => true);
  const prepare = () => createSelectorScreen({} as HTMLElement, { view: {}, width: 1920, height: 1080 }, cancelled);
  await expect(prepare()).resolves.toBeUndefined();
  expect(load).toHaveBeenCalledTimes(2);
  expect(cancelled).toHaveBeenCalledOnce();
  decode.mockRejectedValueOnce(new Error('Bad preview'));
  await expect(prepare()).rejects.toThrow('Bad preview');
  expect(cancelled).toHaveBeenCalledOnce();
});
