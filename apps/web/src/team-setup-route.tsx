import { LOCAL_CONNECTION } from './local-player';
import { TVSelectionFocus } from './TVSelectionFocus';
import { TEAM_KEYS, TEAM_LABELS } from '@kaki/platform';
import { TEAM_THEMES } from '@kaki/ui';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { arc, duration, easing, reducedMotion, space } from '@kaki/ui';
import type { RoomState } from '@kaki/platform';
import type { TeamSetupView } from './team-setup';
import { namePresentation } from './seat-text';
import './team-setup.css';
import { Icon } from './icons';
export function teamMoveFrames(dx: number, dy: number, changedTeam: boolean) {
  const motion = arc({ x: dx, y: dy }, { x: 0, y: 0 }, { height: space[34] });
  return changedTeam
    ? motion.keyframes.map(frame => ({ ...frame, transform: `translate(${String(dx)}px, ${String(dy)}px) ${String(frame.transform)}` }))
    : [{ transform: `translate(${String(dx)}px, ${String(dy)}px)` }, { transform: 'translate(0px, 0px)' }];
}
let nameCanvas: HTMLCanvasElement | undefined;

function TeamName({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let active = true;
    const fit = () => {
      if (!active) return;
      nameCanvas ??= document.createElement('canvas');
      const context = nameCanvas.getContext('2d');
      if (!context) return;
      const font = getComputedStyle(el).fontFamily;
      const measure = (text: string, size: number) => { context.font = `${String(size)}px ${font}`; return context.measureText(text).width; };
      const fitted = namePresentation(name, el.clientWidth, measure, true);
      // Measure one line; the full name remains available to pointer and assistive users.
      el.textContent = fitted.lines.join('');
      el.style.fontSize = `${String(fitted.size)}px`;
    };
    fit(); const observer = new ResizeObserver(fit); observer.observe(el); void document.fonts.ready.then(fit);
    return () => { active = false; observer.disconnect(); };
  }, [name]);
  return <span class="team-player-name" ref={ref} title={name} aria-label={name}>{name}</span>;
}
/** PLAT-025 / D-353: the TV names the automatic team count and the player count. */
export const teamHeader = (game: string, teams: number, players: number): string => `${game} · ${String(teams)} teams · ${String(players)} ${players === 1 ? 'player' : 'players'}`;

export function TeamSetup({ setup, room, game, start, move, localDevice = 'keyboard' }: { localDevice?: 'keyboard' | 'controller'; setup: TeamSetupView; room: RoomState; game: string; start: () => void; move?: (id: string) => void }) {
  const nodes = useRef(new Map<string, HTMLElement>());
  const before = useRef(new Map<string, DOMRect>());
  const previousTeams = useRef(new Map<string, number | undefined>());
  const animations = useRef(new Map<string, Animation>());
  // Measure the painted positions before Preact moves keyed players to their new grid cells.
  for (const [id, el] of nodes.current) before.current.set(id, el.getBoundingClientRect());
  useLayoutEffect(() => {
    for (const [id, el] of nodes.current) {
      const from = before.current.get(id);
      animations.current.get(id)?.cancel();
      const to = el.getBoundingClientRect();
      if (from && (from.left !== to.left || from.top !== to.top)) {
        const scale = to.width;
        const width = el.offsetWidth;
        const dx = (from.left - to.left) * width / scale, dy = (from.top - to.top) * width / scale;
        const changedTeam = previousTeams.current.get(id) !== setup.players.find(p => p.id === id)?.team;
        const frames = teamMoveFrames(dx, dy, changedTeam);
        if (!setup.direct && !reducedMotion()) {
          el.style.zIndex = changedTeam ? '3' : '2';
          const animation = el.animate(frames, { duration: duration.base, easing: easing.inOut, fill: 'none' });
          animations.current.set(id, animation);
          animation.onfinish = animation.oncancel = () => {
            if (animations.current.get(id) === animation) { el.style.zIndex = ''; animations.current.delete(id); }
          };
        }
      }
    }
    previousTeams.current = new Map(setup.players.map(p => [p.id, p.team]));
  }, [setup]);
  useLayoutEffect(() => () => { for (const a of animations.current.values()) a.cancel(); }, []);
  const count = setup.teamCount ?? 2;
  const rows = (teams: number[]) => Math.max(1, ...teams.map(team => setup.players.filter(p => p.team === team).length));
  const upperRows = rows([0, 1]), lowerRows = rows([2, 3]);
  const lowerHeader = upperRows + 3;

  const keyboard = localDevice === 'keyboard' && room.players.some(p => p.seat === room.leader && p.connectionId === LOCAL_CONNECTION);
  const leader = room.players.find(p => p.seat === room.leader)?.name ?? 'The leader';
  return <main class="screen team-screen" aria-label="Team setup">
    <TVSelectionFocus revision={setup.revision} direct={setup.direct}/>
    <header><h1>Pick a side</h1><p>{teamHeader(game, count, setup.players.length)}</p></header>
    <section class={`team-field ${count > 2 ? "team-quadrants" : ""}`} aria-label="Teams" style={count > 2 ? { gridTemplateRows: `var(--ka-space-89) repeat(${String(upperRows)}, minmax(var(--ka-space-55), 1fr)) var(--ka-space-89) var(--ka-space-89) repeat(${String(lowerRows)}, minmax(var(--ka-space-55), 1fr))`, '--team-row-gap': `var(--ka-space-${upperRows + lowerRows > 6 ? '5' : '13'})` } : undefined}>
      {count > 2 && <>{TEAM_KEYS.map((key, team) => <section key={key} class="ka-panel team-quadrant" data-empty={team >= count} style={{ "--team-colour": team < count ? `var(--ka-${TEAM_THEMES[key].token})` : "transparent", gridColumn: team % 2 + 1, gridRow: team < 2 ? `1 / ${String(upperRows + 2)}` : `${String(lowerHeader)} / ${String(lowerHeader + lowerRows + 1)}` }}><h2>{team < count ? <><span class="team-swatch"/> {TEAM_LABELS[team]} · {setup.players.filter(p => p.team === team).length}</> : "No fourth team · 3 teams"}</h2></section>)}<div class="ka-panel team-unassigned" style={{ gridRow: upperRows + 2 }}>Unassigned · {setup.players.filter(p => p.team === undefined).length}<span>Everyone has a team</span></div></>}
      {count === 2 && <>
      <div class="team-half team-red"/><div class="team-half team-blue"/>
      <h2 class="team-label team-red-label">Red · {setup.players.filter(p => p.team === 0).length}</h2>
      <h2 class="team-label team-blue-label">Blue · {setup.players.filter(p => p.team === 1).length}</h2>
      <div class="team-line"/></>}
      {setup.players.map(p => <div key={p.id} ref={el => { if (el) nodes.current.set(p.id, el); else nodes.current.delete(p.id); }} class="team-player ka-panel" role="button" tabIndex={0} onClick={() => { move?.(p.id); }} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); move?.(p.id); } }} data-team={p.team} data-seat={p.seat} data-focused={setup.markerFocus === p.id} data-held={setup.markerFocus === p.id && setup.markerHeld}
        style={{ "--marker-colour": `var(--ka-seat-${String(p.seat)})`, gridColumn: (p.team ?? 0) % 2 + 1, gridRow: setup.players.filter(other => other.team === p.team && other.seat <= p.seat).length + (count > 2 && (p.team ?? 0) > 1 ? lowerHeader : 1) }}>
        <span class="seat-number" style={{ backgroundColor: `var(--ka-seat-${String(p.seat)})` }}>{p.seat}</span><TeamName name={p.name}/>{p.seat === room.leader && <span class="team-leader"><Icon kind="leader"/> Leader</span>}
      </div>)}
    </section>
    <footer><p role="status">{setup.error ?? (keyboard ? 'Arrows: select / move · Enter: pick / drop / Start · Esc: drop / back' : `Stick: move · ${leader}: D-pad selects player · ○ pick / drop / Start · × back`)}</p><button data-focused={!setup.markerFocus} class="ka-panel ka-pressable picker-primary" onClick={start} disabled={setup.players.length < 2}>Start</button></footer>
  </main>;
}
/** Text and the stronger border share the same motion timing. */
export function TeamsToggle({ enabled, toggle, locked = false, reason }: { enabled: boolean; toggle: () => void; locked?: boolean; reason?: string | null }) {
  return <><button class="ka-panel ka-pressable phone-teams-choice" aria-label="Teams" disabled={locked} aria-pressed={enabled} onClick={toggle}>
    <span class="phone-teams-state" data-visible={!enabled} aria-hidden="true">Teams off</span>
    <span class="phone-teams-state" data-visible={enabled} aria-hidden="true">Teams on ✓</span>
  </button>{locked && reason && <span>{reason}</span>}</>;
}
