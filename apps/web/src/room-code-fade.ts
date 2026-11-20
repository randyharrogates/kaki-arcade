import { duration, easing } from '@kaki/ui';
/** PLAT-034: own both animations and remove the outgoing snapshot even on a stalled timeline. */
export function fadeChip(old: HTMLElement, current: HTMLElement) {
  old.dataset.outgoing = 'true'; old.setAttribute('aria-hidden', 'true');
  current.parentElement?.append(old);
  const options = { duration: duration.base, easing: easing.inOut };
  const outgoing = old.animate([{ opacity: 1 }, { opacity: 0 }], options);
  const incoming = current.animate([{ opacity: 0 }, { opacity: 1 }], options);
  const remove = () => { old.remove(); outgoing.cancel(); incoming.cancel(); clearTimeout(timer); };
  const timer = setTimeout(remove, duration.base + 1000 / 60);
  void outgoing.finished.then(remove, remove);
  return remove;
}
