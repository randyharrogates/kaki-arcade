import { hostResultsKey } from './host-keyboard';
import { TEAM_KEYS } from '@kaki/platform';
import { TEAM_THEMES } from '@kaki/ui';
import { gameMetas } from './game-registry';
import { ChoiceShape } from './choice-shape';
import type { RoomState } from '@kaki/platform';
import type { SessionDisplay } from './session-adapter';
import { useLayoutEffect, useRef } from 'preact/hooks';
// D-131: line-box overshoot is allowed inside the headline's free paint space.
export function headlineInkFits(lines: readonly { text: string; baseline: number; left?: number }[],
  bounds: { top: number; bottom: number; left: number; right: number },
  measure: (text: string) => Pick<TextMetrics, 'actualBoundingBoxAscent' | 'actualBoundingBoxDescent' | 'actualBoundingBoxLeft' | 'actualBoundingBoxRight'>): boolean {
  return lines.every(line => {
    const ink = measure(line.text);
    return line.baseline - ink.actualBoundingBoxAscent >= bounds.top &&
      line.baseline + ink.actualBoundingBoxDescent <= bounds.bottom &&
      (line.left ?? 0) - ink.actualBoundingBoxLeft >= bounds.left && (line.left ?? 0) + ink.actualBoundingBoxRight <= bounds.right;
  });
}
function paintedHeadlineFits(element: HTMLHeadingElement, scale: number, context: CanvasRenderingContext2D | null): boolean {
  if (!context) return false;
  const style = getComputedStyle(element);
  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const text = element.textContent;
  const rect = element.getBoundingClientRect();
  const column = element.parentElement;
  const chip = element.previousElementSibling?.getBoundingClientRect();
  const badges = element.nextElementSibling?.getBoundingClientRect();
  if (!column || !chip || !badges) return false;
  const screen = column.closest('.screen');
  if (!screen || !element.firstChild) return false;
  const edges = screen.getBoundingClientRect();
  const gap = parseFloat(style.getPropertyValue('--ka-space-5'));
  const margin = parseFloat(style.getPropertyValue('--ka-space-34'));
  const columnEdges = column.getBoundingClientRect();
  const free = { top: (chip.bottom - rect.top) / scale + gap,
    bottom: (badges.top - rect.top) / scale - gap,
    left: (Math.max(edges.left, columnEdges.left - margin * scale) - rect.left) / scale,
    right: (Math.min(edges.right, columnEdges.right + margin * scale) - rect.left) / scale };
  // The paint boundary and acceptance boundary are identical, including side bearings.
  element.style.clipPath = `inset(${String(free.top)}px ${String(rect.width / scale - free.right)}px ${String(rect.height / scale - free.bottom)}px ${String(free.left)}px)`;
  const lines: { text: string; baseline: number; left?: number }[] = [];
  const range = document.createRange();
  // The usual co-op headline is one line. Read its range once instead of once
  // per grapheme; keep the existing fallback-font/wrapped-line path below.
  range.setStart(element.firstChild, 0);
  range.setEnd(element.firstChild, text.length);
  const whole = [...range.getClientRects()].filter(box => box.width > 0);
  const box = whole[0];
  if (whole.length === 1 && box && /^[\x20-\x7e]*$/.test(text)) {
    const metrics = context.measureText(text);
    return headlineInkFits([{ text, left: (box.left - rect.left) / scale,
      baseline: (box.bottom - rect.top) / scale - metrics.fontBoundingBoxDescent }], free, () => metrics);
  }
  let lineTop = -Infinity;
  for (const { segment, index } of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)) {
    range.setStart(element.firstChild, index);
    range.setEnd(element.firstChild, index + segment.length);
    const boxes = [...range.getClientRects()];
    const box = boxes.find(box => box.width > 0);
    if (!box) continue;
    const previous = lines.at(-1);
    if (previous && Math.abs(box.top - lineTop) < scale) {
      previous.text += segment;
      previous.left = Math.min(previous.left ?? Infinity, (box.left - rect.left) / scale);
    } else {
      // Range text rects use the font bounding box (including fallback fonts).
      // Its bottom minus the canvas font descent gives the unmodified DOM baseline.
      const metrics = context.measureText(segment);
      lines.push({ text: segment, left: (box.left - rect.left) / scale,
        baseline: (box.bottom - rect.top) / scale - metrics.fontBoundingBoxDescent });
      lineTop = box.top;
    }
  }
  return headlineInkFits(lines, free, value => context.measureText(value));
}
/** RZ-016: a place the game reports for more than one row is shared ("=1"); the game owns the ranking. */
function placeLabel(row: { place: number }, peers: readonly { place: number }[]): string {
  return `${peers.filter(peer => peer.place === row.place).length > 1 ? '=' : ''}${String(row.place)}`;
}
/** PERF-001: every input that changes the headline's available column space. */
export function headlineFitKey(text: string, keyboard: boolean, badges: number, scoreLength: number): string {
  return JSON.stringify([typeof innerWidth === 'number' ? innerWidth : 0, typeof innerHeight === 'number' ? innerHeight : 0, keyboard, badges, scoreLength, text]);
}
const starHeadlines = ['No stars this time', 'One star', 'Two stars', 'Three stars!'];
export function Results({ session, room, back, again, keyboard, active = true, prewarmed = false }: { prewarmed?: boolean; active?: boolean; session: SessionDisplay; room: RoomState; back: () => void; again: () => void; keyboard: boolean }) {
  useLayoutEffect(() => {
    if (!active) return;
    const key = (event: KeyboardEvent): void => {
      hostResultsKey(event, again, back);
    };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); };
  }, [back, again, active]);
  const players = [...(session.results?.players ?? [])].sort((a, b) => a.place - b.place);
  const coop = session.results?.mode === 'coop';
  const extras = session.results?.extras;
  const rawStars = extras && typeof extras === 'object' && !Array.isArray(extras) ? extras.stars : undefined;
  const stars = typeof rawStars === 'number' && Number.isInteger(rawStars) && rawStars >= 0 && rawStars <= 3 ? rawStars : undefined;
  const kitchen = session.gameId === 'tabao-rush';
  const coopRole = kitchen ? 'Cooks' : 'Movers';
  const summaryDetail = !kitchen && coop && extras && typeof extras === 'object' && !Array.isArray(extras) && typeof extras.detail === 'string' ? extras.detail : '';
  const coopHeadline = kitchen ? (stars === undefined ? 'Kitchen closed' : starHeadlines[stars] ?? 'Kitchen closed') : 'Job report';
  const winner = players[0];
  const winners = players.filter(player => player.place === winner?.place);
  const seat = (id: string) => room.players.find(p => `seat-${String(p.seat)}` === id);
  const badge = (id: string) => { const p = seat(id); return <span class="seat-number" style={{ backgroundColor: `var(--ka-seat-${String(p?.seat ?? 1)})` }}>{p?.seat}</span>; };
  const name = (id: string) => seat(id)?.name ?? id;
  const playerHeadline = winners.length === 1 && winner ? `${name(winner.id)} wins!`
    : winners.length === 2 ? `${winners.map(player => name(player.id)).join(' and ')} share first`
    : winners.length > 2 ? `${String(winners.length)} players share first` : 'Match complete';
  const teams = session.results?.mode === 'teams' ? [...(session.results.teams ?? [])].sort((a, b) => a.place - b.place || a.team - b.team) : [];
  const teamTheme = (team: number) => TEAM_THEMES[TEAM_KEYS[team] ?? 'red'];
  const teamName = (team: number) => teamTheme(team).label;
  const winningTeams = teams.filter(team => team.place === teams[0]?.place);
  const headline = coop ? coopHeadline : teams.length ? winningTeams.length === 1 ? `${teamName(winningTeams[0]?.team ?? 0)} wins!` : winningTeams.length > 2 ? `${String(winningTeams.length)} teams share first` : `${winningTeams.map(team => teamName(team.team)).join(' and ')} share first` : playerHeadline;
  const fallbackHeadline = coop || teams.length ? headline : winners.length === 1 && winner
    ? `Player ${String(seat(winner.id)?.seat ?? winner.id.replace('seat-', ''))} wins!`
    : winners.length > 1 ? `${String(winners.length)} players share first` : headline;
  const summary = coop ? session.results : teams[0] ?? winner;
  const badgePlayers = coop ? players : winners;
  const score = summary?.score;
  const scoreLine = score === undefined ? '' : `${score.toLocaleString('en-GB')} ${score === 1 ? 'point' : 'points'}`;
  const badgeCount = teams.length ? winningTeams.length : Math.min(4, badgePlayers.length);
  const cacheKey = (text: string) => headlineFitKey(text, keyboard, teams.length === 2 ? text.includes('share first') ? 2 : 1 : badgeCount, scoreLine.length);
  const fitted = useRef(new Map<string, { fontSize: string; clipPath: string; text: string }>());
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (!active && !prewarmed) return;
    const element = heading.current;
    if (!element) return;
    // One context per mount, shared by every size/fallback candidate.
    let context: CanvasRenderingContext2D | null = null;
    let fitHeadline = headline;
    const fit = () => {
      const column = element.parentElement;
      const screen = column?.closest('.screen');
      if (!column || !screen) return;
      const bounds = screen.getBoundingClientRect();
      const scale = bounds.height / screen.clientHeight;
      const padding = getComputedStyle(screen);
      const top = bounds.top + parseFloat(padding.paddingTop) * scale;
      const bottom = bounds.bottom - parseFloat(padding.paddingBottom) * scale;
      // D-131: exhaust the named sizes, then restart with bounded count/seat text.
      // Each measurement and text change settles synchronously before paint.
      for (const text of fitHeadline === fallbackHeadline || coop || teams.length > 0 ? [fitHeadline] : [fitHeadline, fallbackHeadline]) {
        element.textContent = text;
        for (const size of [144, 89, 55] as const) {
          element.style.fontSize = `var(--ka-type-${String(size)})`;
          const first = column.firstElementChild?.getBoundingClientRect();
          const last = column.lastElementChild?.getBoundingClientRect();
          if (first && last && first.top >= top && last.bottom <= bottom && paintedHeadlineFits(element, scale, context)) {
            if (text !== headline) element.setAttribute('aria-describedby', 'results-headline-description');
            else element.removeAttribute('aria-describedby');
            return;
          }
        }
      }
      // Nothing fitted: the last candidate stays at 55 px; keep the description in step with it.
      if (element.textContent !== headline) element.setAttribute('aria-describedby', 'results-headline-description');
      else element.removeAttribute('aria-describedby');
    };
    const applyCached = (): boolean => {
      const cached = fitted.current.get(cacheKey(headline));
      if (!cached) return false;
      element.textContent = cached.text;
      element.style.fontSize = cached.fontSize;
      element.style.clipPath = cached.clipPath;
      if (cached.text !== headline) element.setAttribute('aria-describedby', 'results-headline-description');
      else element.removeAttribute('aria-describedby');
      return true;
    };
    let warmFrame = 0;
    let alive = true;
    const measureCandidate = (candidate: string) => {

      context ??= document.createElement('canvas').getContext('2d');
      fitHeadline = candidate; fit();
      fitted.current.set(cacheKey(candidate), { fontSize: element.style.fontSize, clipPath: element.style.clipPath, text: element.textContent });
      if (prewarmed) applyCached();

    };
    const measuredFit = () => {
      if (warmFrame) cancelAnimationFrame(warmFrame);
      measureCandidate(headline);
      if (!prewarmed || active) return;
      // Spread alternate outcomes across frames, rather than moving a fit spike
      // three seconds earlier. The current outcome is always ready first.
      const candidates = coop ? starHeadlines
        : teams.length === 2 ? [...teams.map(team => `${teamName(team.team)} wins!`), `${[...teams].sort((a, b) => a.team - b.team).map(team => teamName(team.team)).join(' and ')} share first`] : [];
      const pending = candidates.filter(candidate => candidate !== headline);
      const warm = () => {
        if (!alive) return;
        const candidate = pending.shift();
        if (candidate !== undefined) measureCandidate(candidate);
        warmFrame = pending.length ? requestAnimationFrame(warm) : 0;
      };
      if (pending.length) warmFrame = requestAnimationFrame(warm);
    };
    const fontsLoading = document.fonts.status === 'loading';
    const invalidate = () => { fitted.current.clear(); measuredFit(); };
    if (!(active && applyCached())) {
      // Mount/layout and the first fit must not occupy the same frame. Two rAFs
      // ensure the hidden DOM has committed and had a rendering opportunity.
      if (prewarmed && !active) warmFrame = requestAnimationFrame(() => { warmFrame = requestAnimationFrame(() => { if (alive) invalidate(); }); });
      else measuredFit();
    }
    window.addEventListener('resize', invalidate);
    // A resolved fonts.ready used to repeat all forced layouts in the same frame.
    // Only an actual font load can invalidate the fit computed above.
    if (fontsLoading) void document.fonts.ready.then(() => { if (alive) invalidate(); });
    return () => { alive = false; if (warmFrame) cancelAnimationFrame(warmFrame); window.removeEventListener('resize', invalidate); };
  }, [headline, keyboard, session.results?.mode, fallbackHeadline, active, prewarmed, badgeCount, scoreLine.length]);
  return <main class="screen console-results" aria-label="Results">
    <span id="results-headline-description" aria-hidden="true" class="announcements">{headline}</span>
    <section class="results-winner"><span class="ka-chip">{gameMetas.find(game => game.id === session.gameId)?.name ?? 'Game'} · final scores</span><h1 ref={heading} style={{ fontSize: 'var(--ka-type-144)' }}>{headline}</h1>
      {summary && <div class="winner-score"><div class="winner-badges" role="group" aria-label={coop ? coopRole : teams.length ? 'First-place teams' : 'First-place players'}>{teams.length ? winningTeams.map(team => <span class="seat-number" key={team.team} style={{ backgroundColor: `var(--ka-${teamTheme(team.team).token})`, color: teams.length > 2 ? teamTheme(team.team).ink : 'var(--ka-seat-numeral)' }}>{teamName(team.team).slice(0, teams.length > 2 ? 2 : 1)}</span>) : badgePlayers.slice(0, badgePlayers.length > 4 ? 3 : 4).map(player => badge(player.id))}{!teams.length && badgePlayers.length > 4 && <span class="seat-number" style={{ backgroundColor: 'var(--ka-chip)', color: 'var(--ka-chip-ink)' }}><span aria-hidden="true">+{badgePlayers.length - 3}</span><span class="announcements">{`${String(badgePlayers.length - 3)} more ${coop ? coopRole.toLowerCase() : 'players'}`}</span></span>}</div><strong>{coop && stars !== undefined && score !== undefined ? <><span class="coop-score-phrase">{scoreLine}</span>{' '}<span class="coop-score-stars"><span class="coop-score-separator">· </span><span class="coop-score-phrase">{String(stars)} of 3 stars</span></span></> : scoreLine}</strong></div>}
      {summaryDetail && <p>{summaryDetail}</p>}
      <p>Anyone can choose</p><div class="results-hints"><span role="button" tabIndex={0} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (!event.repeat) again(); } }} onClick={again}><ChoiceShape circle/>Play again</span><span role="button" tabIndex={0} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (!event.repeat) back(); } }} onClick={back}><ChoiceShape/>Back to game picker</span></div>
      {keyboard && <p class="results-keyboard">Enter: play again · Esc: game picker</p>}
    </section>
    <ol id="results-ranking" class="results-ranking" data-team-count={teams.length} data-detail={teams.some(team => team.extras && typeof team.extras === "object" && !Array.isArray(team.extras) && typeof team.extras.detail === "string")} aria-label="Final rankings">{teams.map(team => <li class="ka-panel" data-team={team.team} key={`team-${String(team.team)}`}><span>{placeLabel(team, teams)}</span><span class="seat-number" style={{ backgroundColor: `var(--ka-${teamTheme(team.team).token})`, color: teams.length > 2 ? teamTheme(team.team).ink : 'var(--ka-seat-numeral)' }}>{teamName(team.team).slice(0, teams.length > 2 ? 2 : 1)}</span><span class="ranking-name" title={teamName(team.team)}>{team.extras && typeof team.extras === "object" && !Array.isArray(team.extras) && typeof team.extras.detail === "string" ? <>{teamName(team.team)}<small title={team.extras.detail}>{team.extras.detail}</small></> : teamName(team.team)}</span><strong>{team.score.toLocaleString('en-GB')}</strong></li>)}{players.map(player => <li class="ka-panel" key={player.id}><span aria-hidden={coop ? "true" : undefined}>{coop ? null : placeLabel(player, players)}</span>{badge(player.id)}<span class="ranking-name" title={name(player.id)}>{name(player.id)}</span><strong aria-hidden={coop ? "true" : undefined}>{coop ? null : player.score.toLocaleString('en-GB')}</strong></li>)}</ol>
  </main>;
}
