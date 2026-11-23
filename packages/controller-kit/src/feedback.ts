/// <reference lib="dom" />
import { hapticDuration } from '@kaki/ui';

export type Feedback = 'press' | 'success' | 'error';
/** CTRL-006: hardware patterns use the shared timing tokens. */
export const feedbackPatterns = {
  press: hapticDuration.press,
  success: [hapticDuration.press, hapticDuration.pause, hapticDuration.press],
  error: hapticDuration.error,
} satisfies Record<Feedback, number | number[]>;
export interface FeedbackHost { vibrate?: (pattern: number | number[]) => unknown }
const switchSupport = new WeakMap<Document, boolean>();
let switchLabel: HTMLLabelElement | undefined;
/** Called synchronously from pointerdown, before the activation window closes.
 * Safari 18 exposes HTMLInputElement.switch; other browsers never create the shim.
 * A label activation, rather than assigning checked, requests the native switch tick.
 */
export function switchTick(page: Document | undefined = typeof document === 'undefined' ? undefined : document): void {
  if (!page?.body || switchSupport.get(page) === false) return;
  if (switchLabel?.ownerDocument !== page || !switchLabel.isConnected) {
    const input = page.createElement('input');
    const supported = switchSupport.get(page) ?? ('switch' in input);
    switchSupport.set(page, supported);
    if (!supported) return;
    input.type = 'checkbox'; input.setAttribute('switch', ''); input.tabIndex = -1;
    const label = page.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    Object.assign(label.style, { position: 'fixed', opacity: '0', pointerEvents: 'none' });
    label.append(input); page.body.append(label); switchLabel = label;
  }
  const active = page.activeElement;
  switchLabel.click();
  if (active && typeof (active as HTMLElement).focus === 'function') (active as HTMLElement).focus();
}
export function phoneFeedback(kind: Feedback = 'press', host: FeedbackHost = typeof navigator === 'undefined' ? {} : navigator): void {
  try { host.vibrate?.(feedbackPatterns[kind]); } catch { /* Optional browser/hardware capability. */ }
  if (kind !== 'success') try { switchTick(); } catch { /* Optional Safari capability. */ }
}
