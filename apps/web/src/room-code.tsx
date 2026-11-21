/** PLAT-034: first free corner, with compact fallback (D-315). */
import { useEffect, useLayoutEffect, useRef, useState, useMemo } from 'preact/hooks';
import { adaptiveCorner } from './room-code-layout';
import { duration, reducedMotion, tv } from '@kaki/ui';
import { measureContent, subscribeContentBounds } from './room-code-measure';
import { selectRoomCode, subscribeRoomCode } from './room-code-state';
import type { sessionDisplayStore } from './session-display';
import './room-code.css';
import { fadeChip } from './room-code-fade';
export function RoomCode({ displays, codeGroups, joinLink, playing }: { displays: ReturnType<typeof sessionDisplayStore>; codeGroups: string[]; joinLink: string; playing: boolean }) {
  const [display, setDisplay] = useState(() => selectRoomCode(displays.get()));
  const [fallback, setFallback] = useState(false);
  const [size, setSize] = useState(0);
  const chip = useRef<HTMLElement>(null);
  const measuredScreen = useRef('');
  const previous = useRef<HTMLElement | null>(null);
  const stopFade = useRef<(() => void) | undefined>(undefined);
  const [placement, setPlacement] = useState<ReturnType<typeof adaptiveCorner> | null>(null);
  const { screenKey } = display;
  const addressHost = useMemo(() => joinLink ? `${new URL(joinLink).host}/play` : '', [joinLink]);
  useLayoutEffect(() => {
    stopFade.current?.();
    previous.current = null;
    measuredScreen.current = '';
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
    // Allow the outgoing game screen to finish its fade before measuring the new screen.
    const key = `${screenKey}:${String(size)}`;
    const delay = measuredScreen.current === key ? 0 : duration.slow;
    measuredScreen.current = key;
    // One settled measurement per screen/viewport change, never on publication/frame.
    const timer = window.setTimeout(() => {
      const boxes = measureContent();
      const next = adaptiveCorner(boxes ?? [{ x: 0, y: 0, width: tv.width, height: tv.height }]);
      setFallback('fallback' in next && next.fallback);
      setPlacement(old => old?.corner === next.corner && old.compact === next.compact && old.rect.x === next.rect.x && old.rect.y === next.rect.y ? old : next);
    }, delay);
    return () => { clearTimeout(timer); };
  }, [screenKey, size, playing, display.gameId, display.hasScreen, displays]);
  useLayoutEffect(() => {
    const el = chip.current;
    if (!el) return;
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
