/** PLAT-034: shared real-chip fixture for screen DOM regressions. */
import { h, render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { flushSync } from 'preact/compat';
import { RoomCode } from './room-code';
import { contentBoundsRegistration } from './room-code-measure';
import { sessionDisplayStore } from './session-display';
import { roomCodeScreenKey } from './room-code-state';
import type { ContentBox, ContentBounds } from '@kaki/platform';
export function roomCodeFixture(read: () => ContentBox[], gameId = 'tabao-rush', showsJoinAddress: (view: unknown) => boolean = () => false) {
  const mount = document.createElement('div'); document.body.append(mount);
  const displays = sessionDisplayStore(), registration = contentBoundsRegistration();
  return (phase: string) => {
    if (!mount.isConnected) document.body.append(mount);
    document.documentElement.style.setProperty('--screen-scale', String(Math.min(innerWidth / 1920, innerHeight / 1080)));
    const view = { phase };
    displays.publish({ gameId, Screen: Object.assign(() => null, { showsJoinAddress }), view });
    registration.register(read, roomCodeScreenKey(view));
    render(h(RoomCode, { displays, codeGroups: ['ABCD', 'EFGH'], joinLink: 'http://127.0.0.1:6740/play', playing: true }), mount);
  };
}

/** Real screen lifecycle fixture: only the production screen may publish bounds. */
export function roomCodeScreenFixture(gameId = 'tabao-rush', showsJoinAddress: (view: unknown) => boolean = () => false) {
  const mount = document.createElement('div'); document.body.append(mount);
  const displays = sessionDisplayStore(), registration = contentBoundsRegistration();
  // Match HostGameScreen: preparation is unknown until the screen publishes bounds.
  registration.activate();
  let phase = 'pick';
  let mounted: () => void = () => undefined;
  const ready = new Promise<void>(resolve => { mounted = resolve; });
  function MountedCode() {
    const [, invalidate] = useState(0);
    useEffect(() => {
      // RoomCode's resize subscription is now mounted. Flush its queued layout
      // before the later game listener, reproducing the shell's old-scale read.
      window.addEventListener('resize', () => { flushSync(() => { invalidate(value => value + 1); }); });
      mounted();
    }, []);
    return h(RoomCode, {displays, codeGroups: ['ABCD', 'EFGH'], joinLink: 'http://127.0.0.1:6740/play', playing: true});
  }
  const show = (next: string) => {
    phase = next;
    if (!mount.isConnected) document.body.append(mount);
    document.documentElement.style.setProperty('--screen-scale', String(Math.min(innerWidth / 1920, innerHeight / 1080)));
    displays.publish({gameId, Screen: Object.assign(() => null, { showsJoinAddress }), view: {phase}});
    render(h(MountedCode, {}), mount);
  };
  window.addEventListener('resize', () => { show(phase); });
  return {show, ready, contentBounds: (provider: ContentBounds | null) => { registration.register(provider, roomCodeScreenKey({phase})); }};
}
