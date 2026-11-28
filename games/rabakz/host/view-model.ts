import { signedPoints } from '../src/rules/signed';
import { FINAL_HINT_BAND, blend, GHOST_OPACITY, THEMES, COLOUR_TOKENS, PHI, SHAPE_BUTTONS, SHAPE_NAMES, space, tv, tvType, lineHeight } from '@kaki/ui';
import { teamIdentity } from './TeamChip';
import { finalRoundCount } from '../src/rules/model';
import { categoryTitle } from './categories';
import type { publicView } from '../src/rules/views';

export type RabakzPublicView = ReturnType<typeof publicView>;

export type MeasureText = (text: string, size: number, face: 'display' | 'body' | 'mono') => number;
export const cssLength = (value: number): `${number}px` => `${String(value)}px` as `${number}px`;
export const viewportStyle = (width: number, height: number) => ({ width: cssLength(width), height: cssLength(height) });
/** Deterministic conservative fallback; the browser supplies actual face measurements. */
export const fallbackMeasure: MeasureText = (text, size) => Array.from(text).reduce((sum, glyph) =>
  sum + size * (/\s/u.test(glyph) ? 0.33 : /[ilI.,'!]/u.test(glyph) ? 0.35 : /[WM@\p{Extended_Pictographic}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(glyph) ? 1 : 0.65), 0);

export function textLines(text: string, width: number, size: number, measure: MeasureText = fallbackMeasure, face: 'display' | 'body' = 'body'): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/(\s+)/u)) {
    if (measure(line + word, size, face) <= width) { line += word; continue; }
    if (line.trim()) { lines.push(line.trimEnd()); line = ''; }
    for (const glyph of Array.from(word.trimStart())) {
      if (line && measure(line + glyph, size, face) > width) { lines.push(line); line = ''; }
      line += glyph;
    }
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines.length ? lines : [''];
}

export const SCREEN = {
  width: tv.width, height: tv.height, safe: tv.safeMargin,
  innerWidth: tv.width - 2 * tv.safeMargin,
  innerHeight: tv.height - 2 * tv.safeMargin,
  headerGap: space[21], sectionGap: space[13], header: space[34], footer: space[233] + space[55], gap: space[13],
  shape: space[55], padding: space[5],
};

/** Same 1080p artboard at all three output sizes; no scrolling or responsive reflow. */
export function screenScale(width: number, height: number): number {
  return Math.min(width / tv.width, height / tv.height);
}

/** RZ-007: header detail shares the fit model on the fixed TV artboard. */
export function headerFit(heading: string, category: string, double: boolean, best: number | undefined, measure: MeasureText = fallbackMeasure) {
  const size = tvType.body;
  const available = SCREEN.innerWidth - (space[377] + space[89] + space[21]) - measure(heading, tvType.body, 'display') - space[21];
  const widthAt = (label: string) => ['Worth 100', ...(double ? ['Double points'] : []), ...(label ? [label] : []), ...(best === undefined ? [] : [` · Best ${String(best)}`])].reduce((sum, text) => sum + measure(text, size, 'body') + space[8], space[8] + (double ? 2 * space[13] : 0));
  let label = category;
  while (label && widthAt(label) > available) {
    const glyphs = Array.from(label.replace(/…$/u, ''));
    label = glyphs.length > 1 ? glyphs.slice(0, -1).join('') + '…' : '';
  }
  return { category: label, size, fontSize: cssLength(size), width: widthAt(label), available, fits: widthAt(label) <= available };
}

export function questionFit(prompt: string, options: readonly string[], picture: boolean, reveal = false, measure: MeasureText = fallbackMeasure, teams = false, footer: number = space[377]) {
  // Team rows and the one-line body-leading outcome now share the FFA reserve.
  const top = SCREEN.safe + SCREEN.header + SCREEN.headerGap;
  const available = SCREEN.innerHeight - SCREEN.header - SCREEN.headerGap;
  const contentHeight = available - footer - SCREEN.sectionGap;
  // Prefer secondary media : primary copy = 1 : φ. Only maximum copy may
  // shrink the media at the 34px floor. Maximum copy uses a 144px-high
  // panel beside the prompt and full-width answers below both.
  const preferredMediaWidth = (SCREEN.innerWidth - SCREEN.sectionGap) / (1 + PHI);
  const mediaWidths = picture ? [preferredMediaWidth, space[377] * PHI, space[233] * PHI, space[144] * PHI] : [0];
  const candidates = mediaWidths.flatMap(mediaWidth => {
    const width = SCREEN.innerWidth - (picture ? mediaWidth + SCREEN.sectionGap : 0);
    const compact = picture && mediaWidth === space[144] * PHI;
    const optionsWidth = compact ? SCREEN.innerWidth : width;
    const textWidth = (optionsWidth - SCREEN.gap) / 2 - 2 * SCREEN.padding - (SCREEN.shape + space[13]);
    return [space[13], space[8], space[5], 0].flatMap(promptGap => [tvType.display, tvType.title, tvType.body].flatMap(size => {
      const lines = textLines(prompt, width, size, measure, 'display');
      // Reserve both font edges inside the prompt's clipped copy mask.
      const promptHeadroom = size === tvType.display ? space[21] : size === tvType.title ? space[13] : space[8];
      const promptDescenders = promptHeadroom;
      const promptHeight = lines.length * size * lineHeight.display + promptHeadroom + promptDescenders;
      return (size === tvType.display ? [tvType.title] : size === tvType.title ? [tvType.title, tvType.body] : [tvType.body]).map(optionSize => {
        const fitted = options.map(text => ({ size: optionSize, fontSize: cssLength(optionSize), lines: textLines(text, textWidth, optionSize, measure) }));
        const textHeight = Math.max(SCREEN.shape, ...fitted.map(o => o.lines.length * o.size * lineHeight.body));
        // Correct/Wrong plus all eight numbered picks must also fit together.
        const marksWidth = (optionsWidth - SCREEN.gap) / 2 - 2 * SCREEN.padding;
        const picksWidth = 8 * space[55] + 7 * space[8];
        const labelWidth = Math.max(measure('✓ Correct', tvType.body, 'body'), measure('⊘ Wrong', tvType.body, 'body'));
        const marksHeight = space[55] + (marksWidth < picksWidth + space[13] + labelWidth ? tvType.body * lineHeight.body + space[8] : 0);
        const minimumRow = textHeight + 2 * SCREEN.padding + marksHeight + space[5];
        const used = Math.max(promptHeight, compact ? mediaWidth / PHI : 0) + tvType.body + promptGap + 2 * minimumRow + SCREEN.gap;
        return { promptHeadroom, promptDescenders, promptGap, compact, optionsWidth, width, mediaWidth, mediaHeight: mediaWidth / PHI, size, lines, promptHeight, fitted, marksHeight, minimumRow, used };
      });
    }));
  });
  // Media size wins first, then prompt size, then answer size. All decisions
  // reserve reveal marks, the two-line outcome and eight wide-name seats.
  candidates.sort((a, b) => b.mediaWidth - a.mediaWidth || b.size - a.size ||
    (b.fitted[0]?.size ?? 0) - (a.fitted[0]?.size ?? 0) || b.promptGap - a.promptGap);
  const chosen = candidates.find(c => Math.max(c.used, c.mediaHeight) <= contentHeight) ?? candidates[candidates.length - 1];
  if (!chosen) throw new Error('Missing fit candidate');
  const { width, mediaWidth, mediaHeight, size, lines, promptHeight, fitted } = chosen;
  // D-102: choose the largest fitting answer step; spare height pads equal rows.
  const optionHeight = Math.max(chosen.minimumRow, (contentHeight - Math.max(promptHeight, chosen.compact ? mediaHeight : 0) - tvType.body - chosen.promptGap - SCREEN.gap) / 2);
  const mainTop = top + Math.max(promptHeight, chosen.compact ? mediaHeight : 0) + tvType.body + chosen.promptGap;
  const copyX = SCREEN.safe + (picture ? mediaWidth + SCREEN.sectionGap : 0);
  const boxes = {
    prompt: { x: copyX, y: top, width, height: promptHeight },
    timer: { x: copyX, y: top + promptHeight, width, height: tvType.body },
    media: { x: SCREEN.safe, y: top, width: mediaWidth, height: mediaHeight },
    options: { x: chosen.compact ? SCREEN.safe : copyX, y: mainTop, width: chosen.optionsWidth, height: 2 * optionHeight + SCREEN.gap },
    awards: { x: SCREEN.safe, y: top + contentHeight + SCREEN.sectionGap, width: SCREEN.innerWidth, height: footer },
  };
  const needed = Math.max(chosen.used, mediaHeight) + SCREEN.sectionGap + footer;
  return { teams, reveal, boxes, width, size, fontSize: cssLength(size), promptHeight: cssLength(promptHeight), promptHeadroom: cssLength(chosen.promptHeadroom), promptDescenders: cssLength(chosen.promptDescenders), lines, options: fitted, marksHeight: chosen.marksHeight, optionHeight, needed, available, fits: needed <= available };

}

/** Shared with the footer CSS through QuestionFrame's custom properties. */
export const TEAM_OUTCOME = { height: space[55], lineHeight: lineHeight.body } as const;
const teamOutcomeFits = (text: string, width: number, measure: MeasureText) =>
  textLines(text, width, tvType.body, measure).length === 1 &&
  tvType.body * TEAM_OUTCOME.lineHeight <= TEAM_OUTCOME.height;

/** Reserve the maximum question award before reveal; both halves share this width. */
export function teamStatusWidth(view: RabakzPublicView, measure: MeasureText = fallbackMeasure, compact = false) {
  const multi = compact || view.teamScores.length > 2;
  const mark = Math.max(...(multi ? ['✓', compact ? '…' : '•••', '⊘', '→'] : ['✓ +300', '••• ', '⊘ ', '→ '])
    .map(text => measure(text, tvType.body, 'body')));
  const score = Math.max(multi ? 0 : space[144], ...view.players.map(p =>
    measure(`${String(p.score - (view.phase === 'reveal' ? p.gained : 0) + 300)}${view.teamScores.length > 2 ? '' : ' pts'}`, tvType.body, 'body')));
  return mark + (mark ? space[8] : 0) + score;
}

/** RZ-008: keep the winner's name intact; optional streak copy yields first. */
export function revealOutcome(view: RabakzPublicView, width: number, measure: MeasureText = fallbackMeasure): string {
  if (view.phase !== 'reveal') return '';
  const base = view.winners.length === 0 ? 'Nobody got it right' :
    view.winners.length > 3 ? `${String(view.winners.length)} players got it` :
    view.winners.map(p => p.name).join(' and ') + (view.winners.length === 1 ? ' got it' : view.winners.length === 2 ? ' both got it' : ' all got it');
  const winner = view.winners.length === 1 ? view.winners[0] : undefined;
  const streak = winner ? view.players.find(p => p.id === winner.id)?.streak ?? 0 : 0;
  const teams = outcomeTeams(view);
  if (view.teamScores.length > 2) {
    const suffix = streak >= 2 ? ` · Streak ${String(streak)}${streak >= 3 ? ` · +${String(view.finalRound ? 100 : 50)} bonus` : ''}` : '';
    return teamOutcomeFits(base + suffix, width, measure) ? base + suffix : `${String(view.winners.length)} got it${suffix}`;
  }
  const awards = teams.map(team => `+${String(view.teamAwards?.[team])} to ${teamIdentity(team).name}`).join(' · ');
  const award = awards ? ` · ${awards}` : '';
  const chipWidth = teams.reduce((sum, team) => sum + measure(teamIdentity(team).name, tvType.body, 'body') + 2 * space[13] + space[8], 0);
  const fits = (text: string) => measure(text + award, tvType.body, 'body') + chipWidth <= width;
  const fittedBase = teams.length === 0 || teamOutcomeFits(base + award, width - chipWidth, measure) ? base : `${String(view.winners.length)} got it`;
  if (streak < 2) return fittedBase + award;
  const suffix = ` · Streak ${String(streak)}`;
  const candidates = streak >= 3 ? [base + suffix + ` · +${String(view.finalRound ? 100 : 50)} bonus`, base + suffix] : [base + suffix];
  return (candidates.find(fits) ?? fittedBase) + award;
}

export function outcomeTeams(view: RabakzPublicView): number[] {
  return [...new Set(view.winners.flatMap(p => p.team !== undefined ? [p.team] : []))];
}

/** RZ-012: divide only the usable width; the shared gutter stays fixed. */
export function teamFooterWidths(counts: readonly number[], width: number) {
  const weights = counts[0] === counts[1] ? [1, 1] : (counts[0] ?? 0) > (counts[1] ?? 0) ? [PHI, 1] : [1, PHI];
  const unit = (width - space[21]) / ((weights[0] ?? 1) + (weights[1] ?? 1));
  return [unit * (weights[0] ?? 1), unit * (weights[1] ?? 1)] as const;
}

/** RZ-012: mirror the footer's fixed rows and measured inline budgets. */
export function teamFooterFit(view: RabakzPublicView, width: number, height: number, measure: MeasureText = fallbackMeasure, statusWidth = teamStatusWidth(view, measure), compact = false, narrowTeams: readonly number[] = []) {
  const reveal = view.phase === 'reveal';
  const ids = view.teamScores.map((_, id) => id);
  const multi = ids.length > 2;
  const counts = ids.map(id => view.players.filter(p => p.team === id).length);
  let columnWidths: readonly number[] = multi ? [(width - space[21]) / 2, (width - space[21]) / 2] : teamFooterWidths(counts, width);
  const minimumNameWidth = measure('abcdefghijklmnopqrstuvwxyz', tvType.body, 'body') / 26 * 6 + measure('…', tvType.body, 'body');
  const headerWidthAt = (id: number) => measure(teamIdentity(id).name, tvType.body, 'body') + 2 * space[13]
    + space[13] + measure(String(view.teamScores[id] ?? 0), tvType.body, 'body')
    + (reveal && (view.teamChanges[id] ?? 0) !== 0 ? space[13] + measure(signedPoints(view.teamChanges[id] ?? 0), tvType.body, 'body') : 0);
  let compactColumns: number[] | undefined;
  if (compact) {
    // Budget each player column before distributing spare width. Try all legal
    // one/two-column arrangements, retaining team corners and 55px row tracks.
    for (let mask = (1 << ids.length) - 1; mask >= 0; mask--) {
      const columns = ids.map(id => (mask & (1 << id)) ? 2 : 1);
      if (!multi && counts.some((count, id) => count > 4 * (columns[id] ?? 1))) continue;
      const blocks = ids.map(id => {
        const rows = multi ? Math.ceil((counts[id] ?? 0) / (columns[id] ?? 1)) : 4;
        return (multi ? space[34] : space[55] + space[5]) + rows * space[55] + Math.max(0, rows - 1) * space[5];
      });
      const needed = TEAM_OUTCOME.height + space[8] + (multi
        ? Math.max(0, ...blocks.slice(0, 2)) + space[13] + Math.max(0, ...blocks.slice(2)) : Math.max(0, ...blocks));
      const playerWidth = minimumNameWidth + space[5] + space[55] + space[5] + statusWidth + 3 * space[8];
      const required = [0, 1].map(column => Math.max(0, ...ids.filter(id => id % 2 === column).map(id =>
        Math.max(headerWidthAt(id), (columns[id] ?? 1) * playerWidth + ((columns[id] ?? 1) - 1) * space[13]))));
      const spare = width - space[21] - (required[0] ?? 0) - (required[1] ?? 0);
      if (needed > height || spare < 0) continue;
      const weights = teamFooterWidths(counts, spare + space[21]);
      const left = (required[0] ?? 0) + weights[0];
      columnWidths = [left, width - space[21] - left];
      compactColumns = columns;
      break;
    }
  }
  const widths = ids.map(id => (columnWidths[id % 2] ?? 0) - (narrowTeams.includes(id) ? space[377] + space[89] + space[21] : 0));
  const halves = ids.map(id => {
    const members = view.players.filter(p => p.team === id);
    const columns = compactColumns?.[id] ?? (narrowTeams.includes(id) ? 1 : multi || members.length > 4 ? 2 : 1);
    const memberStatusWidth = statusWidth;
    const columnWidth = ((widths[id] ?? 0) - (columns - 1) * space[13]) / columns;
    const nameWidth = columnWidth - space[55] - space[5] - memberStatusWidth - 3 * space[8];
    const headerWidth = headerWidthAt(id);
    const rows = multi ? Math.ceil(members.length / columns) : 4;
    const rowHeight = space[55];
    const needed = (multi ? space[34] : space[55] + space[5]) + rows * rowHeight + Math.max(0, rows - 1) * space[5];
    return { id, width: widths[id], columns, rows, rowHeight, statusWidth: memberStatusWidth, nameWidth, minimumNameWidth, needed,
      names: members.map(p => ({ id: p.id, fontSize: cssLength(tvType.body) })),
      fits: members.length <= (multi ? 8 : 4 * columns) && nameWidth >= minimumNameWidth && (!narrowTeams.includes(id) || headerWidth <= (widths[id] ?? 0)) && needed <= height - (reveal ? TEAM_OUTCOME.height + space[8] : 0) };
  });
  const rowHeights = multi ? [0, 2].map(start => Math.max(0, ...halves.slice(start, start + 2).map(h => h.needed))) : [];
  const needed = (reveal ? TEAM_OUTCOME.height + space[8] : 0) + (multi ? rowHeights.reduce((sum, row) => sum + row, space[13]) : Math.max(0, ...halves.map(h => h.needed)));
  const rows = halves.flatMap(half => view.players.filter(p => p.team === half.id).map((player, index) => {
    const column = multi ? index % half.columns : Math.floor(index / half.rows);
    const row = multi ? Math.floor(index / half.columns) : index % half.rows;
    const columnWidth = ((half.width ?? 0) - (half.columns - 1) * space[13]) / half.columns;
    return { id: player.id,
      x: (half.id % 2 ? (columnWidths[0] ?? 0) + space[21] : 0) + column * (columnWidth + space[13]),
      y: (reveal ? TEAM_OUTCOME.height + space[8] : 0) + (multi && half.id >= 2 ? (rowHeights[0] ?? 0) + space[13] : 0)
        + (multi ? space[34] : space[55] + space[5]) + row * (space[55] + space[5]),
      width: columnWidth, height: space[55] };
  }));
  return { halves, columnWidths, rows, rowHeights, needed, fits: needed <= height && halves.every(h => h.fits) && (!reveal || view.teamAwards !== undefined) };
}

export function screenModel(view: RabakzPublicView, measure: MeasureText = fallbackMeasure, cachedFit?: ReturnType<typeof questionFit>, statusWidth?: number) {
  if (view.phase !== 'question' && view.phase !== 'reveal') return null;
  const q = view.question;
  if (q?.options.length !== 4) return null;
  const reveal = view.phase === 'reveal';
  // Persistent option indices and player IDs are the render keys in both phases.
  const picture = q.type === 'picture';
  const hasTeams = view.players.some(p => p.team !== undefined);
  const base = cachedFit ?? questionFit(q.prompt, q.options, picture, false, measure, hasTeams);
  // Prefer reflowing only the right-hand teams whose reveal rows touch the panel.
  // Reserve reveal geometry during the question too, so answered state changes do not reflow.
  const panelTop = SCREEN.height - SCREEN.safe - space[144];
  const full = teamFooterFit({ ...view, phase: 'reveal' }, base.boxes.awards.width, base.boxes.awards.height, measure, statusWidth);
  const narrowTeams = full.rows.filter(row => row.x + row.width > SCREEN.innerWidth - space[377] - space[89] &&
    base.boxes.awards.y + row.y + row.height > panelTop)
    .flatMap(row => view.players.find(p => p.id === row.id)?.team ?? []).filter((id, index, ids) => ids.indexOf(id) === index);
  const localReveal = teamFooterFit({ ...view, phase: 'reveal', teamAwards: view.teamAwards ?? view.teamScores.map(() => 0) },
    base.boxes.awards.width, base.boxes.awards.height, measure, statusWidth, false, narrowTeams);
  // Dense splits that cannot reflow vertically use a stable full-height reserve.
  const compactFooter = !hasTeams || !localReveal.fits;
  let question = compactFooter ? { ...base, boxes: { ...base.boxes, awards: { ...base.boxes.awards,
    width: Math.min(base.boxes.awards.width, SCREEN.innerWidth - space[377] - space[89] - space[21]) } } } : base;
  const compactStatusWidth = teamStatusWidth(view, measure, true);
  let teamFooter = teamFooterFit(view, question.boxes.awards.width, question.boxes.awards.height, measure,
    compactFooter ? Math.min(statusWidth ?? compactStatusWidth, compactStatusWidth) : statusWidth,
    compactFooter, compactFooter ? [] : narrowTeams);
  if (hasTeams && compactFooter && !teamFooter.fits) {
    // Extremely dense/high-score splits need the full width above the panel.
    // Refit the answers against that larger reserve rather than overlapping them.
    question = questionFit(q.prompt, q.options, picture, false, measure, true, space[377] + space[144] + space[21]);
    question = { ...question, boxes: { ...question.boxes, awards: { ...question.boxes.awards,
      height: space[377] } } };
    teamFooter = teamFooterFit(view, question.boxes.awards.width, question.boxes.awards.height, measure, compactStatusWidth, true);
  }
  const hintClear = !reveal || question.boxes.awards.y + teamFooter.needed - (view.teamScores.length > 2 ? space[34] : space[55] + space[5]) <= SCREEN.height - FINAL_HINT_BAND;
  const header = headerFit(`Question ${String(view.round)} of ${String(view.length)}`, categoryTitle(q.category), view.finalRound, view.soloBest, measure);
  const fit = { ...question, fits: header.fits && question.fits && (!hasTeams || teamFooter.fits && hintClear) };
  if (hasTeams && reveal) {
    const chips = (view.teamScores.length > 2 ? [] : outcomeTeams(view)).reduce((sum, id) => sum + measure(teamIdentity(id).name, tvType.body, 'body') + 2 * space[13] + space[8], 0);
    fit.fits &&= teamOutcomeFits(revealOutcome(view, fit.boxes.awards.width, measure), fit.boxes.awards.width - chips, measure);
  }
  const players = [...view.players].sort((a, b) => a.seat - b.seat).map(p => ({
    id: p.id, seat: p.seat, name: p.name, team: p.team, colour: COLOUR_TOKENS[p.colour],
    status: p.waiting ? 'Next question' : p.lockedOut ? 'Locked out' : 'Thinking',
    lockedOut: p.lockedOut,
    score: p.score, gained: p.gained, wonLabel: p.gained !== 0 ? signedPoints(p.gained) : null, streak: p.streak,
    picks: reveal ? p.answers ?? [] : [],
  }));
  // During play this counts the current turn, resetting when everyone can retry.
  // At reveal, count everyone who participated across the entire question.
  const eligible = view.players.filter(player => !player.waiting);
  const answered = eligible.filter(player => reveal ? !!player.answers?.length : player.answered);
  return {
    answerCount: `${String(answered.length)} / ${String(eligible.length)} answered`,
    header,
    teamFooter,
    compactFooter,
    teams: hasTeams ? view.teamScores.map((_, id) => ({ id, total: view.teamScores[id], gained: reveal ? (view.teamChanges[id] ?? 0) : 0 })) : [],
    outcomeTeams: reveal ? outcomeTeams(view) : [],
    timerOffsetSteps: view.timerOffsetSteps, timerPaused: view.timerPaused, totalSteps: view.totalSteps, worth: view.worth, doublePoints: view.finalRound, soloBest: view.soloBest, questionId: q.id, identity: `${q.id}:${view.phase}:${view.wrong.join(',')}`, reveal, category: header.category, heading: `Question ${String(view.round)} of ${String(view.length)}`,
    prompt: q.prompt, fit, picture,
    photo: q.picture,
    outcome: revealOutcome(view, fit.boxes.awards.width, measure),
    winners: view.winners.map(p => p.id), players,
    options: q.options.map((text, index) => ({
      index, text, shape: SHAPE_NAMES[index] ?? 'cross',
      symbol: SHAPE_BUTTONS[SHAPE_NAMES[index] ?? 'cross'],
      dimColour: blend(THEMES.rabakz.panel.ink, GHOST_OPACITY, SHAPE_BUTTONS[SHAPE_NAMES[index] ?? 'cross'].colour),
      wrong: view.wrong.includes(index), correct: reveal && view.correct === index,
      chosenBy: reveal ? [...new Map([...players.filter(p => p.picks.includes(index)).map(p => [p.seat, { seat: p.seat, colour: p.colour }] as const), ...(view.correct === index ? view.winners.map(p => [p.seat, { seat: p.seat, colour: COLOUR_TOKENS[p.colour] }] as const) : [])]).values()].sort((a, b) => a.seat - b.seat) : [],
      success: reveal && view.correct === index && view.winners.length > 0,
      fontSize: fit.options[index]?.fontSize ?? cssLength(tvType.body),
      size: fit.options[index]?.size ?? tvType.body,
      lines: fit.options[index]?.lines ?? [text],
    })),
  };
}
export type ScreenModel = NonNullable<ReturnType<typeof screenModel>>;

/** Per-screen cache: reveal and seat updates never measure question copy again. */
export function createFitCache() {
  let last: { id: string; measure: MeasureText; epoch: number; teams: boolean; fit: ReturnType<typeof questionFit> } | undefined;
  return (q: NonNullable<RabakzPublicView['question']>, _width: number, _height: number, measure: MeasureText, epoch: number, teams = false) => {
    if (last?.id === q.id && last.measure === measure && last.epoch === epoch && last.teams === teams) return last.fit;
    const fit = questionFit(q.prompt, q.options, q.type === 'picture', false, measure, teams);
    last = { id: q.id, measure, epoch, teams, fit };
    return fit;
  };
}

/** The announcement uses the same fixed artboard and token geometry as play. */
export function finalCardModel(view: RabakzPublicView) {
  const count = finalRoundCount(view.length);
  const height = SCREEN.innerHeight - 2 * space[55];
  return {
    title: 'Final round',
    line: count === 1 ? 'The last question scores double' : `The last ${String(count)} questions score double`,
    badge: '×2',
    width: height * PHI, height,
  };
}
