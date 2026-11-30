import { createRng, shuffled } from '@kaki/sim-core';
import type { PlayerAction, PlayerInfo, StepInputs } from '@kaki/platform';
import bank from './secrets.json';
import { correctGuessPoints, setterPointsPerMiss, streakBonus } from './points';
import type { TerrainPhase } from './view-types';

export interface TerrainSettings { target: number; turns: number }
interface Turn { setter: string; word: string; forms: readonly string[] }
interface Seat {
  info: PlayerInfo;
  score: number;
  joinedMidGame: boolean;
  lastGuessCorrect?: boolean;
  answer: string | null;
  // Earlier saved matches recorded one-point awards as booleans.
  awarded: number | boolean;
  feedback: string;
  revision: number;
}
export interface ScoreRequest { round: number; submitted: number; remainingAtSubmission?: number; clue: string; word: string }
export interface ScoreEvent { round: number; submitted: number; score: number | null }
interface Clue { text: string; score: number; tick: number }
export interface TerrainState {
  pointUnit?: 100;
  tick: number;
  revision: number;
  phase: TerrainPhase;
  round: number;
  turns: readonly Turn[];
  previousWords?: readonly string[]; // Legacy host snapshots.
  history?: DealHistory;
  target: number;
  players: readonly Seat[];
  clues: readonly Clue[];
  setterReady: boolean;
  scoringUnavailable?: boolean;
  remaining: number;
  pending: ScoreRequest | null;
}
const clueTicks = 90 * 60;
const guessTicks = 45 * 60;
const scoreTimeout = 10 * 60;
export const scoreDelay = 30;
export const lowClueFeedback = 'Below target. Try another clue.';
export const answersDelay = 39;
export const revealDuration = 5 * 60;

// Bank positions are stable save IDs. Append new entries after the existing bank.
const slots = new Map(bank.map((entry, index) => [entry.word, index]));
const recentLimit = 80; // Maximum turns in one match.
interface DealHistory extends Record<string, number[]> { counts: number[]; recent: number[] }

export function validWordHistory(value: unknown): value is string[] | DealHistory {
  if (Array.isArray(value)) return value.length <= bank.length && value.every(word => typeof word === 'string')
    && new Set(value).size === value.length;
  if (!value || typeof value !== 'object' || Object.keys(value).length !== 2 || !('counts' in value) || !('recent' in value)) return false;
  return Array.isArray(value.counts) && value.counts.length <= bank.length
    && value.counts.every(count => Number.isSafeInteger(count) && count >= 0)
    && Array.isArray(value.recent) && value.recent.length <= recentLimit
    && value.recent.every(id => Number.isInteger(id) && id >= 0 && id < bank.length);
}

function readHistory(value: unknown): DealHistory {
  if (!validWordHistory(value)) return { counts: [], recent: [] };
  if (!Array.isArray(value)) return value;
  const ids = value.flatMap(word => slots.get(word) ?? []);
  const seen = new Set(ids);
  return { counts: bank.map((_, index) => Number(seen.has(index))), recent: ids.slice(-recentLimit) };
}

export function saveWordHistory(state: TerrainState): DealHistory {
  const previous = state.history ?? readHistory(state.previousWords);
  const counts = bank.map((_, index) => previous.counts[index] ?? 0);
  const recent = [...previous.recent];
  for (const { word } of state.turns.slice(0, state.round + 1)) {
    const id = slots.get(word);
    if (id === undefined) continue;
    counts[id] = (counts[id] ?? 0) + 1;
    recent.push(id);
  }
  return { counts, recent: recent.slice(-recentLimit) };
}

export function initTerrain(seed: number, players: readonly PlayerInfo[], settings: TerrainSettings, saved?: unknown): TerrainState {
  const history = readHistory(saved);
  const recent = new Set(history.recent);
  const eligible = bank.map((entry, id) => ({ entry, id })).filter(({ entry }) => entry.maxTarget >= settings.target);
  // A stable sort preserves the seeded shuffle among equally fresh, eligible words.
  const deck = shuffled(createRng(seed), eligible).sort((a, b) =>
    (history.counts[a.id] ?? 0) - (history.counts[b.id] ?? 0) || Number(recent.has(a.id)) - Number(recent.has(b.id)));
  const turns: Turn[] = [];
  for (let lap = 0; lap < settings.turns; lap++) {
    for (const player of players) {
      const secret = deck[turns.length]?.entry;
      if (!secret) throw new Error('Turing Terrain has too few unique secrets for the match.');
      turns.push({ setter: player.id, word: secret.word, forms: secret.forms });
    }
  }
  return { pointUnit: 100, tick: 0, revision: 0, round: 0, turns, history, target: settings.target, phase: 'clue',
    players: players.map(info => seat(info, false)), clues: [], setterReady: false, remaining: clueTicks, pending: null };
}

function seat(info: PlayerInfo, joinedMidGame: boolean): Seat {
  return { info, score: 0, answer: null, feedback: '', awarded: 0, revision: 0, joinedMidGame };
}

export function turn(state: TerrainState): Turn {
  const active = state.turns[state.round];
  if (!active) throw new Error('Turing Terrain has no scheduled turn.');
  return active;
}

export function wordKey(value: string): string {
  return value.normalize('NFKC').trim().toLowerCase();
}
function words(value: string): string[] {
  return wordKey(value).match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
}
function clueReason(state: TerrainState, clue: string): string {
  if (clue.length > 64) return 'Use at most 64 characters.';
  // Count space-separated names, including initials, abbreviations and city qualifiers.
  const pieces = clue.split(/\s+/u);
  if (pieces.length > 3 || pieces.some(piece => !/^[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:[.’'-][\p{L}\p{M}\p{N}]+)*\.?,?$/u.test(piece))) {
    return 'Use one to three words.';
  }
  const tokens = words(clue);
  if (turn(state).forms.some(form => tokens.includes(form))) return 'That clue contains the secret word.';
  const key = tokens.join(' ');
  if (state.clues.some(entry => words(entry.text).join(' ') === key)) return 'That clue has already been used.';
  return '';
}

export function controlId(state: TerrainState): string {
  return `terrain-${state.phase}-${String(state.round + 1)}`;
}

function updateSeat(state: TerrainState, id: string, change: Partial<Seat>): TerrainState {
  return { ...state, players: state.players.map(player => player.info.id === id
    ? { ...player, ...change, revision: Math.max(state.revision, player.revision) + 1 } : player) };
}

function setPhase(state: TerrainState, phase: TerrainPhase, remaining: number): TerrainState {
  // Permanent departures can end a turn between two simulation ticks.
  const revision = state.players.reduce((latest, player) => Math.max(latest, player.revision), state.revision) + 1;
  return { ...state, phase, remaining, pending: null, scoringUnavailable: false, revision };
}

function submit(state: TerrainState, action: PlayerAction): TerrainState {
  if (action.control !== controlId(state) || typeof action.value !== 'string') return state;
  const player = state.players.find(p => p.info.id === action.player);
  if (!player) return state;
  const text = action.value.normalize('NFKC').trim().replace(/\s+/gu, ' ');
  const active = turn(state);
  if (state.phase === 'guess' && active.setter !== action.player && player.answer === null) {
    if (!text || text.length > 64 || /[\p{C}]/u.test(text)) {
      return updateSeat(state, action.player, { feedback: 'Enter a guess of up to 64 characters.' });
    }
    return updateSeat(state, action.player, { answer: text, feedback: '' });
  }
  if (state.phase !== 'clue' || (state.remaining <= 0 && !state.scoringUnavailable) || state.pending || active.setter !== action.player) return state;
  const feedback = clueReason(state, text);
  const next = updateSeat(state, action.player, { feedback });
  if (feedback) return next;
  return { ...next, pending: { round: state.round, submitted: state.tick, remainingAtSubmission: state.remaining, clue: text, word: active.word } };
}

function applyScore(state: TerrainState, event: ScoreEvent | undefined): TerrainState {
  const request = state.pending;
  if (!request || event?.round !== request.round || request.submitted !== event.submitted) return state;
  const setterId = turn(state).setter;
  const belowTarget = event.score !== null && event.score < state.target;
  const checked = updateSeat({ ...state, pending: null }, setterId,
    {
      feedback: event.score === null ? 'Gemma unavailable. Clock paused. Retry your clue.' : belowTarget ? lowClueFeedback : '',
    });
  if (event.score === null) return { ...checked, remaining: request.remainingAtSubmission ?? state.remaining, scoringUnavailable: true };
  const clues = [...checked.clues, { text: request.clue, score: event.score, tick: checked.tick }];
  return event.score >= state.target
    ? setPhase({ ...checked, clues }, 'guess', guessTicks)
    : { ...checked, clues, scoringUnavailable: false };
}

function settleWinners(state: TerrainState): TerrainState {
  const active = turn(state);
  const guessers = state.players.filter(p => p.info.id !== active.setter);
  const correct = new Set(guessers.filter(p => p.answer !== null && active.forms.includes(wordKey(p.answer)))
    .map(p => p.info.id));
  const players = state.players.map(p => {
    if (p.info.id === active.setter) {
      const awarded = (guessers.length - correct.size) * setterPointsPerMiss;
      return { ...p, awarded, score: p.score + awarded };
    }
    const hit = correct.has(p.info.id);
    const awarded = hit ? correctGuessPoints + (p.lastGuessCorrect ? streakBonus : 0) : 0;
    return { ...p, awarded, score: p.score + awarded, lastGuessCorrect: hit };
  });
  return setPhase({ ...state, players }, 'reveal', revealDuration);
}

function advanceTurn(state: TerrainState): TerrainState {
  const round = state.round + 1;
  if (round >= state.turns.length) return setPhase(state, 'over', 0);
  return setPhase({ ...state, round, setterReady: false, clues: [], players: state.players.map(p => ({
    ...p, answer: null, awarded: 0, feedback: '',
  })) }, 'clue', clueTicks);
}

/** Resume old host snapshots in whole points, including boolean awards from v1. */
export function currentPoints(state: TerrainState): TerrainState {
  if (state.pointUnit === 100) return state;
  return { ...state, pointUnit: 100, players: state.players.map(p => ({
    ...p, score: p.score * 100, awarded: Number(p.awarded) * 100,
  })) };
}

/** One deterministic simulation tick. The model receipt belongs to the host's recorded input. */
export function advanceTerrain(initial: TerrainState, inputs: StepInputs, receipt?: ScoreEvent): TerrainState {
  initial = currentPoints(initial);
  if (initial.phase === 'over') return initial;
  let state = { ...initial, tick: initial.tick + 1 };
  if (state.phase === 'clue') {
    if (!state.setterReady) {
      const delivery = inputs.gameData;
      if (!delivery || typeof delivery !== 'object' || Array.isArray(delivery) || delivery.setterReady !== state.round) return state;
      state = { ...state, setterReady: true };
    }
    if (state.pending && state.tick - state.pending.submitted >= scoreTimeout) {
      state = applyScore(state, { ...state.pending, score: null });
    } else state = applyScore(state, receipt);
  }
  // The controls in this batch came from the pre-tick layout. A transition opens a fresh batch.
  if (state.phase !== initial.phase) return state;
  for (const action of inputs.actions) state = submit(state, action);
  if (state.scoringUnavailable) return state;
  state = { ...state, remaining: Math.max(0, state.remaining - 1) };
  switch (state.phase) {
    case 'clue':
      return !state.remaining && !state.pending ? setPhase(state, 'forfeit', revealDuration) : state;
    case 'guess': {
      const eligible = state.players.filter(p => p.info.id !== turn(state).setter && !inputs.disconnected.includes(p.info.id));
      return !state.remaining || (eligible.length > 0 && eligible.every(p => p.answer !== null))
        ? setPhase(state, 'answers', answersDelay) : state;
    }
    case 'answers': return state.remaining ? state : settleWinners(state);
    case 'forfeit':
    case 'reveal': return state.remaining ? state : advanceTurn(state);
    case 'over': return state;
  }
}

export function leaveTerrain(state: TerrainState, id: string): TerrainState {
  if (!state.players.some(p => p.info.id === id)) return state;
  const next = { ...state, players: state.players.filter(p => p.info.id !== id),
    turns: state.turns.filter((t, i) => i <= state.round || t.setter !== id) };
  if (state.phase === 'clue' && turn(state).setter === id) return setPhase(next, 'forfeit', revealDuration);
  return next;
}

export function joinTerrain(state: TerrainState, info: PlayerInfo): TerrainState {
  // The room queues new players until the picker; a reconnected seat already exists.
  if (state.players.some(p => p.info.id === info.id)) return state;
  return { ...state, players: [...state.players, seat(info, state.tick !== 0)] };
}
