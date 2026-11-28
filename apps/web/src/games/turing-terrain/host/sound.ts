import type { Sound, SoundContext, SoundCue, SoundNode } from '@kaki/platform';
import type { TerrainView } from '../src/view-types';

const bass = [38, 38, 34, 36, 38, 41, 36, 33] as const;
const melody = [69, 65, 64, 62, 65, 69, 67, 64] as const;

function note(context: SoundContext, output: SoundNode, midi: number, when: number, length: number, level: number, wave = 'sine') {
  const voice = context.createOscillator();
  const gain = context.createGain();
  voice.type = wave;
  voice.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(level, when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
  voice.connect(gain);
  gain.connect(output);
  voice.addEventListener('ended', () => { voice.disconnect(); gain.disconnect(); });
  voice.start(when);
  voice.stop(when + length + 0.01);
}

/** Original eight-bar bass and mallet score from the owner's table preview.
 * The game's simulation clock owns the beat. Pauses, remounts and background
 * tabs never leave an independent music interval behind. */
export function musicBeat(beat: number, guessing: boolean): SoundCue {
  const bar = Math.floor(beat / 6) % bass.length;
  const root = bass[bar] ?? 38;
  const pitch = melody[bar] ?? 69;
  const pulse = beat % 6;
  return (context, time, output) => {
    if (pulse === 0) note(context, output, root, time, 1.15, 0.15);
    if (pulse === 3) note(context, output, root + 7, time, 0.42, 0.06, 'triangle');
    if ((bar % 2 === 0 && pulse === 2) || (bar % 2 === 1 && pulse === 4)) {
      note(context, output, pitch, time, 0.82, 0.065);
      note(context, output, pitch + 12, time, 0.16, 0.012);
    }
    if (guessing && pulse % 2 === 0) note(context, output, root + 19, time, 0.09, 0.04, 'triangle');
  };
}

export type TableCue = 'deal' | 'qualify' | 'lock' | 'reveal' | 'forfeit' | 'warning' | 'countdown';
export function effect(cue: TableCue): SoundCue {
  const pitches = { deal: [72], qualify: [62, 69, 74], lock: [81], reveal: [62, 65, 69, 74], forfeit: [57, 50], warning: [76, 69], countdown: [84] }[cue];
  return (context, time, output) => {
    for (const [index, pitch] of pitches.entries()) {
      note(context, output, pitch, time + index * 0.13, cue === 'deal' || cue === 'countdown' ? 0.075 : 0.58, cue === 'deal' ? 0.06 : 0.14, cue === 'deal' ? 'triangle' : 'sine');
    }
  };
}

function qualifyingScore(view: TerrainView) {
  return view.clues.some(clue => clue.score !== null && clue.score >= view.target);
}

export function playTableAudio(previous: TerrainView | null, next: TerrainView, sound: Sound) {
  const beat = Math.floor(next.tick / 15);
  if ((next.phase === 'clue' || next.phase === 'guess') && (!previous || Math.floor(previous.tick / 15) !== beat)) {
    sound.play(musicBeat(beat, next.phase === 'guess'), 'music');
  }
  if (previous?.round !== next.round) return;
  if (next.phase === previous.phase && (next.phase === 'clue' || next.phase === 'guess')) {
    const seconds = Math.ceil(next.ticksRemaining / 60);
    const prior = Math.ceil(previous.ticksRemaining / 60);
    if (seconds < prior && seconds > 0) {
      if (seconds <= 5) sound.play(effect('countdown'));
      else if (prior > 10 && seconds <= 10) sound.play(effect('warning'));
    }
  }
  if (next.clues.length > previous.clues.length) sound.play(effect('deal'));
  if (qualifyingScore(next) && !qualifyingScore(previous)) sound.play(effect('qualify'));
  if (next.players.some(p => p.locked && !previous.players.find(prior => prior.id === p.id)?.locked)) sound.play(effect('lock'));
  if (next.phase !== previous.phase) {
    if (next.phase === 'reveal') sound.play(effect('reveal'));
    if (next.phase === 'forfeit') sound.play(effect('forfeit'));
  }
}
