import { phoneFeedback } from '@kaki/controller-kit';
import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { duration, easing, exitDuration, POPOVER_START_SCALE, reducedMotion } from '@kaki/ui';

/** PLAT-011: keep the panel mounted until its exit to the trigger finishes. */
export function PhoneMenuPanel({ label, available = true, initialOpen = false, children }: { label: string; available?: boolean; initialOpen?: boolean; children: ComponentChildren }) {
  const [open, setOpen] = useState(available && initialOpen);
  const [visible, setVisible] = useState(available && initialOpen);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const content = useRef({ label, children });
  if (available) content.current = { label, children };
  useLayoutEffect(() => {
    if (available && initialOpen) setVisible(true);
    setOpen(available && initialOpen);
  }, [initialOpen, available]);
  useLayoutEffect(() => {
    const node = panel.current;
    if (!node) return;
    if (reducedMotion()) { if (!open) setVisible(false); return; }
    const origin = trigger.current?.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    if (origin) node.style.transformOrigin = `${String(origin.left + origin.width / 2 - box.left)}px ${String(origin.bottom - box.top)}px`;
    const frames = [{ opacity: 0, transform: `scale(${String(POPOVER_START_SCALE)})` }, { opacity: 1, transform: 'scale(1)' }];
    // reduced-motion: enclosing useLayoutEffect returns on reducedMotion().
    const animation = node.animate(open ? frames : [...frames].reverse(), { duration: open ? duration.base : exitDuration('base'), easing: open ? easing.out : easing.inOut, fill: 'both' });
    void animation.finished.then(() => { if (!open) setVisible(false); }, () => undefined);
    return () => { animation.cancel(); };
  }, [open, visible]);
  if (!available && !visible) return null;
  return <div><button disabled={!available} ref={trigger} class="ka-panel ka-pressable" aria-expanded={open} onPointerDown={() => { phoneFeedback(); }} onClick={() => { setVisible(true); setOpen(!open); }}>{content.current.label}</button>{visible && <div ref={panel} class="phone-menu-details ka-panel" inert={!open} style={{ transformOrigin: 'right top' }}>{content.current.children}</div>}</div>;
}

/** PLAT-006 / D-210: status and personal results occupy separate compact elements. */
export function PhoneMenuStats({ stats }: { stats: readonly { label: string; value: string | number }[] }) {
  return <span class="phone-menu-stats">{stats.map((stat, index) => <span key={stat.label}>{index > 0 && ' · '}<span>{stat.label}</span>{' '}<span>{stat.value}</span></span>)}</span>;
}

export function PhoneMenuHeading({ status, stats }: { status: string; stats: readonly { label: string; value: string | number }[] }) {
  return <><span class="phone-menu-status" aria-label={status} title={status}>{status}</span>{stats.length > 0 && <PhoneMenuStats stats={stats}/>}</>;
}
