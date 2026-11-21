import type { LayoutOutput } from '@kaki/controller-kit';
import type { Layout } from '@kaki/platform/phone-placement-types';
import type { PhoneView } from './phone';

/** PLAT-030 / CTRL-001: console inputs never enter a game's input stream. */
export const menuLayout: Layout = { revision: 0, controls: [
  { kind: 'dpad', id: 'console-menu-pad' },
  { kind: 'button', id: 'console-menu-choose', button: 'face-right', label: 'Choose' },
  { kind: 'button', id: 'console-menu-back', button: 'face-bottom', label: 'Back' },
] };
export function menuScreen(view: PhoneView): boolean {
  if (!view.connected || view.seat === null) return false;
  if (view.phase === 'paused' || view.phase === 'results') return true;
  if (view.renaming) return false;
  if (view.settings) return !view.leader;
  return !view.leader && view.phase === 'lobby' && (view.picker?.screen === 'picker' || view.picker?.screen === 'start') && view.teamSetup?.screen !== 'teams';
}
export function menuKey(output: LayoutOutput): string | null {
  if (output.phase !== 'press') return null;
  if (output.control === 'console-menu-choose') return 'Enter';
  if (output.control === 'console-menu-back') return 'Escape';
  if (output.control === 'console-menu-pad' && typeof output.value === 'string') return ({ up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as Record<string, string>)[output.value] ?? null;
  return null;
}

/** PLAT-023 / PLAT-035: identity stays attached through DOM activation. */
export function menuAllowed(key: string, leader: boolean, waiting: boolean, leaderOnly: boolean, resume: boolean): boolean {
  return leader || !(key === 'Enter' && leaderOnly || waiting && (key === 'Escape' || key === 'Enter' && resume));
}
