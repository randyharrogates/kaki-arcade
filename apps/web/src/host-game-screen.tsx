import { deferScreenDestroy } from './defer-screen-destroy';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { contentBoundsRegistration } from './room-code-measure';
import { roomCodeScreenKey } from './room-code-state';
import { Overlap } from './Overlap';
import type { HostScreen, MountedHostScreen, ScreenProps } from './session-adapter';

/** Mount imperative renderers once; await their preparation before simulation. */
export function HostGameScreen({ Screen, ready, phaseReady, starting, ...options }: ScreenProps & { Screen: HostScreen; ready?: ((error?: unknown) => void) | undefined; phaseReady?: ((error?: unknown) => void) | undefined; starting?: ComponentChildren }) {
  const bounds = useMemo(() => contentBoundsRegistration(), [Screen]);
  useLayoutEffect(() => { bounds.activate(); return () => { bounds.dispose(); }; }, [bounds]);
  const view = options.view as { phase?: string; round?: number; question?: { id?: string }; tutorial?: { step?: number } };
  const screenKey = useMemo(() => roomCodeScreenKey(view), [view.phase, view.round, view.question?.id, view.tutorial?.step]);
  options.contentBounds = useMemo(() => (provider: Parameters<typeof bounds.register>[0]) => { bounds.register(provider, screenKey); }, [bounds, screenKey]);
  if ('mount' in Screen) return <MountedScreen Screen={Screen} phaseReady={phaseReady} ready={error => { if (!error) bounds.ready(screenKey); ready?.(error); }} starting={starting} {...options}/>;
  return <Screen {...options}/>;
}
function MountedScreen({ Screen, ready, phaseReady, starting, ...options }: ScreenProps & { Screen: MountedHostScreen; ready?: ((error?: unknown) => void) | undefined; phaseReady?: ((error?: unknown) => void) | undefined; starting?: ComponentChildren }) {
  const [loading, setLoading] = useState(true);
  const root = useMemo(() => { const element = document.createElement('div'); element.style.position = 'relative'; element.style.height = '100%'; return element; }, []);
  interface Prepared { node: HTMLDivElement; screen: ReturnType<MountedHostScreen['mount']> }
  const visible = useRef<Prepared | undefined>(undefined);
  const mounted = useRef<Prepared | undefined>(undefined);
  useLayoutEffect(() => {
    let active = true;
    const node = document.createElement('div');
    node.style.position = 'absolute'; node.style.inset = '0'; node.style.height = '100%';
    node.style.visibility = 'hidden'; root.append(node);
    const prepared = { node, screen: Screen.mount(node, options) };
    mounted.current = prepared;
    setLoading(!visible.current);
    void prepared.screen.ready.then(() => {
      if (!active) return;
      visible.current?.screen.destroy(); visible.current?.node.remove();
      visible.current = prepared; node.style.visibility = '';
      setLoading(false); ready?.();
    }, (error: unknown) => { if (active) ready?.(error); });
    return () => {
      active = false;
      if (visible.current !== prepared) { prepared.screen.destroy(); node.remove(); }
      if (mounted.current === prepared) mounted.current = undefined;
    };
  }, [Screen, root]);
  useLayoutEffect(() => () => { const old = visible.current; visible.current = undefined; if (old) { old.node.style.visibility = 'hidden'; old.screen.pause?.(); deferScreenDestroy(() => { old.screen.destroy(); old.node.remove(); }); } }, []);
  useLayoutEffect(() => {
    const current = mounted.current;
    current?.screen.update(options);
    if (!current || !phaseReady) return undefined;
    let active = true;
    void current.screen.ready.then(() => { if (active) phaseReady(); }, (error: unknown) => { if (active) phaseReady(error); });
    return () => { active = false; };
  }, [phaseReady, options.clockResync, options.view, options.width, options.height, options.sound, options.soundHistory, options.detail, options.localLeader, options.localSeat, options.localDevice, options.contentBounds]);
  const attach = useCallback((element: HTMLDivElement | null): void => {
    if (element && root.parentNode !== element) element.appendChild(root);
  }, [root]);
  return <div class="mounted-game-screen">
    {loading && <div class="mounted-game-preparation" ref={attach}/>}
    <Overlap fade surface identity={loading ? 'starting' : 'ready'}>{loading ? starting : <div class="mounted-game-content" ref={attach}/>}</Overlap>
  </div>;
}
