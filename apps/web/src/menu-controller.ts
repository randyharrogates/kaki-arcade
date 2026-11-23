import { standardController as completeController, phoneLayout } from '@kaki/platform/layout';
import { MENU_CONTINUE } from './menu-continue';
import { fieldSummary } from './game-setup';
import { TEAM_LABELS } from '@kaki/platform';
import type { LayoutOutput } from '@kaki/controller-kit';
import type { Layout } from '@kaki/platform/phone-placement-types';
import type { PhoneView } from './phone';

/** Public TV menus alone retain portrait controls; gameplay uses the rotate prompt. */
const standardController = (layout: Layout): Layout => completeController({ ...layout, portraitRemote: true });

/** PLAT-030 / CTRL-001: console inputs never enter a game's input stream. */
export const menuLayout: Layout = standardController({ revision: 0, controls: [
  { kind: 'stick', id: 'console-menu-stick' },
  { kind: 'button', id: 'console-menu-choose', button: 'face-right', label: 'Choose' },
  { kind: 'button', id: 'console-menu-back', button: 'face-bottom', label: 'Back' },
] });
/** RZ-032 / D-355: use the registered game action, retaining gameplay pause. */
export function scoreboardRemote(view: PhoneView): boolean {
  const control = MENU_CONTINUE[view.picker?.game?.id ?? ''];
  return view.phase === 'playing' && !!control && !!view.gameLayout?.controls.some(c => c.id === control);
}
export function menuScreen(view: PhoneView): boolean {
  // D-454: join, removal, connection failure, rejoin, rename and disconnected
  // lobby screens have no active seat to control.
  if (!view.connected || view.seat === null) return false;
  if (view.renaming) return false;
  if (view.phase === 'paused' || view.phase === 'results') return true;
  if (view.teamSetup?.screen === 'teams') return true;
  if (view.phase === 'playing' && view.leader && scoreboardRemote(view)) return true;
  if (view.settings) return true;
  return view.phase === 'lobby';
}
export const menuLayoutFor: (layout: Layout | null | undefined) => Layout = () => menuLayout;
export function menuKey(output: LayoutOutput, previous: string | null = null): string | null {
  if (output.control === 'console-menu-stick' && output.phase === 'change' && typeof output.value === 'object') {
    const { x, y } = output.value;
    const magnitude = Math.hypot(x, y);
    if (magnitude < (previous ? 0.35 : 0.5)) return null;
    // Keep the latched axis within ten degrees either side of a diagonal.
    const angle = Math.atan2(Math.abs(y), Math.abs(x)) * 180 / Math.PI;
    if (angle >= 35 && angle <= 55) return previous;
    const next = angle < 35 ? x > 0 ? 'ArrowRight' : 'ArrowLeft' : y > 0 ? 'ArrowDown' : 'ArrowUp';
    return next !== previous && magnitude < 0.5 ? null : next;
  }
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

/** The route's real dispatch seam: authorise before any focused handler sees a key. */
export function dispatchMenuKey(key: string, leader: boolean, paused: boolean, waiting: boolean,
  active: { getAttribute(name: string): string | null } | null, dispatch: () => void): boolean {
  if (!paused && !leader || !menuAllowed(key, leader, waiting, active?.getAttribute('data-leader-only') === 'true', active?.getAttribute('data-resume') === 'true')) return false;
  dispatch();
  return true;
}

/** PLAT-022 / D-377: only the scoreboard's waiting audience gets this play heading. */
export function gameplayWatchHeading(view: PhoneView): string | undefined {
  if (view.leader || view.phase !== 'playing') return undefined;
  // The explicit header survives delivery's audience filtering of Continue.
  const heading = view.gameLayout?.controls.find(c => c.id === 'header-heading' && c.kind === 'text');
  return heading?.kind === 'text' ? heading.text : scoreboardRemote(view) ? 'Watch the TV' : undefined;
}

/** Shared by the route and non-DOM gameplay-layout checks. */
export function controllerLayout(view: PhoneView): Layout | null | undefined {
  if (!menuScreen(view)) {
    const layout = view.gameLayout;
    if (!layout) return layout;
    return phoneLayout(layout, { leader: view.leader });
  }
  const complete = (layout: Layout) => phoneLayout({ ...layout, portraitRemote: view.phase === 'lobby' || view.phase === 'paused' }, { leader: view.leader });
  if (view.phase === 'lobby' && view.picker?.screen === 'starting') return complete({ revision: 0, controls: [] });
  if (!view.leader && view.phase !== 'paused' && view.teamSetup?.screen !== 'teams') return complete({ revision: 0, controls: [] });
  if (!view.leader && view.teamSetup?.screen === 'teams') return complete({ revision: 0, controls: [{ kind: 'stick', id: 'console-menu-stick' }] });
  if (view.phase === 'lobby' && view.picker?.screen === 'lobby' && !view.settings && !view.teamSetup) return complete({ revision: 0, controls: [{ kind: 'button', id: 'console-menu-choose', button: 'face-right', label: 'Choose' }] });
  return complete(menuLayout);
}

/** D-355: a single status accompanies the controller, never a phone picker. */
export function selectionStatus(view: PhoneView): string | null {
  if (view.phase !== 'lobby') return null;
  if (view.picker?.screen === 'starting') return `Starting ${view.picker.game?.name ?? 'the game'}`;
  const setup = view.teamSetup;
  if (!setup && view.picker?.screen === 'lobby') return [view.state === 'lobby' ? view.notice : '', view.title, view.detail].filter(Boolean).join(' · ');
  if (setup?.screen === 'teams') {
    // PLAT-025: the TV keeps the full explanation; the phone names the refusal first.
    if (setup.notice) return phoneTeamNotice(setup.notice);
    return `${view.leader ? 'You’re the leader · ' : ''}${TEAM_LABELS[setup.players.find(p => p.seat === view.seat)?.team ?? 0]} · Stick to move`;
  }
  if (setup?.screen !== 'choice') return null;
  if (!view.leader) return `${view.picker?.leaderName ?? view.roomLeaderName ?? 'The leader'} chooses`;
  const fields = setup.settings?.fields ?? [];
  const row = setup.focus?.row ?? 0;
  const field = fields[row];
  if (field?.kind === 'multi' && setup.focus?.option !== undefined && setup.focus.option !== null) return '← → tab · ↑ ↓ move · ○ toggle · × back';
  return field ? `${field.label}: ${fieldSummary(field)}` : setup.teamsOffered && row === fields.length ? `Teams ${setup.enabled ? 'on' : 'off'}` : 'Circle to start';
}

/** CTRL-001 / PLAT-025: keep team refusals meaningful inside the compact bar. */
export function phoneTeamNotice(notice: string): string {
  const empty = /(?:can't leave )?(Red|Blue|Green|Yellow)(?:: it)? needs at least one player\.?$/.exec(notice);
  if (empty) return `${empty[1] ?? ''} needs a player`;
  const full = /Teams hold up to (\d+)\./.exec(notice);
  if (full) return `Team limit: ${full[1] ?? ''}`;
  return notice;
}
