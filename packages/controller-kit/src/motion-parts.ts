/// <reference lib="dom" />
import { createElement as h } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { browserMotion, motionInput } from './motion';
import type { MotionState } from './motion';
import { vibratePress } from './button-input';
import { bindSwipe } from './swipe';
import type { Layout, LayoutOutput, LayoutPart } from './layout-types';
import { visibleParts } from './layout-types';
/** Reuse the kit's text and target components' styles; motion has no invented controls. */
export function MotionParts({ layout, leader, output }: { layout: Layout; leader: boolean; output: (value: LayoutOutput) => void }) {
  const parts = visibleParts(layout, leader).filter(part => part.kind === 'tilt' || part.kind === 'shake');
  return h('div', { class: 'ka-motion-parts' }, ...parts.map(part => h(MotionPart, { key: part.id, part, revision: layout.revision, output })));
}
function MotionPart({ part, revision, output }: { part: LayoutPart; revision: number; output: (value: LayoutOutput) => void }) {
  const [state, setState] = useState<MotionState>('waiting');
  const indicator = useRef<HTMLDivElement>(null);
  const input = useRef<ReturnType<typeof motionInput> | null>(null);
  const latest = useRef({ revision, output }); latest.current = { revision, output };
  useLayoutEffect(() => {
    const kind = part.kind === 'tilt' ? 'tilt' : 'shake';
    // Reuse the output and vector for every sensor sample. The phone consumes synchronously.
    const value = { x: 0, y: 0 };
    const message: { control: string; revision: number; phase: LayoutOutput['phase']; value: LayoutOutput['value'] } = { control: part.id, revision, phase: 'change', value };
    const send = (phase: LayoutOutput['phase'], x: number, y: number) => {
      if (kind === 'shake') { if (indicator.current) indicator.current.dataset.held = String(phase === 'press'); if (phase === 'press') vibratePress(); }
      value.x = x; value.y = y; message.revision = latest.current.revision; message.phase = phase;
      message.value = kind === 'tilt' ? value : phase === 'press'; latest.current.output(message);
    };
    const source = browserMotion(kind);
    input.current = motionInput(kind, source, setState, (x, y) => { send(kind === 'tilt' ? 'change' : 'press', x, y); }, () => { send('release', 0, 0); });
    return () => { input.current?.stop(); input.current = null; };
  }, [part.id, part.kind]);
  return h('div', { ref:indicator, 'data-held':'false' },
    (state === 'prompt' || state === 'off') && h('button', { class: 'ka-layout-target', type: 'button', onClick: () => { input.current?.enable(); } }, state === 'prompt' ? 'Tap to enable motion' : 'Enable motion'),
    h('div', { class: 'ka-layout-text ka-layout-note', role: 'status' }, state === 'off' ? part.kind === 'tilt' ? 'Tilt is off. Use the other controls.' : 'Shake is off. Use the button.' : state === 'waiting' ? 'Waiting for motion…' : part.kind === 'tilt' ? 'Tilt is on.' : 'Shake is on.'),
    part.kind === 'tilt' && state === 'active' && h('button', { class: 'ka-layout-target', type: 'button', onClick: () => { input.current?.recentre(); } }, 'Centre tilt'));
}
export function SwipePart({ label, choose }: { label: string; choose: (direction: string) => void }) {
  const root = useRef<HTMLDivElement>(null), latest = useRef(choose); latest.current = choose;
  useLayoutEffect(() => { if (!root.current) return undefined; return bindSwipe(root.current, document, value => { vibratePress(); latest.current(value); }); }, []);
  return h('div', { ref: root, class: 'ka-layout-target', 'aria-label': label, 'data-held': 'false' }, label);
}
