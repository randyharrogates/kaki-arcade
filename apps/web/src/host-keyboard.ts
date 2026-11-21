import type { RoomState } from '@kaki/platform';

/** Stable listener: state is read from the authoritative host for every key. */
export function hostKeyboard(input: {
  state(): { phase: RoomState['phase']; teams: boolean; picker?: string | undefined; localSeat?: boolean; selection?: boolean; localLeader?: boolean };
  settingsOpen?(): boolean;
  settings?(): void;
  settingsClose?(): void;
  settingsAvailable?(): boolean;
  controls(): HTMLElement[];
  active(): Element | null;
  join(): void;
  leave(): void;
  command(action: 'pause' | 'resume' | 'open' | 'teams-back' | 'back' | 'previous' | 'next' | 'select' | 'start' | 'teams-toggle'): void;
}) {
  const settingsActive = (): boolean => { const state = input.state(); return state.phase === 'lobby' && state.picker === 'lobby' && Boolean(input.settingsOpen?.()); };
  const held = new Set<string>();
  const latched = new Set<string>();
  const aliases = new Map<string, string>();
  const sampled = new Set<string>();
  const clear = (): void => { held.clear(); latched.clear(); aliases.clear(); };
  let focusPause = false;
  let previousPicker = input.state().picker;
  let focused: HTMLElement | undefined;
  let label: string | null = null;
  const focus = (node: HTMLElement | undefined): void => {
    if (!node) return;
    node.focus(); focused = node; label = node.textContent;
  };
  return {
    held,
    sample: (): ReadonlySet<string> => {
      sampled.clear();
      for (const code of held) sampled.add(code);
      for (const code of latched) sampled.add(code);
      latched.clear();
      return sampled;
    },
    remember: (): void => {
      const active = input.active();
      focused = input.controls().find(node => node === active);
      label = focused?.textContent ?? null;
    },
    clear,
    visibility: (hidden: boolean): void => { if (hidden) clear(); },
    rendered(): void {
      const picker = input.state().picker;
      if (picker !== previousPicker) { focused = undefined; label = null; }
      previousPicker = picker;
      if (settingsActive()) return;
      const nodes = input.controls();
      const active = input.active();
      if (nodes.includes(active as HTMLElement)) {
        focused = active as HTMLElement; label = focused.textContent;
      } else if (focused && !nodes.includes(focused) && label !== null &&
        (!active || active === focused || (typeof document !== 'undefined' && active === document.body))) {
        focus(nodes.find(node => node.textContent === label));
      }
      if (!focusPause) return;
      if (input.state().phase === 'paused') {
        focus(nodes[0]);
        focusPause = false;
      } else if (input.state().phase !== 'playing') focusPause = false;
    },
    key: (event: KeyboardEvent): void => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.type === 'keyup') { held.delete(aliases.get(event.code) ?? event.code); aliases.delete(event.code); return; }
      if (settingsActive()) { clear(); if (event.key === 'Escape') { event.preventDefault(); if (!event.repeat) input.settingsClose?.(); } return; }
      const { phase, teams, picker, localSeat, selection: selecting, localLeader } = input.state();
      if (event.code === 'KeyS' && phase === 'lobby' && picker === 'lobby' && !teams) { if (input.settingsAvailable?.() === false) return; if (!event.repeat) input.settings?.(); return; }
      if (event.code === 'KeyJ' && phase === 'lobby') { input.join(); return; }
      if (event.code === 'KeyL' && phase === 'lobby' && !teams && (picker === undefined || picker === 'lobby' || picker === 'picker' || picker === 'start')) { clear(); input.leave(); return; }
      const selection = selecting && localSeat && localLeader;
      const code = selection && event.code === 'Enter' ? 'KeyE' : selection && event.code === 'Escape' ? 'Space' : event.code;
      if (phase === 'playing' && (event.code !== 'Escape' || selection)) {
        if (event.repeat && (event.code === 'Space' || event.code === 'Enter')) { event.preventDefault(); return; }
        if (localSeat && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'Enter', 'KeyE', 'KeyQ', 'KeyR', 'KeyZ', 'KeyX', 'KeyK', ...(selection ? ['Escape'] : [])].includes(event.code)) { held.add(code); if (code !== event.code) aliases.set(event.code, code); if (!event.repeat) latched.add(code); event.preventDefault(); }
        return;
      }
      if (phase === 'results' && event.key === 'Escape') return;
      if (event.key === 'Escape') {
        if (event.repeat) return;
        event.preventDefault();
        if (phase === 'playing') { clear(); focusPause = true; input.command('pause'); }
        else if (phase === 'paused') input.command('resume');
        else input.command(teams ? 'teams-back' : 'back');
        return;
      }
      const active = input.active();
      if ((event.key === 'Enter' || event.key === ' ') && input.controls().includes(active as HTMLElement)) {
        event.preventDefault();
        if (!event.repeat) (active as HTMLElement).click();
        return;
      }
      if (phase === 'results' && event.key === 'Enter') return;
      if (phase === 'lobby' && !teams && picker !== undefined) {
        const action = picker === 'lobby' ? event.key === 'Enter' ? 'open' : null
          : event.key === 'ArrowLeft' ? 'previous' : event.key === 'ArrowRight' ? 'next'
          : event.key === 'Enter' ? picker === 'start' ? 'start' : 'select'
          : event.code === 'KeyT' && picker === 'start' ? 'teams-toggle' : null;
        if (action) { event.preventDefault(); if (!event.repeat) input.command(action); return; }
      }
      if (event.key.startsWith('Arrow')) {
        event.preventDefault();
        const nodes = input.controls();
        const index = nodes.indexOf(input.active() as HTMLElement);
        const direction = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
        focus(nodes[index < 0 ? 0 : (index + direction + nodes.length) % nodes.length]);
      }
    },
  };
}

export function hostKeyboardControls(): HTMLElement[] {
  const pause = document.querySelector('.host-pause:not([inert])');
  return [...(pause ?? document).querySelectorAll<HTMLElement>('.host-pause button:not(:disabled):not([tabindex="-1"]), .host-pause [role="slider"], .host-shell button:not(:disabled), .host-shell a[href], .host-shell [role="button"][tabindex="0"]')]
    .filter(el => el.isConnected && !el.closest('.outgoing, [inert], [hidden], [aria-hidden="true"]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible');
}

/** TV results remain usable after every controller has disconnected. */
export function hostResultsKey(event: KeyboardEvent, continued: () => void, back: () => void): void {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.defaultPrevented) return;
  const active = typeof document === 'undefined' ? null : document.activeElement;
  if (event.key === 'Enter' && !active?.matches('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')) { event.preventDefault(); continued(); }
  if (event.key === 'Escape') { event.preventDefault(); back(); }
}
