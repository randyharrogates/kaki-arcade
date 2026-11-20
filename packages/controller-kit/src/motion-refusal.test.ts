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
