import type { sessionDisplayStore } from './session-display';
type Store = ReturnType<typeof sessionDisplayStore>;
/** PLAT-034, PERF-001: exclude simulation views from chip state. */
export function selectRoomCode(display: ReturnType<Store['get']>) {
  const view = display?.view as { phase?: string; round?: number; question?: { id?: string }; tutorial?: { step?: number } } | undefined;
  return { gameId: display?.gameId ?? '', hasScreen: Boolean(display?.Screen), waiting: Boolean(display?.waiting),
    screenKey: `${view?.phase ?? ''}:${String(view?.round ?? '')}:${view?.question?.id ?? ''}:${String(view?.tutorial?.step ?? '')}` };
}
export function subscribeRoomCode(store: Store, update: (state: ReturnType<typeof selectRoomCode>) => void) {
  let previous = selectRoomCode(store.get());
  const receive = (display: ReturnType<Store['get']>) => {
    const next = selectRoomCode(display);
    if (next.gameId === previous.gameId && next.hasScreen === previous.hasScreen && next.screenKey === previous.screenKey && next.waiting === previous.waiting) return;
    previous = next;
    update(next);
  };
  const unsubscribe = store.subscribe(receive);
  receive(store.get());
  return unsubscribe;
}
