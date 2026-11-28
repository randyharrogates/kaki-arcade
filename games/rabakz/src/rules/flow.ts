import type { PlayerAction, StepInputs } from '@kaki/platform';
import { secondsToSteps } from '@kaki/platform';
import { finalRound, question } from './model';
import type { State } from './model';

/** RZ-005/RZ-006: layout identity carries both question and answer cycle. */
export function actionReason(state: State, action: PlayerAction, admission = false): string | null {
  if (action.control !== 'answer') return action.retired ? 'closed' : null;
  const original = action.layoutRevision ?? (action.retired ? action.revision : undefined);
  if (original !== undefined && original !== state.round * 5 + 1) return 'wrong-question';
  if (action.layoutEpoch !== undefined && action.layoutEpoch !== (state.answerCycle ?? 0)) return 'wrong-cycle';
  const pick = typeof action.value === 'string' ? Number(action.value) : -1;
  if (!Number.isInteger(pick) || pick < 0 || pick >= question(state).options.length) return 'invalid-answer';
  if (state.players.find(player => player.info.id === action.player)?.closedPick) return 'closed';
  // Timestamp-free synthetic taps are checked in step with that step’s hostTime.
  const at = action.receivedAt ?? (admission ? state.firstCorrectAt ?? (state.tick + 1) * 1000 / 60 : (state.tick + 1) * 1000 / 60);
  const firstAt = state.firstCorrectAt ?? (state.firstCorrect === null ? null : state.firstCorrect * 1000 / 60);
  if (state.phase !== 'question' || firstAt !== null && (at - firstAt > 250 + 1e-7 || at < firstAt || (!admission && pick !== question(state).correct))) return 'closed';
  const player = state.players.find(player => player.info.id === action.player);
  if (!player?.eligible || player.pick !== null || state.wrong.includes(pick)) return 'disabled';
  return null;
}

export const TIE_STEPS = secondsToSteps(0.25);
export const FINAL_STEPS = secondsToSteps(4);
export const REVEAL_STEPS = secondsToSteps(4);
export const SCOREBOARD_STEPS = secondsToSteps(20);
export function questionSteps(state: State): number {
  return secondsToSteps(state.settings.timePerQuestion ?? 20);
}
export function remainingSteps(state: State): number {
  return Math.max(0, questionSteps(state) - state.elapsed);
}

/** RZ-007: D-351 first drop at 10 seconds; only simulation steps contribute. */
export function worth(state: State, live = false): number {
  if (!live && state.firstWorth !== undefined && state.firstWorth !== null) return state.firstWorth;
  const base = [100, 60, 30, 10][state.wrong.length] ?? 10;
  return Math.max(base / 2, base - 10 * Math.max(0, Math.floor(state.elapsed / secondsToSteps(5)) - 1));
}

/** RZ-012: one award per team, using winner snapshots even after departure. */
export function teamAwards(state: State): number[] {
  const teamGains = state.teamScores.map(() => 0);
  for (const winner of state.winners) {
    if (winner.info.team === undefined) continue;
    const gained = (worth(state) + (winner.streak >= 2 ? 50 : 0)) *
      (finalRound(state) ? 2 : 1);
    teamGains[winner.info.team] = Math.max(teamGains[winner.info.team] ?? 0, gained);
  }
  return teamGains;
}

function reveal(state: State): State {
  const won = state.winners.length > 0;
  const teamGains = teamAwards(state);
  const players = state.players.map((player) => {
    const winner = state.winners.some((item) => item.incarnation === player.incarnation);
    const streak = winner ? player.streak + 1 : won ? 0 : player.streak;
    const gained = winner ? (worth(state) + (streak >= 3 ? 50 : 0)) *
      (finalRound(state) ? 2 : 1) : 0;
    return { ...player, streak, gained: player.gained + gained, score: player.score + gained,
      privateRevision: player.privateRevision + 1 };
  });
  return { ...state, teamChanges: state.teamScores.map((_, i) => (state.teamChanges?.[i] ?? 0) + (teamGains[i] ?? 0)), phase: 'reveal', firstWorth: worth(state), elapsed: 0, players,
    teamScores: state.teamScores.map((score, i) => score + (teamGains[i] ?? 0)) };
}
function advance(state: State): State {
  if (state.round + 1 === state.settings.length) return { ...state, phase: 'over' };
  const round = state.round + 1;
  return { ...state, round, answerCycle: 0, retryUntil: 0,
    phase: finalRound({ ...state, round }) && !finalRound(state) ? 'final' : 'question', elapsed: 0,
    teamChanges: state.teamScores.map(() => 0), firstWorth: null, firstCorrect: null, firstCorrectAt: null, wrong: [], wrongPresses: {}, winners: [], players: state.players.map((player) => ({
      ...player, eligible: true, pick: null, closedPick: false, gained: 0, answers: [], skipped: false,
      privateRevision: player.privateRevision + 1,
    })) };
}
function answer(state: State, id: string, pick: number, disabled: readonly number[], stepWorth: number, receivedAt: number): State {
  const index = state.players.findIndex((player) => player.info.id === id);
  const player = state.players[index];
  if (!player?.eligible || player.pick !== null || disabled.includes(pick)) return state;
  const correct = pick === question(state).correct;
  const players = state.players.slice();
  const cost = correct ? 0 : Math.min(50, player.score);
  const teamScores: number[] = [...state.teamScores];
  if (!correct && state.teams && player.info.team !== undefined) {
    const team = player.info.team;
    teamScores[team] = Math.max(0, (teamScores[team] ?? 0) - 50);
  }
  players[index] = { ...player, score: player.score - cost, gained: player.gained - cost, pick, streak: correct ? player.streak : 0,
    answers: [...player.answers, pick], privateRevision: player.privateRevision + 1 };
  return { ...state, players, teamScores,
    teamChanges: teamScores.map((score, i) => (state.teamChanges?.[i] ?? 0) + score - (state.teamScores[i] ?? 0)),
    firstWorth: correct ? state.firstWorth ?? stepWorth : state.firstWorth ?? null,
    wrongPresses: correct ? state.wrongPresses : { ...state.wrongPresses, [player.info.seat]: (state.wrongPresses[player.info.seat] ?? 0) + 1 },
    winners: correct ? [...state.winners, player] : state.winners,
    firstCorrectAt: correct ? state.firstCorrectAt ?? receivedAt : state.firstCorrectAt ?? null,
    firstCorrect: correct ? state.firstCorrect ?? state.tick : state.firstCorrect,
    wrong: correct || state.wrong.includes(pick) ? state.wrong : [...state.wrong, pick] };
}
export function step(state: State, inputs: StepInputs): State {
  if (state.phase === 'over') return state;
  if (state.phase !== 'question') {
    const elapsed = state.elapsed + 1;
    if (state.phase === 'scoreboard') {
      const continued = inputs.actions.some((action) =>
        action.control === 'continue' && inputs.connected.get(action.player) !== false &&
        state.players.some(player => player.info.id === action.player));
      return continued || elapsed >= SCOREBOARD_STEPS ? advance(state) : { ...state, elapsed };
    }
    if (elapsed < (state.phase === 'final' ? FINAL_STEPS : REVEAL_STEPS)) return { ...state, elapsed };
    if (state.phase === 'final') return { ...state, phase: 'question', elapsed: 0 };
    if (state.round + 1 === state.settings.length) return { ...state, phase: 'over', elapsed: 0 };
    if ((state.round + 1) % 5 === 0) return { ...state, phase: 'scoreboard', elapsed: 0,
      scoreboardTotals: {
        ...(state.scoreboardTotals ? { previous: state.scoreboardTotals.current } : {}),
        current: { players: state.players.map(player => ({ incarnation: player.incarnation, score: player.score })),
          teams: [...state.teamScores] },
      } };
    return advance(state);
  }
  let current: State = { ...state, tick: state.tick + 1, elapsed: state.elapsed + 1 };
  if (current.retryUntil === current.tick) {
    current = { ...current, players: current.players.map(player =>
      player.eligible && player.pick === null && player.answers.length
        ? { ...player, privateRevision: player.privateRevision + 1 } : player) };
  }
  // Process queued taps using host receive time before closing the simulation window.
  // Deadline closes input, but an existing correct answer retains its full tie window.
  if (state.elapsed >= questionSteps(state) && state.firstCorrect === null) return reveal(current);
  const stepWorth = worth({ ...current, wrong: state.wrong }, true);
  for (const action of inputs.actions) {
    if (inputs.connected.get(action.player) === false) continue;
    // A skip has no effect once someone has answered correctly: the tie window runs out.
    if ((action.control === 'skip' || action.control === 'header-action' && action.value === 'skip') && current.players.some(player => player.info.id === action.player && player.eligible)) {
      if (current.firstCorrect === null) return reveal({ ...current,
        players: current.players.map(player => player.info.id === action.player ?
          { ...player, skipped: true } : player),
      });
      continue;
    }
    if (action.control === 'answer') {
      const stamped = { ...action, receivedAt: action.receivedAt ?? inputs.hostTime ?? current.tick * 1000 / 60 };
      const reason = actionReason({ ...current, wrong: state.wrong }, stamped);
      if (reason !== null) {
        if (reason === 'closed' && actionReason({ ...current, wrong: state.wrong }, stamped, true) === null) {
          current = { ...current, players: current.players.map(player => player.info.id === action.player ? { ...player, closedPick: true } : player) };
        }
        continue;
      }
      const pick = typeof action.value === 'string' ? Number(action.value) : -1;
      if (Number.isInteger(pick) && pick >= 0 && pick < 4) {
        // All taps in this step saw the options enabled at its start.
        const before = current;
        current = answer(current, action.player, pick, state.wrong, stepWorth, stamped.receivedAt);
        // A solo wrong answer ends the question before any later tap can skip it.
        if (current !== before && current.firstCorrect === null &&
            current.players.filter(player => player.eligible).length === 1 &&
            current.players.some(player => player.eligible && player.pick !== null &&
              inputs.connected.get(player.info.id) !== false &&
              !inputs.disconnected.includes(player.info.id))) return reveal(current);
      }
    }
  }
  if (current.firstCorrect !== null) {
    // Old recordings have no hostTime: retain their original tick-based closure.
    const closed = inputs.hostTime !== undefined && current.firstCorrectAt !== undefined && current.firstCorrectAt !== null
      ? inputs.hostTime - current.firstCorrectAt > 250 + 1e-7
      : current.tick - current.firstCorrect > TIE_STEPS;
    return closed ? reveal(current) : current;
  }
  let active = 0;
  let answered = 0;

  for (const player of current.players) {
    if (!player.eligible) continue;
    if (inputs.connected.get(player.info.id) === false ||
        inputs.disconnected.includes(player.info.id)) continue;
    active += 1;
    if (player.pick !== null) answered += 1;
  }
  if (current.elapsed >= questionSteps(current) ||
      (current.players.filter((player) => player.eligible).length === 1 && answered === 1)) return reveal(current);
  if (active > 0 && active === answered) {
    return { ...current, answerCycle: (current.answerCycle ?? 0) + 1, retryUntil: current.tick + 120, players: current.players.map((player) =>
      player.pick === null ? player : { ...player, pick: null,
        privateRevision: player.privateRevision + 1 }) };
  }
  return current;
}
