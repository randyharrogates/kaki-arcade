import { expect, it, vi } from 'vitest';
import { browserMotion, motionInput } from './motion';
it('CTRL-007 remembers a page grant across later mounts', async () => {
  const requestPermission = vi.fn(() => Promise.resolve('granted'));
  vi.stubGlobal('window', Object.assign(new EventTarget(), { DeviceOrientationEvent:{ requestPermission }, DeviceMotionEvent:{ requestPermission }, screen:{} }));
  vi.stubGlobal('document', Object.assign(new EventTarget(), { hidden:false }));
  try {
    const source = browserMotion('tilt');
    expect(source.permission).toBeTypeOf('function');
    const input = motionInput('tilt', source, vi.fn(), vi.fn(), vi.fn());
    input.enable(); await Promise.resolve(); input.stop();
    expect(browserMotion('tilt').permission).toBeUndefined();
    expect(browserMotion('shake').permission).toBeTypeOf('function');
    expect(requestPermission).toHaveBeenCalledOnce();
  } finally { vi.unstubAllGlobals(); }
});
