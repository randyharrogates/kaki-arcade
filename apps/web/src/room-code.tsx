/** PLAT-034: first free corner, with compact fallback (D-315). */
import { useEffect, useLayoutEffect, useRef, useState, useMemo } from 'preact/hooks';
import { adaptiveCorner, freeCorner } from './room-code-layout';
import { typeOption } from '../../../packages/ui/src/type-option';
import { space } from '@kaki/ui';
import { duration, reducedMotion } from '@kaki/ui';
import { measureContent, subscribeContentBounds } from './room-code-measure';
import { selectRoomCode, subscribeRoomCode } from './room-code-state';
import type { sessionDisplayStore } from './session-display';
import './room-code.css';
import { fadeChip, discardUnsafeChip, chipClearsContent, reconcileChipPlacement, chipPlacementVisible } from './room-code-fade';
export function RoomCode({ displays, codeGroups, joinLink, playing }: { displays: ReturnType<typeof sessionDisplayStore>; codeGroups: string[]; joinLink: string; playing: boolean }) {
  const option=import.meta.env.DEV?typeOption(true,()=>typeof location==='undefined'?'':location.search):undefined;
  const wideAddress=option==='address-A'||option==='address-A-phi';
  const [display, setDisplay] = useState(() => selectRoomCode(displays.get()));
  const [fallback, setFallback] = useState(false);
  const [size, setSize] = useState(0);
  const chip = useRef<HTMLElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  const stopFade = useRef<(() => void) | undefined>(undefined);
  const [placement, setPlacement] = useState<ReturnType<typeof adaptiveCorner> | null>(null);
  const measured = useRef<ReturnType<typeof adaptiveCorner> | null>(null);
  const measuredVisible = useRef(false);
  const { screenKey } = display;
  const addressHost = useMemo(() => joinLink ? `${new URL(joinLink).host}/play` : '', [joinLink]);
  useLayoutEffect(() => {
    stopFade.current?.();
    previous.current = null;
    measured.current = null;
    setPlacement(null);
    setFallback(false);
  }, [playing, display.gameId]);
  useEffect(() => {
    const resize = () => { setSize(value => value + 1); };
    window.addEventListener('resize', resize);
    const unsubscribe = subscribeContentBounds(resize);
    return () => { window.removeEventListener('resize', resize); unsubscribe(); };
  }, []);
  useLayoutEffect(() => {
    if (!playing || !display.hasScreen) return;
    const measure = (settled = false) => {
      const boxes = measureContent(screenKey);
      if (boxes === null) {
        measuredVisible.current = false;
        if (chip.current) chip.current.style.visibility = 'hidden';
        return;
      }
      const safeSnapshot = discardUnsafeChip(previous.current, boxes);
      if (previous.current && !safeSnapshot) stopFade.current?.();
      previous.current = safeSnapshot;
      const live = measured.current ?? placement;
      // Hide the live old footprint before Preact commits its replacement.
      if (chip.current && live && !chipClearsContent(live.rect, boxes)) chip.current.style.visibility = 'hidden';
      const wide=wideAddress?freeCorner(boxes,{x:0,y:0,width:space[377]+space[233],height:space[144]}):null;
      const next:ReturnType<typeof adaptiveCorner> = wide?{...wide,compact:false}:adaptiveCorner(boxes);
      const visible = settled || !('fallback' in next && next.fallback) && chipPlacementVisible(next, boxes);
      measuredVisible.current = visible;
      if (!visible) {
        if (chip.current) chip.current.style.visibility = 'hidden';
        return;
      }
      const resolved = reconcileChipPlacement(live, next);
      measured.current = resolved;
      setFallback('fallback' in next && next.fallback === true);
      setPlacement(resolved);
      // Equivalent placements do not trigger an effect: restore them here too.
      if (chip.current && resolved === live) chip.current.style.visibility = '';
    };
    measure(); // D-472: do not leave the old chip over new cards for duration.slow.
    // Reconcile once the game's own outgoing surface has completed its move.
    const timer = window.setTimeout(() => { measure(true); }, duration.slow);
    return () => { clearTimeout(timer); };
  }, [screenKey, size, playing, display.gameId, display.hasScreen, displays, wideAddress]);
  useLayoutEffect(() => {
    const el = chip.current;
    if (!el) return;
    el.style.visibility = (placement === measured.current ? measuredVisible.current : chipPlacementVisible(placement, measureContent(screenKey))) ? '' : 'hidden';
    const address = el.querySelector('span');
    el.removeAttribute('data-small-address');
    if (address && address.scrollWidth > address.clientWidth) el.dataset.smallAddress = 'true';
  }, [placement, joinLink]);
  useLayoutEffect(() => {
    const el = chip.current;
    stopFade.current?.();
    const old = previous.current;
    if (!reducedMotion() && (old || el)) stopFade.current = fadeChip(old, el);
    previous.current = el?.cloneNode(true) as HTMLElement | null;
  }, [placement, display.waiting]);
  useEffect(() => subscribeRoomCode(displays, setDisplay), [displays]);
  useEffect(() => () => { stopFade.current?.(); }, []);
  if (!playing || !display.hasScreen || !placement) return null;
  const box = placement.rect;
  return <div class="screen room-code-chip-layer" data-theme={display.gameId}>
    {!display.waiting && <aside ref={chip} data-compact={placement.compact ? 'true' : undefined} data-corner={placement.corner} data-fit={fallback ? 'fallback' : 'fits'} class="room-code-chip ka-panel" data-game={display.gameId} aria-label="Join this room" style={{ left: `${String(box.x)}px`, top: `${String(box.y)}px`, width: `${String(box.width)}px`, height: `${String(box.height)}px` }}>
      <strong>{codeGroups.join(placement.compact ? '' : ' ')}</strong>{!placement.compact && <span>{addressHost}</span>}
    </aside>}
  </div>;
}
