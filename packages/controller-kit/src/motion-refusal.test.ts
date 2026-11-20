import { expect, it, vi } from 'vitest';
it.each(['denied', 'not-now'])('CTRL-007 remembers %s on wake and later mounts', async choice => {
  vi.resetModules();
  const { motionInput } = await import('./motion');
  const permission = vi.fn(() => Promise.resolve('denied'));
  const page = Object.assign(new EventTarget(), { hidden:false });
  const source = { events:new EventTarget(), page, available:true, permission, angle:() => 0, now:() => 0, schedule:vi.fn(), cancel:vi.fn() };
  const state = vi.fn();
  const input = motionInput('tilt', source, state, vi.fn(), vi.fn());
  if (choice === 'denied') { input.enable(); await Promise.resolve(); } else input.decline();
  page.hidden = true; page.dispatchEvent(new Event('visibilitychange'));
  page.hidden = false; page.dispatchEvent(new Event('visibilitychange'));
  expect(state).toHaveBeenLastCalledWith('off'); input.stop();
  const later = motionInput('tilt', source, state, vi.fn(), vi.fn());
  expect(state).toHaveBeenLastCalledWith('off'); later.stop();
  expect(permission).toHaveBeenCalledTimes(choice === 'denied' ? 1 : 0);
});
it.each(['tilt-first', 'shake-first'])('CTRL-007 split permission %s keeps tilt running after wake', async order => {
  vi.resetModules();
  const { motionInput } = await import('./motion');
  const page = Object.assign(new EventTarget(), { hidden:false });
  const events = new EventTarget();
  const states = { tilt:'prompt', shake:'prompt' };
  let grant!: (value:string) => void, refuse!: (value:string) => void;
  const source = { events, page, available:true, angle:() => 0, now:() => 0, schedule:vi.fn(), cancel:vi.fn() };
  const sample = vi.fn();
  const tilt = motionInput('tilt', { ...source, permission:() => new Promise(resolve => { grant = resolve; }) }, value => { states.tilt = value; }, sample, vi.fn());
  const shake = motionInput('shake', { ...source, permission:() => new Promise(resolve => { refuse = resolve; }) }, value => { states.shake = value; }, vi.fn(), vi.fn());
  tilt.enable(); shake.enable();
  const orientation = () => { const event = new Event('deviceorientation'); Object.assign(event, { beta:0, gamma:0 }); events.dispatchEvent(event); };
  if (order === 'tilt-first') { grant('granted'); await Promise.resolve(); orientation(); refuse('denied'); }
  else { refuse('denied'); await Promise.resolve(); grant('granted'); }
  await Promise.resolve(); orientation();
  expect(states).toEqual({ tilt:'active', shake:'off' });
  page.hidden = true; page.dispatchEvent(new Event('visibilitychange'));
  page.hidden = false; page.dispatchEvent(new Event('visibilitychange')); orientation();
  expect(states).toEqual({ tilt:'active', shake:'off' });
  expect(sample).toHaveBeenCalled();
  tilt.stop(); shake.stop();
});
