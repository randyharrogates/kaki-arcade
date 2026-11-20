import { beforeEach, describe, expect, it, vi } from 'vitest';
import { shakeDetector, tiltAxis } from './motion';
import type { MotionSource, motionInput as MotionInput } from './motion';
import { swipeDirection } from './swipe';
let motionInput: typeof MotionInput;
beforeEach(async () => { vi.resetModules(); ({ motionInput } = await import('./motion')); });
function fixture(permission?: () => Promise<string>, available = true, kind: 'tilt' | 'shake' = 'tilt', hidden = false) {
  const events = new EventTarget(), page = Object.assign(new EventTarget(), { hidden });
  const timers = new Map<number, () => void>(); let id = 0, now = 0;
  const source: MotionSource = { events, page, permission, available, angle:() => 90, now:() => now,
    schedule: cb => { timers.set(++id, cb); return id; }, cancel: timer => { timers.delete(timer as number); } };
  const state = vi.fn(), sample = vi.fn(), release = vi.fn();
  const add = vi.spyOn(events, 'addEventListener'), remove = vi.spyOn(events, 'removeEventListener');
  const input = motionInput(kind, source, state, sample, release);
  return { input, state, sample, release, page, add, remove, timers,
    event(value: Record<string,unknown>) { events.dispatchEvent(Object.assign(new Event(kind === 'tilt' ? 'deviceorientation' : 'devicemotion'), value)); },
    timeout() { now += 1500; const callbacks = [...timers.values()]; timers.clear(); callbacks.forEach(cb => { cb(); }); } };
}
describe('CTRL-003 motion maths', () => {
  it('requires threshold, rearming and refractory time: one press per shake', () => {
    const shake = shakeDetector();
    expect(shake(11,0,0,0)).toBe(false); expect(shake(12,0,0,1)).toBe(true);
    expect(shake(20,0,0,600)).toBe(false); expect(shake(0,0,0,601)).toBe(false);
    expect(shake(13,0,0,602)).toBe(true); shake(0,0,0,610);
    expect(shake(13,0,0,700)).toBe(false); expect(shake(13,0,0,1102)).toBe(false);
    shake(0,0,0,1103); expect(shake(13,0,0,1104)).toBe(true);
  });
  it('maps relative tilt directly, wraps and clamps', () => {
    expect(tiltAxis(40,10)).toBe(1); expect(tiltAxis(-50,10)).toBe(-1);
    expect(tiltAxis(25,10)).toBe(0.5); expect(tiltAxis(-179,179)).toBeCloseTo(2/30);
  });
  it('requires distance and a dominant axis for swipe', () => {
    expect(swipeDirection(33,0)).toBe(null); expect(swipeDirection(40,40)).toBe(null);
    expect(swipeDirection(34,0)).toBe('right'); expect(swipeDirection(-40,3)).toBe('left');
    expect(swipeDirection(3,-40)).toBe('up'); expect(swipeDirection(3,40)).toBe('down');
  });
});
describe('CTRL-007 injected sensor lifecycle', () => {
  it('requests only inside enable and starts after grant', async () => {
    const permission = vi.fn(() => Promise.resolve('granted')), f = fixture(permission);
    expect(permission).not.toHaveBeenCalled(); expect(f.state).toHaveBeenCalledWith('prompt');
    f.input.enable(); expect(permission).toHaveBeenCalledOnce(); await Promise.resolve();
    f.event({ beta:10, gamma:20 }); f.event({ beta:25, gamma:50 });
    expect(f.sample).toHaveBeenLastCalledWith(0.5,-1);
    f.input.stop(); expect(f.remove).toHaveBeenCalledWith('deviceorientation', expect.any(Function)); expect(f.timers.size).toBe(0);
  });
  it.each(['denied','throws','rejects'])('falls back when permission %s', async result => {
    const f = fixture(() => { if (result === 'throws') throw Error(); return result === 'rejects' ? Promise.reject(Error()) : Promise.resolve(result); });
    f.input.enable(); await Promise.resolve(); expect(f.state).toHaveBeenLastCalledWith('off');
    expect(f.add).not.toHaveBeenCalledWith('deviceorientation', expect.any(Function)); f.input.stop();
  });
  it('falls back on unavailable or silent sensors, and on later silence', () => {
    const unavailable = fixture(undefined,false); expect(unavailable.state).toHaveBeenLastCalledWith('off'); unavailable.input.stop();
    const f = fixture(); f.timeout(); expect(f.state).toHaveBeenLastCalledWith('off');
    f.input.enable(); f.event({ beta:0,gamma:0 }); expect(f.state).toHaveBeenLastCalledWith('active');
    f.timeout(); expect(f.state).toHaveBeenLastCalledWith('off'); f.input.stop();
  });
  it('removes listeners and neutralises when hidden; pending grants cannot restart', async () => {
    let grant: (value:string) => void = () => { /* Set by the permission promise below. */ };
    const f = fixture(() => new Promise(resolve => { grant = resolve; })); f.input.enable();
    f.page.hidden = true; f.page.dispatchEvent(new Event('visibilitychange')); grant('granted'); await Promise.resolve();
    expect(f.state).toHaveBeenLastCalledWith('off'); expect(f.release).toHaveBeenCalled(); f.input.stop();
  });
  it('starts off when mounted on an already hidden page', () => {
    const f = fixture(undefined,true,'tilt',true);
    expect(f.state).toHaveBeenLastCalledWith('off');
    expect(f.add).not.toHaveBeenCalledWith('deviceorientation', expect.any(Function)); f.input.stop();
  });
  it('uses gravity-free acceleration and releases the pulse', () => {
    const f = fixture(undefined,true,'shake');
    f.event({ acceleration: { x:13,y:0,z:0 } }); expect(f.sample).toHaveBeenCalledWith(1,0);
    f.event({ acceleration: { x:14,y:0,z:0 } }); expect(f.sample).toHaveBeenCalledOnce();
    f.timeout(); expect(f.release).toHaveBeenCalled(); f.input.stop();
  });
});

it.each([false, true])('CTRL-007 restarts on visibility after grant=%s', async permissionNeeded => {
  const permission = vi.fn(() => Promise.resolve('granted'));
  const f = fixture(permissionNeeded ? permission : undefined);
  if (permissionNeeded) { f.input.enable(); await Promise.resolve(); }
  f.page.hidden = true; f.page.dispatchEvent(new Event('visibilitychange'));
  f.page.hidden = false; f.page.dispatchEvent(new Event('visibilitychange'));
  f.event({ beta:0, gamma:0 });
  expect(f.state).toHaveBeenLastCalledWith('active');
  expect(permission).toHaveBeenCalledTimes(permissionNeeded ? 1 : 0);
  f.input.stop();
});
it('CTRL-007 returns ungranted motion to the prompt on visibility', () => {
  const f = fixture(() => Promise.resolve('denied'));
  f.page.hidden = true; f.page.dispatchEvent(new Event('visibilitychange'));
  f.page.hidden = false; f.page.dispatchEvent(new Event('visibilitychange'));
  expect(f.state).toHaveBeenLastCalledWith('prompt'); f.input.stop();
});
