import type { sessionDisplayStore } from './session-display';
type Store = ReturnType<typeof sessionDisplayStore>;
type Display = ReturnType<Store['get']>;
type ChipView = { phase?: string; round?: number; question?: { id?: string }; tutorial?: { step?: number } } | undefined;
export function roomCodeScreenKey(value: unknown) {
  const view = value as ChipView;
  return `${view?.phase ?? ''}:${String(view?.round ?? '')}:${view?.question?.id ?? ''}:${String(view?.tutorial?.step ?? '')}`;
}
/** The platform clears waiting by publishing nulls, so only a message or a countdown means waiting (as PausePanel). */
function isWaiting(display: Display): boolean { return Boolean(display?.waiting?.message ?? display?.waiting?.countdown); }
/** PLAT-034, PERF-001: exclude simulation views from chip state. */
export function selectRoomCode(display: Display) {
  return { gameId: display?.gameId ?? '', hasScreen: Boolean(display?.Screen), waiting: isWaiting(display),
    showsJoinAddress: display?.Screen?.showsJoinAddress?.(display.view) ?? false,
    screenKey: roomCodeScreenKey(display?.view) };
}
export function subscribeRoomCode(store: Store, update: (state: ReturnType<typeof selectRoomCode>) => void) {
  // PERF-001: compare the source fields in place; build the state object only when one changes.
  let last: [string, boolean, boolean, string | undefined, number | undefined, string | undefined, number | undefined, boolean] | null = null;
  const receive = (display: Display) => {
    const view = display?.view as ChipView;
    const gameId = display?.gameId ?? '', hasScreen = Boolean(display?.Screen), waiting = isWaiting(display);
    const showsJoinAddress = display?.Screen?.showsJoinAddress?.(display.view) ?? false;
    const phase = view?.phase, round = view?.round, question = view?.question?.id, step = view?.tutorial?.step;
    if (last?.[0] === gameId && last[1] === hasScreen && last[2] === waiting && last[3] === phase && last[4] === round && last[5] === question && last[6] === step && last[7] === showsJoinAddress) return;
    const first = last === null;
    last = [gameId, hasScreen, waiting, phase, round, question, step, showsJoinAddress];
    if (!first) update(selectRoomCode(display));
  };
  const unsubscribe = store.subscribe(receive);
  receive(store.get());
  return unsubscribe;
}
