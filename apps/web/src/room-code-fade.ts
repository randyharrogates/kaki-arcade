import { duration, easing } from '@kaki/ui';
/** PLAT-034: own both animations and remove the outgoing snapshot even on a stalled timeline. */
export function fadeChip(old: HTMLElement | null, current: HTMLElement | null) {
  if (old) {
    old.dataset.outgoing = 'true'; old.setAttribute('aria-hidden', 'true');
    (current?.parentElement ?? document.querySelector('.room-code-chip-layer'))?.append(old);
  }
  const options = { duration: duration.base, easing: easing.inOut };
  const outgoing = old?.animate([{ opacity: 1 }, { opacity: 0 }], options);
  const incoming = current?.animate([{ opacity: 0 }, { opacity: 1 }], options);
  const remove = () => { old?.remove(); outgoing?.cancel(); incoming?.cancel(); clearTimeout(timer); };
  const timer = setTimeout(remove, duration.base + 1000 / 60);
  void (outgoing ?? incoming)?.finished.then(remove, remove);
  return remove;
}
