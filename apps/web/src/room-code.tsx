/** PLAT-034: first free corner, with compact fallback (D-315). */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { adaptiveCorner, joinCorner, codePlacement, compactFallback } from './room-code-layout';
import { space } from '@kaki/ui';
import { duration, reducedMotion } from '@kaki/ui';
import { measureContent, contentBoundsKeyMismatch, subscribeContentBounds } from './room-code-measure';
import { selectRoomCode, subscribeRoomCode } from './room-code-state';
import type { sessionDisplayStore } from './session-display';
import './room-code.css';
import { fadeChip, discardUnsafeChip, chipClearsContent, reconcileChipPlacement, chipPlacementVisible, retainFallbackPlacement } from './room-code-fade';
export function RoomCode({ displays, codeGroups, joinLink, playing, showJoin = false, openQr }: { displays: ReturnType<typeof sessionDisplayStore>; codeGroups: string[]; joinLink: string; playing: boolean; showJoin?: boolean; openQr?: (trigger: HTMLButtonElement) => void }) {
  const [display, setDisplay] = useState(() => selectRoomCode(displays.get()));
  const [fallback, setFallback] = useState(false);
  const [size, setSize] = useState(0);
  const chip = useRef<HTMLElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  const stopFade = useRef<(() => void) | undefined>(undefined);
  const [placement, setPlacement] = useState<ReturnType<typeof adaptiveCorner> | null>(null);
  const measured = useRef<ReturnType<typeof adaptiveCorner> | null>(null);
  const measuredVisible = useRef(false);
  const measuredScreen = useRef<string | null>(null);
  const retainedMove = useRef(false);
  const unmeasuredFallback = useRef(false);
  const { screenKey } = display;
  const joining = showJoin || playing && display.showsJoinAddress;
  useLayoutEffect(() => {
    stopFade.current?.();
    previous.current = null;
    measured.current = null;
    measuredVisible.current = false;
    measuredScreen.current = null;
    setPlacement(null);
    setFallback(false);
  }, [playing, display.gameId, joining]);
  useEffect(() => {
    const resize = () => { setSize(value => value + 1); };
    window.addEventListener('resize', resize);
    const unsubscribe = subscribeContentBounds(resize);
    return () => { window.removeEventListener('resize', resize); unsubscribe(); };
  }, []);
  useLayoutEffect(() => {
    if ((!playing && !joining) || !display.hasScreen) return;
    const measure = (settled = false) => {
      let boxes = measureContent(screenKey);
      const live = measured.current ?? placement;
      const settledFallback = !unmeasuredFallback.current && measuredVisible.current && live !== null && 'fallback' in live && live.fallback === true && measuredScreen.current === screenKey;
      if (boxes === null) {
        if (settled && !contentBoundsKeyMismatch(screenKey) && previous.current) {
          previous.current = discardUnsafeChip(previous.current, null);
          stopFade.current?.();
        }
        // Same-screen provider cleanup/re-registration must not revoke a settled fallback.
        if (settledFallback && !contentBoundsKeyMismatch(screenKey)) return;
        if (!settled || contentBoundsKeyMismatch(screenKey)) {
          measuredVisible.current = false;
          if (chip.current) chip.current.style.visibility = 'hidden';
          return;
        }
      }
      const noProvider = boxes === null;
      boxes ??= [];
      const joinRect = joining ? chip.current?.getBoundingClientRect() : undefined;
      const joinHeight = joinRect?.width ? joinRect.height * codePlacement().width / joinRect.width : undefined;
      const candidate:ReturnType<typeof adaptiveCorner> = noProvider ? joining ? { ...joinCorner([]), fallback: true } : compactFallback() : joining ? joinCorner(boxes, joinHeight) : adaptiveCorner(boxes);
      // Resize can measure the outgoing scale before the game redraws. Keep the
      // settled fallback until a settled pass can approve a non-fallback replacement.
      const next = settledFallback && !settled && !('fallback' in candidate && candidate.fallback) ? live : candidate;
      const retainFallback = !unmeasuredFallback.current && measuredVisible.current && retainFallbackPlacement(live, next, measuredScreen.current === screenKey);
      const safeSnapshot = retainFallback ? previous.current : discardUnsafeChip(previous.current, noProvider ? null : boxes);
      if (previous.current && !safeSnapshot) stopFade.current?.();
      previous.current = safeSnapshot;
      // Published non-fallback placements retain their existing clearance gate.
      if (!retainFallback && chip.current && live && !chipClearsContent(live.rect, boxes)) chip.current.style.visibility = 'hidden';
      const visible = retainFallback || settled || !('fallback' in next && next.fallback) && chipPlacementVisible(next, boxes);
      measuredVisible.current = visible;
      if (!visible) {
        if (chip.current) chip.current.style.visibility = 'hidden';
        return;
      }
      const resolved = reconcileChipPlacement(live, next);
      retainedMove.current = retainFallback && resolved !== live;
      unmeasuredFallback.current = noProvider;
      measured.current = resolved;
      measuredScreen.current = screenKey;
      setFallback('fallback' in next && next.fallback === true);
      setPlacement(resolved);
      // Equivalent placements do not trigger an effect: restore them here too.
      if (chip.current && resolved === live) chip.current.style.visibility = '';
    };
    measure(); // D-472: do not leave the old chip over new cards for duration.slow.
    // Reconcile once the game's own outgoing surface has completed its move.
    const timer = window.setTimeout(() => { measure(true); }, duration.slow);
    return () => { clearTimeout(timer); };
  }, [screenKey, size, playing, display.gameId, display.hasScreen, displays, joining, joinLink]);
  useLayoutEffect(() => {
    const el = chip.current;
    if (!el || joining && !display.hasScreen) return;
    el.style.visibility = (placement === measured.current ? measuredVisible.current : chipPlacementVisible(placement, measureContent(screenKey))) ? '' : 'hidden';
  }, [placement, joinLink, joining, display.hasScreen]);
  useLayoutEffect(() => {
    const el = chip.current;
    stopFade.current?.();
    const old = previous.current;
    if (!reducedMotion() && (old || el)) stopFade.current = !retainedMove.current ? fadeChip(old, el) : undefined;
    retainedMove.current = false;
    previous.current = el?.cloneNode(true) as HTMLElement | null;
  }, [placement, display.waiting]);
  useEffect(() => subscribeRoomCode(displays, setDisplay), [displays]);
  useEffect(() => () => { stopFade.current?.(); }, []);
  const qrButton = openQr && joinLink && <button class="room-code-open" aria-label="Show join QR code" title="Show join QR code" onClick={event => { openQr(event.currentTarget); }}/>;
  if (joining && joinLink && !placement?.compact) {
    // Before a pick measurement commits, never inherit the smaller play-chip width.
    const box={...(placement?.rect ?? joinCorner([]).rect),width:codePlacement().width};
    return <div class="screen room-code-chip-layer"><aside ref={chip} data-fit={!display.hasScreen ? 'fallback' : placement ? fallback ? 'fallback' : 'fits' : undefined} data-corner={placement?.corner ?? (!display.hasScreen ? 'top-right' : undefined)} class="room-code-chip room-code-join ka-panel" aria-label="Join this room" style={{left:`${String(box.x)}px`,top:`${String(box.y)}px`,width:`${String(box.width)}px`,visibility:placement || !display.hasScreen ? undefined : 'hidden'}}>{qrButton}<strong>{codeGroups.join(' ')}</strong><span>{new URL(joinLink).host}/play</span></aside></div>;
  }
  if (!playing || !display.hasScreen || !placement) return null;
  const box = { ...placement.rect, width: space[233]+space[55]+space[13], height: space[89] };
  return <div class="screen room-code-chip-layer" data-theme={display.gameId}>
    {!display.waiting && <aside ref={chip} data-compact={placement.compact ? 'true' : undefined} data-corner={placement.corner} data-fit={fallback ? 'fallback' : 'fits'} class="room-code-chip ka-panel" data-game={display.gameId} aria-label="Join this room" style={{ left: `${String(box.x)}px`, top: `${String(box.y)}px`, width: `${String(box.width)}px`, height: `${String(box.height)}px` }}>
      {qrButton}<strong>{codeGroups.join(' ')}</strong>
    </aside>}
  </div>;
}
