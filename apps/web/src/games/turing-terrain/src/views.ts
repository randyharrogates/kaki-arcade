import type { ControllerLayout, PrivateView, Results, Secret } from '@kaki/platform';
import { controlId, currentPoints, lowClueFeedback, scoreDelay, turn } from './rules';
import type { TerrainState } from './rules';
import type { TerrainView } from './view-types';

function secretIsPublic(state: TerrainState): boolean {
  return state.phase === 'reveal' || state.phase === 'forfeit' || state.phase === 'over';
}

export function publicView(state: TerrainState): TerrainView {
  state = currentPoints(state);
  const active = turn(state);
  const guessesVisible = state.phase === 'answers' || secretIsPublic(state);
  return {
    round: state.round + 1, rounds: state.turns.length, phase: state.phase, target: state.target,
    tick: state.tick, ticksRemaining: state.remaining, setterId: active.setter,
    ...(secretIsPublic(state) ? { secret: active.word } : {}),
    clues: state.clues.map(({ text, score, tick }) => ({
      text, tick, score: state.tick - tick >= scoreDelay || guessesVisible ? score : null,
    })),
    players: state.players.map(p => ({
      ...p.info, score: p.score, awarded: Number(p.awarded), locked: p.answer !== null,
      ...(guessesVisible && p.info.id !== active.setter ? { answer: p.answer ?? '' } : {}),
    })),
  };
}

export function controllerLayout(state: TerrainState, id: string): ControllerLayout {
  const player = state.players.find(p => p.info.id === id);
  const setter = turn(state).setter === id;
  const revision = Math.max(state.revision, player?.revision ?? 0);
  const canClue = state.phase === 'clue' && setter && !state.pending && (state.remaining > 0 || state.scoringUnavailable === true);
  const canGuess = state.phase === 'guess' && !setter && player?.answer === null;
  return {
    privatePick: true, portraitRemote: true, revision, inputEpoch: state.revision,
    controls: player && (canClue || canGuess) ? [{
      kind: 'text-entry', id: controlId(state), label: canClue ? 'Your clue' : 'Your guess',
      submitLabel: canClue ? 'Send clue' : 'Lock in', maxLength: 64,
    }] : [],
  };
}

export function privateView(state: TerrainState, id: string): PrivateView | null {
  const player = state.players.find(p => p.info.id === id);
  if (!player) return null;
  const active = turn(state);
  const setter = active.setter === id;
  const revision = Math.max(state.revision, player.revision);
  const blocks: PrivateView['blocks'][number][] = [];
  if (state.phase === 'clue' && setter) {
    blocks.push({ kind: 'text', text: active.word, tone: 'title' });
    const feedback = player.feedback.startsWith('Below target.') ? lowClueFeedback : player.feedback;
    blocks.push({ kind: 'text', text: feedback || (state.pending ? 'Scoring your clue…' : 'Send one to three words.'), tone: 'note' });
  } else if (state.phase === 'clue') {
    blocks.push({ kind: 'text', text: 'Watch the clues on the TV.' });
  } else if (state.phase === 'guess') {
    const text = setter ? 'The table is guessing.' : player.answer !== null ? 'Guess locked in' : 'One private guess.';
    blocks.push({ kind: 'text', text, tone: 'title' });
    if (player.answer !== null) blocks.push({ kind: 'text', text: player.answer });
  } else {
    blocks.push({ kind: 'text', text: state.phase === 'answers' ? 'Guesses revealed' : active.word, tone: 'title' });
  }
  if (player.feedback && state.phase === 'guess') {
    blocks.push({ kind: 'text', text: player.feedback, tone: 'note' });
  }
  return { revision, blocks };
}

export function results(state: TerrainState): Results {
  state = currentPoints(state);
  return { mode: 'players', players: state.players.map(player => ({
    id: player.info.id, score: player.score, joinedMidGame: player.joinedMidGame,
    place: 1 + state.players.filter(p => p.score > player.score).length,
  })).sort((a, b) => a.place - b.place) };
}

export function secrets(state: TerrainState): Secret[] {
  const active = turn(state);
  const hidden: Secret[] = [];
  if (!secretIsPublic(state)) hidden.push({
    label: 'secret word', owner: active.setter, value: active.word,
    // Coincidental words in accepted public clues, a player's name or a revealed guess are public.
    match: (found, path) => found === active.word && (path.endsWith('.secret') || path.endsWith('blocks[0].text')),
  });
  if (state.phase === 'guess') {
    for (const p of state.players) {
      if (p.answer !== null) hidden.push({ label: `locked guess ${p.info.id}`, owner: p.info.id, value: p.answer,
        match: (found, path) => found === p.answer && path.endsWith('.answer') });
    }
  }
  return hidden;
}

export function scrambleSecrets(state: TerrainState, viewer: string | null, salt: number): TerrainState {
  const active = turn(state);
  const turns = state.turns.map((entry, index) => {
    if (index < state.round || (index === state.round && (secretIsPublic(state) || viewer === active.setter))) return entry;
    const word = `hidden word ${String(salt)} ${String(index)}`;
    return { ...entry, word, forms: [word] };
  });
  const players = state.phase === 'guess' ? state.players.map(p => p.info.id !== viewer && p.answer !== null
    ? { ...p, answer: `hidden guess ${String(salt)}` } : p) : state.players;
  return { ...state, turns, players };
}
