import type { PlayerAction } from '../game/types';

// Weak keys prevent retaining a soak's action history. The same queued object can
// be refused by driveStep and then cleared again if the game throws that step.
const reported = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true ? new WeakSet<object>() : undefined;

/** Existing development observer only; never changes game input or wire data. */
export function developmentTapDrop(action: Omit<PlayerAction, 'player'>, reason: string, player?: string): void {
  if ((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true) {
    if (reported?.has(action)) return;
    reported?.add(action);
    try {
      const clock = Reflect.get(globalThis, 'performance') as { timeOrigin: number; now(): number } | undefined;
      (Reflect.get(globalThis, '__kakiSoakPressReceipt') as ((receipt: Record<string, unknown>) => void) | undefined)?.({
        at: clock ? clock.timeOrigin + clock.now() : 0, stage: 'host-drop', reason,
        seat: player ? Number(player.replace('seat-', '')) : 0,
        message: { data: { control: action.control, value: action.value } },
      });
    } catch { /* Diagnostics cannot affect delivery. */ }
  }
}
