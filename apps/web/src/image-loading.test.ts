import { expect, it, vi } from 'vitest';
import { loadImage, loadSessionAssets } from './session-loading';
import type { LoadedGame } from './session-adapter';

it('RZ-020 fetches and decodes once before readiness, and never fetches again after loading', async () => {
  let finish: () => void = () => undefined;
  const decode = vi.fn(() => new Promise<void>(resolve => { finish = resolve; }));
  const fetches = vi.fn();
  vi.stubGlobal('Image', class {
    set src(key: string) { fetches(key); }
    naturalWidth = 640; naturalHeight = 480; decode = decode;
  });
  vi.stubGlobal('document', { fonts: { ready: Promise.resolve() } });
  try {
    const game = { assets: () => [{ key: '/success.jpg', kind: 'image' }] } as unknown as LoadedGame;
    let complete = false;
    const loading = loadSessionAssets(game, {}).then(() => { complete = true; });
    await Promise.resolve(); expect(complete).toBe(false);
    finish(); await loading;
    expect(complete).toBe(true);
    await loadSessionAssets(game, {});
    await loadImage('/success.jpg');
    expect(fetches).toHaveBeenCalledOnce(); expect(decode).toHaveBeenCalledOnce();
  } finally { vi.unstubAllGlobals(); }
});
it('RZ-020 rejects a failed image and retries it on the next loading attempt', async () => {
  const decode = vi.fn().mockRejectedValueOnce(new Error('Bad image')).mockResolvedValue(undefined);
  const fetches = vi.fn();
  vi.stubGlobal('Image', class {
    set src(key: string) { fetches(key); }
    naturalWidth = 640; naturalHeight = 480; decode = decode;
  });
  try {
    await expect(loadImage('/retry.jpg')).rejects.toThrow('Bad image');
    await expect(loadImage('/retry.jpg')).resolves.toHaveProperty('naturalWidth', 640);
    expect(fetches).toHaveBeenCalledTimes(2);
  } finally { vi.unstubAllGlobals(); }
});
