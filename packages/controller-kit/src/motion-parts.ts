/// <reference lib="dom" />
import { createElement as h } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { browserMotion, motionInput } from './motion';
import type { MotionState } from './motion';
import { vibratePress } from './button-input';
import { bindSwipe } from './swipe';
import type { Layout, LayoutOutput } from './layout-types';
import { visibleParts } from './layout-types';
const fallbackNames = {
  'face-right': { symbol: '○', name: 'Circle' },
  'face-bottom': { symbol: '×', name: 'Cross' },
  'face-left': { symbol: '□', name: 'Square' },
  'face-top': { symbol: '△', name: 'Triangle' },
  'shoulder-left': { symbol: '', name: 'left shoulder' },
  'shoulder-right': { symbol: '', name: 'right shoulder' },
} as const;
/** One permission step for every visible motion input. */
export function MotionParts({ layout, leader, output, onReady, statusBox }: { statusBox?: { left:number; top:number; width:number; height:number } | undefined; onReady?: () => void; layout: Layout; leader: boolean; output: (value: LayoutOutput) => void }) {
  const indicator = useRef<HTMLSpanElement>(null);
  const inputs = useRef<ReturnType<typeof motionInput>[]>([]);
  const [states, setStates] = useState<MotionState[]>([]);
  const latest = useRef({ layout, output }); latest.current = { layout, output };
  const visible = visibleParts(layout, leader);
  const parts = visible.filter(part => part.kind === 'tilt' || part.kind === 'shake');
  useLayoutEffect(() => {
    const statuses: MotionState[] = [];
    setStates(statuses);
    const controls = parts.map((part, index) => {
      const kind = part.kind as 'tilt' | 'shake';
      const value = { x: 0, y: 0 };
      const message: { control:string; revision:number; phase:LayoutOutput['phase']; value:LayoutOutput['value'] } = { control: part.id, revision: layout.revision, phase: 'change', value };
      const send = (phase: LayoutOutput['phase'], x: number, y: number) => {
        if (kind === 'shake') { if (indicator.current) indicator.current.toggleAttribute('data-held', phase === 'press'); if (phase === 'press') vibratePress(); }
        value.x = x; value.y = y; message.revision = latest.current.layout.revision; message.phase = phase;
        message.value = kind === 'tilt' ? value : phase === 'press'; latest.current.output(message);
      };
      return motionInput(kind, browserMotion(kind), state => { statuses[index] = state; setStates([...statuses]); },
        (x, y) => { send(kind === 'tilt' ? 'change' : 'press', x, y); }, () => { send('release', 0, 0); });
    });
    inputs.current = controls;
    return () => { controls.forEach(control => { control.stop(); }); };
  }, [parts.map(part => part.id + part.kind).join()]);
  const prompt = states.includes('prompt');
  const dismissed = useRef(false);
  useLayoutEffect(() => {
    if (dismissed.current && !prompt) { dismissed.current = false; onReady?.(); }
  }, [prompt]);
  const note = parts.map((part, index) => {
    const name = part.kind === 'tilt' ? 'Tilt' : 'Shake';
    if (states[index] !== 'off') return name + (states[index] === 'active' ? ' on.' : ' starting…');
    if (part.kind !== 'shake') return 'Tilt off. Use the buttons.';
    const fallback = fallbackNames[part.button];
    const button = visible.find(control => control.kind === 'button' && control.button === part.button);
    const label = button?.kind === 'button' ? button.label.trim() : '';
    const target = [fallback.symbol, label || fallback.name].filter(Boolean).join(' ');
    return `Shake off. Use the ${target} button.`;
  }).join(' · ');
  return prompt ? h('div', { class: 'ka-motion-parts ka-layout-card' },
      h('button', { class: 'ka-layout-target ka-pressable', type: 'button', onPointerDown: () => { vibratePress(); }, onClick: () => { dismissed.current = true; inputs.current.forEach(input => { input.enable(); }); } }, 'Tap to enable motion'),
      h('button', { class: 'ka-layout-target ka-pressable', type: 'button', onPointerDown: () => { vibratePress(); }, onClick: () => { dismissed.current = true; inputs.current.forEach(input => { input.decline(); }); } }, 'Not now')) : h('span', { ref:indicator, class: 'ka-layout-note ka-motion-status', role: 'status', style:statusBox ? { left:`${String(statusBox.left)}px`,top:`${String(statusBox.top)}px`,width:`${String(statusBox.width)}px`,height:`${String(statusBox.height)}px`,right:'auto' } : undefined }, note);
}
export function SwipePart({ label, choose }: { label: string; choose: (direction: string) => void }) {
  const root = useRef<HTMLDivElement>(null), latest = useRef(choose); latest.current = choose;
  useLayoutEffect(() => { if (!root.current) return undefined; return bindSwipe(root.current, document, value => { vibratePress(); latest.current(value); }); }, []);
  return h('div', { ref: root, class: 'ka-layout-target', 'aria-label': label, 'data-held': 'false' }, label);
}
