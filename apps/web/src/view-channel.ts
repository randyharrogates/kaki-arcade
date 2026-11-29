import { actionRefusal } from './action-refusal';
import type { HostMessage } from '@kaki/protocol';
import { validatePhoneMessage } from '@kaki/protocol';
/** One view revision space shared by pre-game shell views and running sessions. */
export function viewChannel(connectionId?: string) {
  let receiptSend: ((message: HostMessage) => boolean) | undefined;
  let revision = -1;
  let latest: { wire: number; source: number } | undefined;
  let firstWire = 0;
  return {
    send(message: HostMessage, send: (message: HostMessage, revisioned?: boolean) => boolean): boolean {
      receiptSend = send;
      if (message.t !== 'view') return send(message);
      // Shell projections do not replace the phone’s current game/setup action revision.
      if (message.view && typeof message.view === 'object' && !Array.isArray(message.view) && typeof message.view.kind === 'string' && ['room-players', 'festival-unlock-error', 'rejoin-seats', 'rejoin-waiting', 'console-settings'].includes(message.view.kind)) return send(message, false);
      const wire = revision + 1;
      if (!send({ ...message, rev: wire })) return false;
      // A consecutive source run has one offset, so old game view revisions can
      // be translated without retaining an unbounded revision map. Resets fence
      // setup/session boundaries; the layout validator still decides eligibility.
      if (!latest || message.rev !== latest.source + 1) firstWire = wire;
      revision = wire; latest = { wire, source: message.rev }; return true;
    },
    receive(message: unknown): unknown {
      const checked = validatePhoneMessage(message);
      if (!checked.ok || checked.value.t !== 'action') return message;
      // Room seats and shell controls do not require a game/private view.
      // The host authenticates the connected actor and checks leader/setup rights.
      const { data, viewRev } = checked.value;
      if (viewRev === null && data && typeof data === 'object' && !Array.isArray(data) && (data.control === 'festival-unlock' || data.control === 'remove-player' || data.control === 'rejoin-seat' || data.control === 'console-menu' || typeof data.control === 'string' && data.control.startsWith('console-settings-'))) return checked.value;
      if (viewRev !== latest?.wire) {
        const control = data && typeof data === 'object' && !Array.isArray(data) ? data.control : undefined;
        const shell = typeof control !== 'string' || control.startsWith('console-') || control.startsWith('teams-') || control === 'festival-unlock' || control === 'remove-player' || control === 'rejoin-seat';
        if (!shell && latest && typeof viewRev === 'number' && viewRev >= firstWire && viewRev < latest.wire) {
          return { ...checked.value, viewRev: latest.source - (latest.wire - viewRev) };
        }
        if (import.meta.env.DEV) {
          try { (Reflect.get(globalThis, '__kakiSoakPressReceipt') as ((receipt: Record<string, unknown>) => void) | undefined)?.({ at: performance.timeOrigin + performance.now(), stage: 'host-drop', reason: 'view-revision-unmapped', connectionId, message }); } catch { /* Diagnostics cannot affect delivery. */ }
        }
        const receipt = actionRefusal(message, 'view-revision-unmapped');
        if (receipt) receiptSend?.(receipt);
        return null;
      }
      return { ...checked.value, viewRev: latest.source };
    },
  };
}
