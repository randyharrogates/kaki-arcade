import type { HostMessage } from '@kaki/protocol';
import { validatePhoneMessage } from '@kaki/protocol';
/** One view revision space shared by pre-game shell views and running sessions. */
export function viewChannel() {
  let revision = -1;
  let latest: { wire: number; source: number } | undefined;
  return {
    send(message: HostMessage, send: (message: HostMessage, revisioned?: boolean) => boolean): boolean {
      if (message.t !== 'view') return send(message);
      // Shell projections do not replace the phone’s current game/setup action revision.
      if (message.view && typeof message.view === 'object' && !Array.isArray(message.view) && typeof message.view.kind === 'string' && ['room-players', 'rejoin-seats', 'rejoin-waiting', 'console-settings'].includes(message.view.kind)) return send(message, false);
      const wire = revision + 1;
      if (!send({ ...message, rev: wire })) return false;
      revision = wire; latest = { wire, source: message.rev }; return true;
    },
    receive(message: unknown): unknown {
      const checked = validatePhoneMessage(message);
      if (!checked.ok || checked.value.t !== 'action') return message;
      // Room seats and shell controls do not require a game/private view.
      // The host authenticates the connected actor and checks leader/setup rights.
      const { data, viewRev } = checked.value;
      if (viewRev === null && data && typeof data === 'object' && !Array.isArray(data) && (data.control === 'remove-player' || data.control === 'rejoin-seat' || data.control === 'console-menu' || typeof data.control === 'string' && data.control.startsWith('console-settings-'))) return checked.value;
      if (viewRev !== latest?.wire) return null;
      return { ...checked.value, viewRev: latest.source };
    },
  };
}
