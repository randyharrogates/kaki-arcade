import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import type { ContentBoundsProps, Sound } from '@kaki/platform';
import { clientRectToBoard, colourTokenVar } from '@kaki/ui';
import { basePoints, streakBonus } from '../src/points';
import type { TerrainView } from '../src/view-types';
import { chairs, stageSize, tableArt } from './assets';
import { playTableAudio } from './sound';
import './table.css';

type Player = TerrainView['players'][number];
type Clue = TerrainView['clues'][number];
type Props = ContentBoundsProps & {
  width: number;
  height: number;
  view: TerrainView;
  sound?: Sound | undefined;
  soundHistory?: { previous: unknown } | undefined;
};

// Use the approved four-seat positions first. For a larger initial group, seat
// the guests clockwise. Keep every remaining person in place when one leaves.
const startPlaces: readonly (readonly number[])[] = [
  [], [0], [0, 3], [0, 3, 7], [0, 3, 4, 7], [0, 1, 3, 4, 7],
  [0, 1, 2, 3, 4, 7], [0, 1, 2, 3, 4, 5, 7], [0, 1, 2, 3, 4, 5, 6, 7],
];
export function assignPlaces(players: readonly Player[], previous: ReadonlyMap<string, number>) {
  const assigned = new Map<string, number>();
  for (const p of players) {
    const place = previous.get(p.id);
    if (place !== undefined) assigned.set(p.id, place);
  }
  const used = new Set(assigned.values());
  const order = [...(startPlaces[players.length] ?? []), ...chairs.keys()];
  for (const p of players) {
    if (assigned.has(p.id)) continue;
    const place = order.find(index => !used.has(index));
    if (place !== undefined) { assigned.set(p.id, place); used.add(place); }
  }
  return assigned;
}

const horizontal = (x: number) => `${String(100 * x / stageSize.width)}%`;
const vertical = (y: number) => `${String(100 * y / stageSize.height)}%`;

function plaqueAnchor(place: number) {
  const chair = chairs[place];
  if (!chair) return undefined;
  // Put back-row plaques on the rail above the deal and keep the side
  // plaques outside it, including two-line names on a full table.
  const side = place === 0 || place === 7 ? -28 : place === 3 || place === 4 ? 28 : 0;
  const rise = place === 1 || place === 2 ? 53 : 0;
  return { x: horizontal(chair.x + side), y: vertical(chair.y - rise) };
}

function Guest({ player, place, setter, phase }: { player: Player; place: number; setter: boolean; phase: TerrainView['phase'] }) {
  const chair = chairs[place];
  const anchor = plaqueAnchor(place);
  if (!chair || !anchor) return null;
  const publicAnswers = phase === 'answers' || phase === 'reveal' || phase === 'over';
  const label = setter ? 'Setter' : publicAnswers ? (player.answer?.length ? player.answer : 'No guess') :
    phase === 'forfeit' ? 'Round over' : player.locked ? '✓ Locked' : phase === 'clue' ? 'Listening' : 'Thinking';
  const settled = phase === 'reveal' || phase === 'forfeit' || phase === 'over';
  const missedTarget = player.belowTargetPoints ?? 0;
  const award = player.awarded + missedTarget;
  const reasons: string[] = [];
  if (settled) {
    if (missedTarget) {
      const misses = missedTarget / basePoints;
      reasons.push(`${String(misses)} low ${misses === 1 ? 'clue' : 'clues'}`);
    }
    if (setter && player.awarded) {
      const misses = player.awarded / basePoints;
      reasons.push(`${String(misses)} ${misses === 1 ? 'miss' : 'misses'}`);
    } else if (player.awarded) {
      reasons.push('Correct');
      if (player.awarded > basePoints) reasons.push(`+${String(streakBonus)} streak`);
    }
  }
  return <>
    <div class="tt-guest" aria-hidden="true" style={{
      left: horizontal(chair.left), top: vertical(chair.top), width: horizontal(chair.width), height: vertical(chair.height),
    }}>
      <img src={chair.picture} alt=""/>
      <i style={{ backgroundColor: colourTokenVar(player.colour), maskImage: `url("${chair.cloth}")` }}/>
    </div>
    <div class="tt-player" data-locked={player.locked || undefined} data-winner={settled && award > 0 || undefined}
      style={{ left: anchor.x, top: anchor.y }} data-long-name={player.name.length > 10 || undefined}>
      <div class="tt-name"><small style={{ backgroundColor: colourTokenVar(player.colour) }}>{player.seat}</small><b title={player.name}>{player.name}</b></div>
      <div key={publicAnswers && !setter ? 'public' : player.locked ? 'tile' : 'waiting'} class="tt-player-state"
        data-face={publicAnswers && !setter || undefined}>{label}</div>
      {settled && <div class="tt-award">
        <b class="tt-point">{player.belowTargetPoints === null ? `Score ${String(player.score)}` : `+${String(award)}`}</b>
        <span>{reasons.join(' · ') || (phase === 'forfeit' ? 'Round forfeited' : setter ? 'No missed guesses' : 'No correct guess')}</span>
      </div>}
    </div>
  </>;
}

function Microphone({ place }: { place: number | undefined }) {
  const anchor = place === undefined ? undefined : plaqueAnchor(place);
  if (!anchor) return null;
  return <svg aria-hidden="true" class="tt-mic" style={{ left: anchor.x, top: anchor.y }} viewBox="0 0 24 24">
    <rect x="8" y="1" width="8" height="14" rx="4"/>
    <path d="M4 9h2v2a6 6 0 0 0 12 0V9h2v2a8 8 0 0 1-7 8v2h4v2H7v-2h4v-2a8 8 0 0 1-7-8z"/>
  </svg>;
}

function Clock({ seconds, total }: { seconds: number; total: number }) {
  const duration = Math.max(0, seconds);
  const stamp = `${String(Math.floor(duration / 60))}:${String(duration % 60).padStart(2, '0')}`;
  return <div class="tt-stopwatch" role="timer" aria-label={`${stamp} remaining`} data-urgent={duration <= 10 || undefined}>
    <svg viewBox="0 0 128 128" aria-hidden="true">
      <circle class="tt-clock-track" cx="64" cy="64" r="56" />
      <circle class="tt-clock-remaining" cx="64" cy="64" r="56" pathLength="100" stroke-dasharray={`${String(100 * Math.min(1, duration / total))} 100`} transform="rotate(-90 64 64)"/>
      <circle class="tt-clock-ticks" cx="64" cy="64" r="47" pathLength="120" stroke-dasharray="1 4"/>
    </svg><time>{stamp}</time>
    {duration > 0 && duration <= 10 && <strong class="tt-clock-warning">Time nearly up</strong>}
  </div>;
}

function Card({ clue, index, target }: { clue: Clue; index: number; target: number }) {
  const qualified = clue.score !== null && clue.score >= target;
  return <div class="tt-card" data-hit={qualified || undefined}>
    <small>Clue {index + 1}</small><b>{clue.text}</b>
    <strong aria-label={clue.score === null ? 'Scoring' : `Similarity ${String(clue.score)}`}>{clue.score ?? '…'}</strong>
  </div>;
}

function Similarity({ clue, target }: { clue: Clue; target: number }) {
  if (clue.score === null) return null;
  return <div class="tt-similarity" role="img" aria-label={`Clue similarity ${String(clue.score)} out of 100. Target ${String(target)}.`}>
    <span>Similarity <b>{clue.score}</b> / 100 · Target <b>{target}</b></span>
    <div class="tt-scale" aria-hidden="true">
      <i style={{ width: `${String(clue.score)}%` }}/>
      <b style={{ left: `${String(target)}%` }}/>
    </div>
  </div>;
}

function phaseText(view: TerrainView, setter?: Player) {
  switch (view.phase) {
    case 'clue': return `${setter?.name ?? 'The setter'} is giving clues`;
    case 'guess': return view.clues.at(-1)?.score === null ? 'Scoring the clue' : 'Target reached · Guess now';
    case 'answers': return 'Guesses revealed';
    case 'forfeit': return 'Round forfeited';
    case 'over': return 'Match complete';
    case 'reveal': return 'The secret word';
  }
}

function ruleText(phase: TerrainView['phase'], target: number) {
  if (phase === 'clue') return `1–3 words per clue · Stay silent · Reach ${String(target)} in 90s or forfeit · Below target: others +100 each`;
  if (phase === 'guess') return 'Stay silent · One guess each · Correct +100 · Streak +50 · Setter +100 per miss';
  return 'Correct +100 · Streak +50 · Setter +100 per miss';
}

export function TerrainScreen({ view, width, height, sound, soundHistory, contentBounds }: Props) {
  const board = useRef<HTMLDivElement>(null);
  const ledger = useRef<HTMLOListElement>(null);
  const localAudioHistory = useRef<TerrainView | null>(null);
  const assigned = useRef(new Map<string, number>());
  const places = assignPlaces(view.players, assigned.current);
  assigned.current = places;
  useEffect(() => {
    if (!sound) return;
    const previous = soundHistory ? soundHistory.previous as TerrainView | null : localAudioHistory.current;
    playTableAudio(previous, view, sound);
    localAudioHistory.current = view;
    if (soundHistory) soundHistory.previous = view;
  }, [view, sound, soundHistory]);
  useLayoutEffect(() => {
    contentBounds?.(() => [...board.current?.querySelectorAll('.tt-brand,.tt-stopwatch,.tt-player,.tt-centre,.tt-history,.tt-rules') ?? []]
      .map(e => clientRectToBoard(e.getBoundingClientRect(), width, height)));
    return () => contentBounds?.(null);
  }, [contentBounds, width, height, view.round, view.phase, view.players.length, view.clues.length]);

  const setter = view.players.find(p => p.id === view.setterId);
  const timed = view.phase === 'clue' || view.phase === 'guess';
  const secretShown = view.secret !== undefined;
  const firstDealt = Math.max(0, view.clues.length - 3);
  // At reveal the answer occupies the felt; the complete history stays below.
  const archive = view.clues.slice(0, secretShown ? view.clues.length : firstDealt);
  // A host at the television never needs a mouse. When the ledger exceeds
  // the available rows, rotate through its pages; the active deal stays put.
  const page = Math.floor(view.tick / 240);
  useLayoutEffect(() => {
    const list = ledger.current;
    if (!list || list.clientHeight <= 0) return;
    const pageCount = Math.ceil(list.scrollHeight / list.clientHeight);
    list.scrollTop = (page % Math.max(1, pageCount)) * list.clientHeight;
  }, [page, archive.length, width, height]);
  const latestClue = view.clues.at(-1);
  let summary = view.phase === 'clue' ? `Target similarity · ${String(view.target)}` : '';
  if (view.phase === 'guess') summary = `${String(view.players.filter(p => p.locked && p.id !== view.setterId).length)} of ${String(Math.max(0,view.players.length-1))} guesses locked in`;
  if (view.phase === 'forfeit') summary = 'Target missed · Guessing skipped';
  if (view.phase === 'clue' && latestClue && latestClue.score !== null && latestClue.score < view.target) summary = 'Below target · Other players +100 each';

  return <section ref={board} class="tt-screen" data-theme="peek-poker" aria-label="Turing Terrain" style={{ width: `${String(width)}px`, height: `${String(height)}px` }}>
    <div class="tt-stage-space">
      <div class="tt-stage" style={{ backgroundImage: `url("${tableArt}")` }}>
        <header class="tt-brand"><h1>Turing Terrain</h1><p>Round {view.round} / {view.rounds} · Target {view.target}</p></header>
        {timed && <Clock seconds={Math.ceil(view.ticksRemaining / 60)} total={view.phase === 'clue' ? 90 : 45}/>}
        {view.players.map(p => <Guest key={p.id} player={p} place={places.get(p.id) ?? p.seat-1} setter={p.id === view.setterId} phase={view.phase}/>)}
        <Microphone place={places.get(view.setterId)}/>
        <section class="tt-centre" data-settled={secretShown || undefined}>
          <h2>{phaseText(view, setter)}</h2>
          {secretShown ? <strong class="tt-secret" key={view.round}>{view.secret}</strong>
            : <div class="tt-deal">{view.clues.slice(firstDealt).map((clue,i) => <Card key={`${String(view.round)}-${String(i+firstDealt)}`} clue={clue} index={i+firstDealt} target={view.target}/>)}</div>}
          {latestClue && <Similarity clue={latestClue} target={view.target}/>}
          {summary && <p>{summary}</p>}
        </section>
      </div>
    </div>
    {archive.length > 0 && <ol ref={ledger} class="tt-history" aria-label="Earlier clues" tabIndex={0}>
      {archive.map((clue,i) => <li key={`${String(view.round)}-${String(i)}`} data-hit={clue.score !== null && clue.score >= view.target || undefined}>
        <small>{i+1}</small><span>{clue.text}</span><b>{clue.score ?? '…'}</b></li>)}
    </ol>}
    <footer class="tt-rules">{ruleText(view.phase,view.target)}</footer>
  </section>;
}
