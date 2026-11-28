import { standardController } from '@kaki/platform/layout';
import { teamIdentity } from '../teams';
import type { TeamId } from '@kaki/platform';
import type { ControllerLayout, FaceButton, PrivateView, Results } from '@kaki/platform';
import { hashState } from '@kaki/sim-core';
import { finalRound, question } from './model';
import type { State } from './model';
import { teamAwards, worth, questionSteps, remainingSteps } from './flow';
import { signedPoints } from './signed';

const FACES: readonly FaceButton[] = ['face-bottom', 'face-right', 'face-left', 'face-top'];
export function controllerLayout(state: State, id: string): ControllerLayout {
  const layout = phaseLayout(state, id);
  const player = state.players.find(p => p.info.id === id);
  const pick = state.phase === 'reveal' ? player?.answers.at(-1) : player?.pick;
  // Before reveal, acknowledge only the already-visible lock/lock-out state.
  // Comparing the secret correct option here would leak it through feedback.
  const feedback = pick === null || pick === undefined ? undefined
    : state.phase === 'question' ? state.wrong.includes(pick) ? 'error' as const : 'success' as const
      : state.phase === 'reveal' ? pick === question(state).correct ? 'success' as const : 'error' as const : undefined;
  const presented = { ...layout, ...(feedback ? { feedback } : {}) };
  return layout.privatePick ? presented : standardController(presented);
}
function phaseLayout(state: State, id: string): ControllerLayout {
  const player = state.players.find((item) => item.info.id === id);
  const revision = state.round * 5 + (state.phase === 'final' ? 0 :
    state.phase === 'question' ? 1 : state.phase === 'reveal' ? 2 : state.phase === 'scoreboard' ? 3 : 4);
  if (!player) return { revision, inputEpoch: state.answerCycle ?? 0, controls: [] };
  if (state.phase === 'scoreboard') return { revision, inputEpoch: state.answerCycle ?? 0, controls: [{
    kind: 'options', id: 'continue', audience: 'leader',
    options: [{ id: 'next', label: 'Continue' }],
  }, { kind: 'text', id: 'header-heading', audience: 'not-leader', text: 'Watch the TV' }] };
  if (state.phase !== 'question') return { revision, inputEpoch: state.answerCycle ?? 0, controls: [] };
  return { revision, privatePick: player.eligible, inputEpoch: state.answerCycle ?? 0, controls: [{ kind: 'timer', id: 'question-time', totalMs: Math.round(questionSteps(state) * 1000 / 60), remainingMs: Math.round(remainingSteps(state) * 1000 / 60) }, ...(player.eligible ? [{
    kind: 'options' as const, id: 'answer',
    options: question(state).options.map((label, index) => ({
      id: String(index), label, face: FACES[index] ?? 'face-bottom',
      ...(player.pick === index ? { confirmed: true } : {}),
      state: player.pick === null && !state.wrong.includes(index) ? 'plain' as const : 'disabled' as const,
    })),
  }] : []), {
    kind: 'options', id: 'skip', audience: 'leader',
    // Keep the tie window private: the host ignores skip once a correct press arrives.
    options: [{ id: 'skip', label: 'Skip' }],
  }] };
}
function playerView(state: State, id: string): PrivateView | null {
  const player = state.players.find((item) => item.info.id === id);
  if (!player) return null;
  const header = state.teams && player.info.team !== undefined ? { headerBadge: { text: teamIdentity(player.info.team).name, colour: teamIdentity(player.info.team).token } } : {};
  const revealed = state.phase === 'reveal';
  const lastPick = player.answers.at(-1);
  const lockedOut = state.phase === 'question' && player.pick !== null &&
    state.wrong.includes(player.pick);
  const revision = player.privateRevision * 1000 + state.round * 10 +
    ['question', 'final', 'reveal', 'scoreboard', 'over'].indexOf(state.phase);
  const text = (text: string, tone: 'title' | 'body' | 'note' = 'note') =>
    ({ kind: 'text' as const, text, tone });
  if (state.phase === 'scoreboard' || state.phase === 'over') {
    const team = player.info.team;
    const teamPlace = state.teams && team !== undefined;
    const score = teamPlace ? (state.teamScores[team] ?? 0) : player.score;
    const scores = teamPlace ? state.teamScores : state.players.map(other => other.score);
    const place = 1 + scores.filter(other => other > score).length;
    const tied = scores.filter(other => other === score).length > 1;
    const suffix = place % 100 >= 11 && place % 100 <= 13 ? 'th' :
      ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[place % 10] ?? 'th';
    const placing = `${tied ? '=' : ''}${String(place)}${suffix}`;
    const blocks: PrivateView['blocks'] = [
      ...(!state.teams || teamPlace ? [{ kind: 'stat' as const, label: 'Place', value: placing }] : []),
      ...(state.teams ? [text(teamPlace ? teamIdentity(team).name : 'No team', 'body')] : []),
      { kind: 'stat', label: teamPlace ? 'Team score' : 'Score', value: score },
      ...(teamPlace ? [state.phase === 'over' ? { kind: 'stat' as const, label: 'Score', value: player.score } : text(`Your points ${String(player.score)}`)] : []),
    ];
    // Include every displayed value, even when a score changes without a new place.
    // Thirteen hex digits keep the content fingerprint within a safe integer.
    return { ...header, revision: Number.parseInt(hashState({ header, blocks, revision }).slice(0, 13), 16), blocks };
  }
  if (revealed) return { ...header, revision, blocks: [
    text(lastPick === undefined ? (player.skipped ? 'Skipped' : 'No answer') : lastPick === question(state).correct ? 'Right' : 'Wrong', 'title'),
    { kind: 'stat', label: 'Points', value: signedPoints(player.gained) },
    text(`Streak ${String(player.streak)}`, 'body'),
    text(`Score ${String(player.score)}`, 'body'),
    ...(lastPick === undefined ? [] : [text(`Your answer: ${question(state).options[lastPick] ?? ''}`)]),
  ] };
  if (state.phase === 'final') return { ...header, revision, blocks: [text('Final round · Double points', 'title')] };
  if (!player.eligible) return { ...header, revision, blocks: [text('You join at the next question', 'title')] };
  if (player.pick === null) return { ...header, revision, blocks: [
    ...((state.retryUntil ?? 0) > state.tick && player.answers.length ? [text('Try again', 'title')] : []),
    text(`Score ${String(player.score)}`),
  ] };
  return { ...header, revision, blocks: [
    text(lockedOut ? 'Locked out' : 'Locked in', 'title'),
    ...(lockedOut ? [text('Wrong answer. Wait until everyone has taken a turn.')] : []),
    text(`${lockedOut ? 'Your answer: ' : ''}${question(state).options[player.pick] ?? ''}`),
    ...(!lockedOut ? [text('Watch the TV for the reveal')] : []),
  ] };
}
export function privateView(state: State, id: string): PrivateView | null {
  // The header badge names the team in every phase, including late joins.
  return playerView(state, id);
}
export function publicView(state: State) {
  const q = question(state);
  const revealed = ['reveal', 'over', 'scoreboard'].includes(state.phase);
  const baseline = state.phase === 'scoreboard' ? state.scoreboardTotals?.previous : state.scoreboardTotals?.current;
  // Winner snapshots survive a departure and retain the pre-award streak.
  // Publish only the once-per-team award after the reveal, never before it.
  return { ...(state.teams && state.phase === 'reveal' ? { teamAwards: teamAwards(state) } : {}), ...(state.soloBest !== undefined ? { soloBest: state.soloBest } : {}), newBest: false, worth: worth(state, state.phase === 'question'), timerOffsetSteps: state.timerSync?.round === state.round ? state.timerSync.elapsed : 0, timerPaused: state.timerSync?.round === state.round && state.timerSync.paused, totalSteps: questionSteps(state), teamChanges: state.teamChanges ?? state.teamScores.map(() => 0), wrongPresses: state.wrongPresses, phase: state.phase, round: state.round + 1, length: state.settings.length,
    winners: state.phase === 'reveal' ? state.winners.map((winner) => ({ ...winner.info })) : [],
    finalRound: finalRound(state), question: state.phase === 'final' ? null : {
      id: q.id, prompt: q.prompt, options: [...q.options], category: q.category,
      difficulty: q.difficulty, type: q.type, region: q.region,
      picture: q.picture ? { file: q.picture.file, alt: q.picture.alt, ...(revealed ? { credit: q.picture.credit, licence: q.picture.licence } : {}) } : null,
    }, wrong: [...state.wrong],
    correct: state.phase === 'reveal' || state.phase === 'over' || state.phase === 'scoreboard' ? q.correct : null,
    players: state.players.map((player) => ({
      ...player.info, score: player.score, previousScore: baseline?.players.find(old => old.incarnation === player.incarnation)?.score ?? 0, streak: player.streak, gained: player.gained,
      lockedOut: state.phase === 'question' && player.pick !== null && state.wrong.includes(player.pick),
      waiting: !player.eligible, answered: state.phase === 'question' ? player.pick !== null && state.wrong.includes(player.pick) : player.pick !== null,
      pick: state.phase === 'question' ? null : player.answers.at(-1) ?? null,
      answers: state.phase === 'question' ? null : [...player.answers],
    })), previousTeamScores: baseline ? [...baseline.teams] : state.teamScores.map(() => 0), teamScores: [...state.teamScores] };
}
export function results(state: State): Results {
  const players = state.players.map((player) => ({
    id: player.info.id, score: player.score, joinedMidGame: player.joinedMidGame,
    place: 1 + state.players.filter((other) => other.score > player.score).length,
  })).sort((a, b) => a.place - b.place);
  if (!state.teams) return { mode: 'players', players };
  const teams = state.teamScores.map((score, team) => ({ team: team as TeamId, score,
    place: 1 + state.teamScores.filter(other => other > score).length,
    extras: { detail: state.players.filter(p => p.info.team === team).map(p => p.info.name).join(', ') },
  })).sort((a, b) => a.place - b.place);
  return { mode: 'teams', players, teams };
}
