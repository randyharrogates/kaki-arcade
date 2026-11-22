import { isShellControl } from './action-refusal';
import { PAD_BUTTON_BIT, TEAM_KEYS, TEAM_LABELS, tapContinuity, unchangedTap, enabledTap, RETIRED_TAP_WINDOW_MS } from '@kaki/platform';
import { validatePhoneMessage } from '@kaki/protocol';
import { createHostInput } from '@kaki/netcode';
import type { HostInput } from '@kaki/netcode';
import type { PhoneMessage, HostMessage } from '@kaki/protocol';
import type { ControllerLayout, TapContinuity, RoomState, SessionTransport, SessionTransportEvent } from '@kaki/platform';
import type { InputBuffer } from '@kaki/sim-core';
import { wireJson } from './session-adapter';

export interface SessionPeer { sendHost(message: HostMessage): boolean; bindInput(input: HostInput): void; bindControl?(send: (message: PhoneMessage) => void): void }
/** Only the current room-authenticated connection is allowed to feed its seat's buffer. */
export function sessionLinks(now: () => number = () => performance.now()) {
  const receiptRevisions = new WeakMap<object, number>();
  const peers = new Map<string, SessionPeer>();
  const inputs = new Map<string, HostInput>();
  const layouts = new Map<string, { wire: number; session: number; layout: ControllerLayout; tapSince: Map<string, TapContinuity>; previous?: { wire: number; session: number; layout: ControllerLayout; replacedAt: number } }>();
  const views = new Map<string, number>();
  const sendingViews = new Map<string, number>();
  const tapDrops = { superseded: 0 };
  let room: RoomState | undefined;
  let buffer: InputBuffer<string> | undefined;
  let receive: ((event: SessionTransportEvent) => void) | undefined;
  function bind(): void {
    if (!buffer || !room) return;
    for (const [id, input] of inputs) if (!room.players.some(p => p.connectionId === id && p.disconnectedAt === null)) { input.pause(); inputs.delete(id); }
    for (const p of room.players) {
      const peer = peers.get(p.connectionId);
      if (!peer || inputs.has(p.connectionId) || p.disconnectedAt !== null) continue;
      const input = createHostInput(buffer, `seat-${String(p.seat)}`);
      if (import.meta.env.DEV) {
        const receiveInput = input.receiveInput.bind(input);
        input.receiveInput = frame => {
          const accepted = receiveInput(frame);
          if (accepted) try {
            for (const control of layouts.get(p.connectionId)?.layout.controls ?? []) {
              const held = control.kind === 'stick' ? frame.stickX !== 0 || frame.stickY !== 0 :
                control.kind === 'dpad' ? (frame.buttons & 15) !== 0 :
                control.kind === 'button' ? (frame.buttons & (1 << PAD_BUTTON_BIT[control.button])) !== 0 : null;
              if (held !== null) (Reflect.get(globalThis, '__kakiSoakControlReceipt') as ((receipt: Record<string, unknown>) => void) | undefined)?.({
                at: performance.timeOrigin + performance.now(), seat: p.seat, control: control.id, seq: frame.seq, held,
              });
            }
          } catch { /* Diagnostics cannot affect delivery. */ }
          return accepted;
        };
      }
      inputs.set(p.connectionId, input); peer.bindInput(input);
    }
  }
  const transport: SessionTransport = {
    receipt(id, action, reason) {
      peers.get(id)?.sendHost({ v: 1, t: 'action-receipt', rev: receiptRevisions.get(action) ?? action.revision, control: receiptControl(action.control),
        value: action.value ?? null, reason });
    },
    sendLayout(id, layout) {
      const revision = (layouts.get(id)?.wire ?? -1) + 1;
      const sent = peers.get(id)?.sendHost({ v: 1, t: 'layout', rev: revision, layout: wireJson({ ...layout, revision }) }) ?? false;
      if (sent) {
        const old = layouts.get(id);
        layouts.set(id, { wire: revision, session: layout.revision, layout: structuredClone(layout),
          tapSince: tapContinuity(old ? { ...old.layout, revision: layout.revision } : undefined, layout, old?.tapSince ?? new Map(), revision, views.get(id) ?? null),
          ...(old ? { previous: { wire: old.wire, session: old.session, layout: old.layout, replacedAt: now() } } : {}) });
        if (import.meta.env.DEV) try { globalThis.__kakiSoak?.({ kind: 'layout', seat: room?.players.find(p => p.connectionId === id)?.seat ?? 0, revision }); } catch { /* Diagnostics cannot affect delivery. */ }
      }
      return sent;
    },
    sendPrivateView(id, view) {
      const revision = (views.get(id) ?? -1) + 1;
      // A synchronous peer can deliver the view and return its tap before sendHost
      // returns. Admit that sent revision through the usual continuity checks.
      sendingViews.set(id, revision);
      let sent: boolean;
      try {
        sent = peers.get(id)?.sendHost({ v: 1, t: 'view', rev: revision, view: wireJson(view === null ? null : { ...view, revision }) }) ?? false;
      } finally { sendingViews.delete(id); }
      if (sent) {
        views.set(id, revision);
        if (import.meta.env.DEV && view !== null) try { globalThis.__kakiSoak?.({ kind: 'view', seat: room?.players.find(p => p.connectionId === id)?.seat ?? 0, revision }); } catch { /* Diagnostics cannot affect delivery. */ }
        const layout = layouts.get(id);
        if (layout) for (const boundary of layout.tapSince.values()) {
          boundary.cosmeticSince = layout.wire;
          boundary.cosmeticView = revision;
        }
      }
      return sent;
    },
    fence(id, sequence) { if (sequence === null) inputs.get(id)?.pause(); else inputs.get(id)?.acknowledgeResume(sequence); },
    waiting(id, message, countdown) { peers.get(id)?.sendHost({ v: 1, t: 'view', rev: 0, view: { kind: 'rejoin-waiting', message, countdown } }); },
    status(id, paused) {
      const p = room?.players.find(p => p.connectionId === id);
      if (room && p) peers.get(id)?.sendHost({ v: 1, t: 'room', phase: paused ? 'paused' : 'playing', players: room.players.length, leader: p.seat === room.leader, team: p.team ? { id: TEAM_KEYS.indexOf(p.team), name: TEAM_LABELS[TEAM_KEYS.indexOf(p.team)] ?? 'Red' } : null });
    },
    subscribe(callback) { for (const layout of layouts.values()) { delete layout.previous; layout.tapSince.clear(); } receive = callback; bind(); return () => { receive = undefined; for (const input of inputs.values()) input.pause(); inputs.clear(); }; },
  };
  const links = {
    transport,
    tapDrops,
    setup(next: RoomState, nextBuffer: InputBuffer<string>) { room = next; buffer = nextBuffer; if (receive) bind(); },
    updateRoom(next: RoomState) { room = next; if (receive) bind(); },
    peer(id: string, peer: SessionPeer) { peers.set(id, peer); peer.bindControl?.(message => { links.control(id, message); }); if (receive) bind(); },
    dropped(id: string) { inputs.get(id)?.pause(); inputs.delete(id); peers.delete(id); views.delete(id); sendingViews.delete(id); layouts.delete(id); receive?.({ type: 'connection', connectionId: id, connected: false }); },
    control(id: string, message: unknown) {
      const receivedAt = now();
      const drop = (reason: string, detail: Record<string, unknown> = {}): void => {
        const checked = validatePhoneMessage(message);
        // Shell routing also forwards actions here; absence of a session/seat is
        // not a refusal by the owner. Keep diagnostics, but never contradict it.
        if (reason !== 'no-receiver' && reason !== 'player-not-found' && checked.ok && checked.value.t === 'action') {
          const data = checked.value.data;
          if (data && typeof data === 'object' && !Array.isArray(data) && typeof data.control === 'string' && !isShellControl(data.control)) peers.get(id)?.sendHost({ v: 1, t: 'action-receipt', rev: checked.value.rev, control: receiptControl(data.control), value: typeof data.value === 'string' || typeof data.value === 'number' ? data.value : null, reason });
        }
        if (import.meta.env.DEV) {
          try { (Reflect.get(globalThis, '__kakiSoakPressReceipt') as ((receipt: Record<string, unknown>) => void) | undefined)?.({ at: performance.timeOrigin + performance.now(), stage: 'host-drop', reason, connectionId: id, seat: room?.players.find(p => p.connectionId === id)?.seat ?? 0, message, ...detail }); } catch { /* Diagnostics cannot affect delivery. */ }
        }
      };
      if (!receive) { drop('no-receiver'); return; }
      const player = room?.players.find(p => p.connectionId === id);
      if (!player) { drop('player-not-found'); return; }
      if (player.disconnectedAt !== null) { drop('player-disconnected'); return; }
      const checked = validatePhoneMessage(message);
      if (!checked.ok) { drop('invalid-message'); return; }
      if (checked.value.t !== 'action') { drop('not-action'); return; }
      // The shell has already handled these controls, including a team start
      // or rejoin that synchronously made a session available.
      const shellData = checked.value.data;
      if (shellData && typeof shellData === 'object' && !Array.isArray(shellData) && typeof shellData.control === 'string' && isShellControl(shellData.control)) return;
      const layout = layouts.get(id);
      if (!layout) { drop('no-layout'); return; }
      const data = checked.value.data;
      if (!data || typeof data !== 'object' || Array.isArray(data) || typeof data.control !== 'string') { drop('invalid-data'); return; }
      if (data.value !== undefined && typeof data.value !== 'string' && typeof data.value !== 'number') { drop('invalid-value'); return; }
      const currentView = views.get(id) ?? null;
      const stale = checked.value.rev !== layout.wire || checked.value.viewRev !== currentView;
      if (stale) {
        const old = checked.value.rev === layout.wire ? layout.layout :
          checked.value.rev === layout.previous?.wire ? layout.previous.layout :
          undefined;
        const viewKnown = checked.value.viewRev === sendingViews.get(id) || checked.value.viewRev === currentView ||
          (typeof checked.value.viewRev === 'number' && currentView !== null && checked.value.viewRev < currentView);
        const boundary = layout.tapSince.get(data.control);
        // The per-control boundary proves unchanged labels/options across every
        // intervening wire, even after the one retained snapshot expires.
        const continuous = !old && boundary && checked.value.rev >= boundary.wire && checked.value.rev <= layout.wire;
        const cosmetic = !old && checked.value.viewRev === currentView &&
          boundary?.cosmeticView === currentView && checked.value.rev >= boundary.cosmeticSince && checked.value.rev <= layout.wire;
        const retired = !unchangedTap(old, layout.layout, { control: data.control, revision: layout.session, ...(data.value === undefined ? {} : { value: data.value }) }) && checked.value.rev === layout.previous?.wire && receivedAt - layout.previous.replacedAt <= RETIRED_TAP_WINDOW_MS &&
          enabledTap(layout.previous.layout, { control: data.control, revision: layout.previous.layout.revision, ...(data.value === undefined ? {} : { value: data.value }) }, player.seat === room?.leader);
        if (!viewKnown || !retired && !unchangedTap(continuous || cosmetic ? layout.layout : old, layout.layout, { control: data.control, revision: layout.session,
          ...(data.value === undefined ? {} : { value: data.value }) }, cosmetic)) { tapDrops.superseded++;
          if (import.meta.env.DEV) {
            try { globalThis.__kakiSoakTapReceipt?.({ connectionId: id, seat: player.seat, control: data.control, ...(data.value === undefined ? {} : { value: data.value }), reason: 'superseded', at: performance.timeOrigin + performance.now() }); } catch { /* Diagnostics cannot affect delivery. */ }
          }
          drop('superseded', { currentView, sendingView: sendingViews.get(id) ?? null, viewKnown, currentWire: layout.wire, previousWire: layout.previous?.wire ?? null, currentLayout: layout.layout }); return; }
      }
      if (import.meta.env.DEV) {
        try { (Reflect.get(globalThis, '__kakiSoakPressReceipt') as ((receipt: Record<string, unknown>) => void) | undefined)?.({ at: performance.timeOrigin + performance.now(), stage: 'host-forward', connectionId: id, seat: player.seat, message }); } catch { /* Diagnostics cannot affect delivery. */ }
      }
      const action = { control: data.control, revision: checked.value.rev === layout.previous?.wire ? layout.previous.session : layout.session, ...(data.value === undefined ? {} : { value: data.value }) };
      receiptRevisions.set(action, checked.value.rev);
      receive({ type: 'tap', connectionId: id, receivedAt, action });
    },
    stop() { for (const input of inputs.values()) input.pause(); inputs.clear(); peers.clear(); views.clear(); sendingViews.clear(); layouts.clear(); room = undefined; buffer = undefined; receive = undefined; },
  };
  return links;
}

/** Receipt ids are diagnostic echoes, never executable controls. */
function receiptControl(id: string): string { return id.replace(/[^a-zA-Z0-9_.:-]/g, "_").slice(0, 144) || "unknown"; }

/** These actions belong to host team setup or room rejoining, never a game. */

