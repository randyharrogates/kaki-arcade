/** PLAT-034/035: imported only behind import.meta.env.DEV; never a production entry. */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { codePlacement, freeCorner } from './design-options-layout';
import { duration, easing, reducedMotion } from '@kaki/ui';
import { measureContent, measureCode } from './design-options-measure';
import type { CodeVariant } from './design-options-layout';
import type { sessionDisplayStore } from './session-display';
import './design-options.css';
interface Options { waiting?: 'a' | 'b' | 'c'; code?: CodeVariant }
declare global { interface Window { __kakiDesign?: { set(options: Options): void; measure(): ReturnType<typeof measureCode> } } }
export function DesignOptions({ displays, codeGroups, joinLink, playing }: { displays: ReturnType<typeof sessionDisplayStore>; codeGroups: string[]; joinLink: string; playing: boolean }) {
  const [options, setOptions] = useState<Options>({});
  const [display, setDisplay] = useState(displays.get());
  const [size, setSize] = useState(0);
  const chip = useRef<HTMLElement>(null);
  const measuredScreen = useRef('');
  const previous = useRef<HTMLElement | null>(null);
  const [placement, setPlacement] = useState<ReturnType<typeof freeCorner>>(null);
  const view = display?.view as { phase?: string; round?: number; question?: { id?: string } } | undefined;
  const screenKey = `${display?.gameId ?? ''}:${view?.phase ?? ''}:${String(view?.round ?? '')}:${view?.question?.id ?? ''}`;
  useEffect(() => {
    const resize = () => { setSize(value => value + 1); };
    window.addEventListener('resize', resize); return () => { window.removeEventListener('resize', resize); };
  }, []);
  useLayoutEffect(() => {
    if (!options.code || !playing) return;
    // Allow the outgoing game screen to finish its fade before measuring the new screen.
    const key = `${screenKey}:${String(size)}`;
    const delay = measuredScreen.current === key ? 0 : duration.slow;
    measuredScreen.current = key;
    // One settled measurement per screen/viewport/option change, never on publication/frame.
    const timer = window.setTimeout(() => {
      setPlacement(freeCorner(measureContent(displays.get()?.gameId ?? '')));
    }, delay);
    return () => { clearTimeout(timer); };
  }, [screenKey, size, options.code, playing, displays]);
  useLayoutEffect(() => {
    const el = chip.current;
    if (!el) return;
    const address = el.querySelector('span');
    el.removeAttribute('data-small-address');
    if (address && address.scrollWidth > address.clientWidth) el.dataset.smallAddress = 'true';
    const old = previous.current;
    if (old && options.code === 'w' && !reducedMotion()) {
      old.dataset.outgoing = 'true'; old.setAttribute('aria-hidden', 'true'); el.parentElement?.append(old);
      const animation = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration.base, easing: easing.inOut });
      void animation.finished.then(() => { old.remove(); }, () => { old.remove(); });
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duration.base, easing: easing.inOut });
    }
    previous.current = el.cloneNode(true) as HTMLElement;
  }, [placement, options.code, joinLink]);
  useEffect(() => displays.subscribe(setDisplay), [displays]);
  useEffect(() => {
    const api = { measure: () => { const el = document.querySelector<HTMLElement>('.design-code:not([data-outgoing])'); return measureCode(el?.dataset.game ?? '', el?.dataset.codeVariant ?? ''); }, set(next: Options) {
      if (next.waiting && !['a', 'b', 'c'].includes(next.waiting)) throw Error('Unknown waiting variant');
      if (next.code && !['x', 'y', 'z', 'w'].includes(next.code)) throw Error('Unknown code variant');
      if (next.waiting) document.documentElement.dataset.designWaiting = next.waiting;
      setOptions(previous => ({ ...previous, ...next }));
      window.dispatchEvent(new Event('kaki-design-change'));
    } };
    window.__kakiDesign = api;
    return () => { delete window.__kakiDesign; delete document.documentElement.dataset.designWaiting; };
  }, []);
  if (!options.code || !playing || !display?.Screen) return null;
  const box = options.code === 'w' && placement ? placement.rect : codePlacement(options.code);
  return <div class="screen design-code-layer" data-theme={display.gameId}>
    <aside ref={chip} data-corner={options.code === 'w' ? placement?.corner : undefined} data-fit={options.code === 'w' && !placement ? 'failed' : 'fits'} class={`design-code ${options.code === 'y' ? '' : 'ka-panel'}`} data-code-variant={options.code} data-game={display.gameId} aria-label="Join this room" style={{ left: `${String(box.x)}px`, top: `${String(box.y)}px`, width: `${String(box.width)}px`, height: `${String(box.height)}px` }}>
      <strong>{codeGroups.join(' ')}</strong>{options.code !== 'y' && <span>{joinLink ? `${new URL(joinLink).host}/play` : ''}</span>}
    </aside>
  </div>;
}
