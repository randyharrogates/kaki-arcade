/// <reference lib="dom" />
import { duration, STAGGER_MS } from '@kaki/ui';

export type Feedback = 'press' | 'success' | 'error';
/** CTRL-006: hardware patterns use the shared timing tokens. */
export const feedbackPatterns = {
  press: STAGGER_MS,
  success: [STAGGER_MS, STAGGER_MS, STAGGER_MS],
  error: duration.fast,
} satisfies Record<Feedback, number | number[]>;
export interface FeedbackHost { vibrate?: (pattern: number | number[]) => unknown }
let switchLabel: HTMLLabelElement | undefined;
/** Called synchronously from pointerdown, before the activation window closes.
 * Safari 18 exposes HTMLInputElement.switch; other browsers never create the shim.
 * A label activation, rather than assigning checked, requests the native switch tick.
 */
export function switchTick(page: Document | undefined = typeof document === 'undefined' ? undefined : document): void {
  if (!page?.body) return;
  if (switchLabel?.ownerDocument !== page || !switchLabel.isConnected) {
    const input = page.createElement('input');
    if (!('switch' in input)) return;
    input.type = 'checkbox'; input.setAttribute('switch', ''); input.tabIndex = -1;
    const label = page.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    Object.assign(label.style, { position: 'fixed', opacity: '0', pointerEvents: 'none' });
    label.append(input); page.body.append(label); switchLabel = label;
  }
  switchLabel.click();
}
export function phoneFeedback(kind: Feedback = 'press', host: FeedbackHost = typeof navigator === 'undefined' ? {} : navigator): void {
  try { host.vibrate?.(feedbackPatterns[kind]); } catch { /* Optional browser/hardware capability. */ }
  if (kind !== 'success') try { switchTick(); } catch { /* Optional Safari capability. */ }
}
