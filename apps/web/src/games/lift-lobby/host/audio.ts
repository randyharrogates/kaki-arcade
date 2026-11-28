import type { Sound, SoundContext, SoundCue, SoundNode } from '@kaki/platform';
import type { LiftView } from '../src/index';
import source from './score';

const stages = [
  { title: 'Mind the Lift', bpm: 112.5, shift: 0, lead: 'keys', rhythm: 'walk' },
  { title: 'Five-Foot Way', bpm: 105, shift: -2, lead: 'pluck', rhythm: 'offbeat' },
  { title: 'Going Up', bpm: 120, shift: 2, lead: 'bell', rhythm: 'lift' },
  { title: 'Last Stall', bpm: 125, shift: 5, lead: 'wood', rhythm: 'market' },
  { title: 'Out of Office', bpm: 112.5, shift: -5, lead: 'reed', rhythm: 'click' },
  { title: 'One More Table', bpm: 90, shift: 3, lead: 'bell', rhythm: 'wedding' },
  { title: 'Under Cover', bpm: 100, shift: -7, lead: 'pluck', rhythm: 'rain' },
  { title: 'Tailgate Parade', bpm: 128, shift: 0, lead: 'wood', rhythm: 'finale' },
] as const;
export const liftStageMusic = stages.map(({title, bpm}) => ({title, bpm}));

interface Note { voice: string; at: number; frequency: number; length: number; volume: number }
const beatCount = source.bars * 4;
const pitch = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function tone(ctx: SoundContext, output: SoundNode, when: number, hz: number, length: number, level: number, wave = 'sine', endHz = hz, attack = 0.006) {
  const oscillator = ctx.createOscillator(), gain = ctx.createGain();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime?.(hz, when);
  oscillator.frequency.exponentialRampToValueAtTime?.(endHz, when + length);
  gain.gain.setValueAtTime(0.00001, when);
  gain.gain.exponentialRampToValueAtTime(level, when + attack);
  gain.gain.exponentialRampToValueAtTime(0.00001, when + length);
  oscillator.connect(gain); gain.connect(output);
  oscillator.addEventListener('ended', () => { oscillator.disconnect(); gain.disconnect(); });
  oscillator.start(when); oscillator.stop(when + length);
}

function playNote(ctx: SoundContext, output: SoundNode, when: number, n: Note) {
  const hz = n.frequency, len = n.length, vol = n.volume;
  switch (n.voice) {
    case 'kick': tone(ctx,output,when,119,0.14,vol,'sine',53); break;
    case 'brush':
      tone(ctx,output,when,1550,0.052,vol * 0.3,'triangle',775);
      tone(ctx,output,when,2412,0.035,vol * 0.13,'square',1927); break;
    case 'clap':
      tone(ctx,output,when,345,0.058,vol,'triangle',182);
      tone(ctx,output,when + 0.014,1273,0.043,vol * 0.22,'triangle',786); break;
    case 'bass': tone(ctx,output,when,hz,len,vol,'triangle',hz,0.018); break;
    case 'bell':
      tone(ctx,output,when,hz,len * 1.18,vol);
      tone(ctx,output,when,hz * 2.71,len * 0.42,vol * 0.32); break;
    case 'wood':
      tone(ctx,output,when,hz,len * 0.8,vol);
      tone(ctx,output,when,hz * 3.9,0.051,vol * 0.42); break;
    case 'pluck':
      tone(ctx,output,when,hz,len,vol,'triangle');
      tone(ctx,output,when,hz * 2,0.045,vol * 0.4); break;
    case 'reed': tone(ctx,output,when,hz,len * 1.13,vol * 0.78,'triangle',hz,0.026); break;
    default:
      tone(ctx,output,when,hz,len,vol);
      tone(ctx,output,when,hz * 2,len * 0.46,vol * 0.24);
  }
}

// Prepare a beat index at module load. Each arena hears the same stage arrangement.
const scores = stages.map(stage => {
  const beats: Note[][] = Array.from({length:beatCount}, () => []);
  const second = 60 / stage.bpm;
  const put = (bar: number, at: number, voice: string, note: number, duration: number, level: number) => {
    beats[bar * 4 + Math.floor(at)]?.push({voice, at:(at % 1) * second, frequency:pitch(note), length:duration * second, volume:level});
  };
  for (const [instrument, track] of source.instruments.entries()) {
    for (const [bar, pattern] of track.arrangement.entries()) {
      const patterns: Readonly<Record<string, number[][] | undefined>> = track.patterns;
      for (const event of patterns[pattern] ?? []) {
        const [offset = 0, key = 60, duration = 0.3, velocity = 0.6] = event;
        if ((stage.rhythm === 'wedding' || stage.rhythm === 'rain') && track.voice === 'clap') continue;
        if (stage.rhythm === 'offbeat' && instrument === 1 && offset < 1) continue;
        const voice = instrument === 0 ? stage.lead : track.voice;
        put(bar, offset, voice, key + stage.shift, duration + 0.12, velocity * track.gain * 0.75);
      }
    }
  }
  for (let bar = 0; bar < source.bars; bar++) {
    const bassRoot = [45,50,47,40,45,50,47,40][bar] ?? 45;
    const root = bassRoot + stage.shift;
    switch (stage.rhythm) {
      case 'walk': case 'offbeat': break;
      case 'lift': put(bar,3.5,'bell',root + (bar % 2 ? 24 : 19),0.5,0.07); break;
      case 'market': for (const b of [0.375,1.75,3.375]) put(bar,b,'wood',root + 24,0.16,0.13); break;
      case 'click': for (const b of [0.25,2.25,2.5]) put(bar,b,'clap',root,0.1,0.1); break;
      case 'wedding':
        for (const b of [0,1.5,3]) put(bar,b,'keys',root + 19,0.84,0.12);
        break;
      case 'rain':
        for (const b of [0.25,1.75,2.25,3.75]) put(bar,b,'brush',root,0.1,0.14);
        break;
      case 'finale': for (const b of [0.5,1.75,2.5,3.75]) put(bar,b,'bell',root + (b < 2 ? 19 : 24),0.22,0.12); break;
    }
  }
  return beats;
});
export function liftMusicBeat(stage: number, beat: number): SoundCue {
  const score = scores[stage - 1] ?? scores[0];
  return (ctx, time, output) => {
    for (const note of score?.[beat % beatCount] ?? []) playNote(ctx, output, time + note.at, note);
  };
}

export type LiftCue = 'grip' | 'lift' | 'set-down' | 'throw' | 'land' | 'bump' | 'delivery' | 'warning' | 'finish';
export function liftEffect(cue: LiftCue, side = 0): SoundCue {
  return (ctx, time, bus) => {
    const stereo = ctx as SoundContext & { createStereoPanner?: () => SoundNode & {pan:{value:number}} };
    const pan = side ? stereo.createStereoPanner?.() : undefined;
    const out = pan ?? bus;
    if (pan) {
      pan.pan.value = side * 0.42;
      pan.connect(bus);
    }
    const strike = (at: number, hz: number, end: number, length: number, vol: number, wave = 'sine') => { tone(ctx,out,time + at,hz,length,vol,wave,end); };
    switch (cue) {
      case 'grip':
        strike(0,710,325,0.07,0.2,'triangle'); strike(0.035,1040,880,0.04,0.09); break;
      case 'lift':
        strike(0,180,245,0.11,0.15,'triangle'); strike(0.09,405,590,0.16,0.19); break;
      case 'set-down':
        strike(0,166,69,0.16,0.34); strike(0.022,375,216,0.09,0.08,'triangle'); break;
      case 'throw':
        strike(0,240,1370,0.22,0.15,'triangle'); strike(0.03,429,1680,0.2,0.07); break;
      case 'land':
        strike(0,112,48,0.24,0.38); strike(0.014,420,144,0.095,0.17,'triangle');
        strike(0.14,151,71,0.075,0.09); break;
      case 'bump':
        strike(0,190,65,0.13,0.29,'triangle');
        strike(0.014,940,320,0.062,0.13,'triangle'); break;
      case 'delivery':
        [69,73,76,81].forEach((key,i) => { strike(i * 0.065,pitch(key),pitch(key),0.28,0.23); }); break;
      case 'warning':
        strike(0,800,745,0.082,0.17,'triangle'); strike(0.16,800,745,0.082,0.17,'triangle'); break;
      case 'finish':
        [73,76,81].forEach((key,i) => { strike(i * 0.095,pitch(key),pitch(key),0.45,0.22); });
        strike(0.19,220,220,0.47,0.16,'triangle'); break;
    }
    // The last finite voice owns the panner until all release tails have ended.
    if (pan) {
      const timer = ctx.createOscillator();
      timer.addEventListener('ended', () => { pan.disconnect(); timer.disconnect(); });
      timer.start(time); timer.stop(time + 0.72);
    }
  };
}

const actionPriority: readonly LiftCue[] = ['grip','set-down','lift','throw','land','bump','delivery'];

/** The public simulation clock owns the beat. Frozen or repeated views never retrigger audio. */
export function playLiftAudio(previous: LiftView | null, next: LiftView, sound: Sound): void {
  const stage = stages[next.stage - 1] ?? stages[0];
  const beat = Math.floor(next.tick * stage.bpm / 3600);
  const sameStage = previous?.stage === next.stage && previous.tick <= next.tick;
  if (!next.over && (!sameStage || Math.floor(previous.tick * stage.bpm / 3600) !== beat)) {
    sound.play(liftMusicBeat(next.stage, beat),'music');
  }
  if (!previous || !sameStage || previous.tick === next.tick) return;
  if (next.over && !previous.over) sound.play(liftEffect('finish'),'effects');
  else if (Math.ceil(next.remaining) < Math.ceil(previous.remaining) && next.remaining > 0 && next.remaining <= 5) {
    sound.play(liftEffect('warning'),'effects');
  }
  for (const arena of next.arenas) {
    const before = previous.arenas.find(a => a.team === arena.team);
    if (!before) continue;
    // One loudest event per team and update keeps an eight-person move intelligible.
    let priority = arena.impacts > before.impacts ? 5 : -1;
    for (const [i,item] of arena.items.entries()) {
      const prior = before.items[i];
      if (prior?.id !== item.id) continue;
      if (!prior.delivered && item.delivered) { priority = 6; break; }
      if (prior.z > 0 && item.z === 0 && !item.holders.length) priority = Math.max(priority,4);
      else if (prior.z === 0 && item.z > 0 && !item.holders.length) priority = Math.max(priority,3);
      else if (item.holders.length > prior.holders.length) priority = Math.max(priority, item.holders.length > 1 ? 2 : 0);
      else if (item.holders.length < prior.holders.length) priority = Math.max(priority,1);
    }
    const cue = priority < 0 ? undefined : actionPriority[priority];
    if (cue) sound.play(liftEffect(cue, next.arenas.length === 1 ? 0 : arena.team === 0 ? -1 : 1),'effects');
  }
}
