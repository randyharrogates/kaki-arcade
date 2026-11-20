/** PLAT-034: first free corner, with compact fallback (D-315). */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { adaptiveCorner } from './room-code-layout';
import { duration, reducedMotion } from '@kaki/ui';
import { measureContent } from './room-code-measure';
import type { sessionDisplayStore } from './session-display';
import './room-code.css';
import { fadeChip } from './room-code-fade';
export function RoomCode({ displays, codeGroups, joinLink, playing }: { displays: ReturnType<typeof sessionDisplayStore>; codeGroups: string[]; joinLink: string; playing: boolean }) {
  const [display, setDisplay] = useState(displays.get());
  const [fallback, setFallback] = useState(false);
  const [size, setSize] = useState(0);
  const chip = useRef<HTMLElement>(null);
  const measuredScreen = useRef('');
  const previous = useRef<HTMLElement | null>(null);
  const stopFade = useRef<(() => void) | undefined>(undefined);
  const [placement, setPlacement] = useState<ReturnType<typeof adaptiveCorner> | null>(null);
  const view = display?.view as { phase?: string; round?: number; question?: { id?: string }; tutorial?: { step?: number } } | undefined;
  const screenKey = `${display?.gameId ?? ''}:${view?.phase ?? ''}:${String(view?.round ?? '')}:${view?.question?.id ?? ''}:${String(view?.tutorial?.step ?? '')}`;
  useEffect(() => {
    const resize = () => { setSize(value => value + 1); };
    window.addEventListener('resize', resize); window.addEventListener('kaki-host-screen-ready', resize);
    return () => { window.removeEventListener('resize', resize); window.removeEventListener('kaki-host-screen-ready', resize); };
  }, []);
  useLayoutEffect(() => {
    if (!playing) return;
    // Allow the outgoing game screen to finish its fade before measuring the new screen.
    const key = `${screenKey}:${String(size)}`;
    const delay = measuredScreen.current === key ? 0 : duration.slow;
    measuredScreen.current = key;
    // One settled measurement per screen/viewport change, never on publication/frame.
    const timer = window.setTimeout(() => {
      const next = adaptiveCorner(measureContent(displays.get()?.gameId ?? ''));
      setFallback('fallback' in next && next.fallback);
      setPlacement(old => old?.corner === next.corner && old.compact === next.compact ? old : next);
    }, delay);
    return () => { clearTimeout(timer); };
  }, [screenKey, size, playing, displays]);
  useLayoutEffect(() => {
    const el = chip.current;
    if (!el) return;
    const address = el.querySelector('span');
    el.removeAttribute('data-small-address');
    if (address && address.scrollWidth > address.clientWidth) el.dataset.smallAddress = 'true';
  }, [placement, joinLink]);
  useLayoutEffect(() => {
    const el = chip.current;
    if (!el) return;
    stopFade.current?.();
    const old = previous.current;
    if (old && !reducedMotion()) {
      stopFade.current = fadeChip(old, el);
    }
    previous.current = el.cloneNode(true) as HTMLElement;
  }, [placement]);
  useEffect(() => displays.subscribe(setDisplay), [displays]);
  useEffect(() => () => { stopFade.current?.(); }, []);
  if (!playing || !display?.Screen || !placement) return null;
  const box = placement.rect;
  return <div class="screen room-code-chip-layer" data-theme={display.gameId}>
    <aside ref={chip} data-compact={placement.compact ? 'true' : undefined} data-corner={placement.corner} data-fit={fallback ? 'fallback' : 'fits'} class="room-code-chip ka-panel" data-game={display.gameId} aria-label="Join this room" style={{ left: `${String(box.x)}px`, top: `${String(box.y)}px`, width: `${String(box.width)}px`, height: `${String(box.height)}px` }}>
      <strong>{codeGroups.join(placement.compact ? '' : ' ')}</strong>{!placement.compact && <span>{joinLink ? `${new URL(joinLink).host}/play` : ''}</span>}
    </aside>
  </div>;
}
