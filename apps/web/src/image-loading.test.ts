import { expect, it, vi } from 'vitest';
import { loadImage, loadSessionAssets } from './session-loading';
import type { LoadedGame } from './session-adapter';

// Round music (A-12) loads beside the pictures; it has its own tests in host-music.test.ts.
vi.mock('./host-sound', () => ({ sharedHostSound: () => ({ preloadMusic: () => Promise.resolve() }) }));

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
    const game = { meta: {}, assets: () => [{ key: '/success.jpg', kind: 'image' }] } as unknown as LoadedGame;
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

it('RZ-024 retains only the current match images, including an empty next match', async () => {
  const decode = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('Image', class { src = ''; naturalWidth = 640; naturalHeight = 480; decode = decode; });
  vi.stubGlobal('document', { fonts: { ready: Promise.resolve() } });
  const game = (keys: string[]) => ({ meta: {}, assets: () => keys.map(key => ({ key, kind: 'image' })) }) as unknown as LoadedGame;
  try {
    await loadSessionAssets(game(['/old.jpg']), {});
    await loadSessionAssets(game(['/new.jpg']), {});
    await loadImage('/old.jpg');
    expect(decode).toHaveBeenCalledTimes(3);
    await loadSessionAssets(game([]), {});
    await loadImage('/new.jpg');
    expect(decode).toHaveBeenCalledTimes(4);
  } finally { vi.unstubAllGlobals(); }
});
