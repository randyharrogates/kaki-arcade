import { afterEach, expect, it, vi } from 'vitest';
import { hapticDuration } from '@kaki/ui';
import { feedbackPatterns, phoneFeedback, switchTick } from './feedback';
afterEach(() => { vi.unstubAllGlobals(); });
it('CTRL-006 selects perceptible press, double success and long error patterns', () => {
  const vibrate = vi.fn();
  for (const kind of ['press', 'success', 'error'] as const) phoneFeedback(kind, { vibrate });
  expect(vibrate.mock.calls).toEqual([[hapticDuration.press], [[hapticDuration.press, hapticDuration.pause, hapticDuration.press]], [hapticDuration.error]]);
  expect(feedbackPatterns.press).toBeGreaterThanOrEqual(25);
  expect(feedbackPatterns.press).toBeLessThanOrEqual(35);
  expect(() => { phoneFeedback('press', { vibrate: () => { throw Error('policy'); } }); }).not.toThrow();
});
it('CTRL-006 feature detects switch support and activates its label synchronously', () => {
  const click = vi.fn(), append = vi.fn(), setAttribute = vi.fn();
  const label = { style: {}, click, append, setAttribute, isConnected: true, ownerDocument: null as unknown };
  let supported = false;
  const page = { body: { append }, createElement: (tag: string) => tag === 'label' ? label : supported ? { switch: false, setAttribute } : { setAttribute } };
  label.ownerDocument = page;
  switchTick(page as unknown as Document); expect(click).not.toHaveBeenCalled(); expect(append).not.toHaveBeenCalled();
  // Capability is cached per document; a different document can support the switch.
  switchTick(page as unknown as Document); expect(click).not.toHaveBeenCalled();
  supported = true;
  const focus = vi.fn();
  const supportedPage = { ...page, activeElement: { focus } }; label.ownerDocument = supportedPage;
  switchTick(supportedPage as unknown as Document); switchTick(supportedPage as unknown as Document);
  expect(focus).toHaveBeenCalledTimes(2);
  expect(click).toHaveBeenCalledTimes(2); expect(setAttribute).toHaveBeenCalledWith('switch', '');
  expect(append).toHaveBeenCalledTimes(2); // one input append and one body append
});
