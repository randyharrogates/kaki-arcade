import { exposedToForce, forcePhase, venueForce, venueForceMuted } from '../src/venue-forces';
import { equipmentActive } from '../src/service-equipment';
import { floorHeight } from '../src/volume';
import { pointInside } from '../src/geometry';
import type { Arena } from '../src/rules';
import { FURNITURE, getStage } from '../src/stages';
import type { Kind } from '../src/stages';
import { carryMode, eventsOf } from '../src/feedback';
import type { LiftEventKind } from '../src/feedback';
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
  { title: 'Tray Return Rag', bpm: 118, shift: 3, lead: 'wood', rhythm: 'food-court' },
  { title: 'Lift Landing Lullaby', bpm: 96, shift: -2, lead: 'keys', rhythm: 'flat' },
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
    // The two later jobs have their own melodies over the campaign rhythm section.
    if ((stage.rhythm === 'food-court' || stage.rhythm === 'flat') && instrument === 0) continue;
    for (const [bar, pattern] of track.arrangement.entries()) {
      const patterns: Readonly<Record<string, number[][] | undefined>> = track.patterns;
      for (const event of patterns[pattern] ?? []) {
        const [offset = 0, key = 60, duration = 0.3, velocity = 0.6] = event;
        if ((stage.rhythm === 'wedding' || stage.rhythm === 'rain' || stage.rhythm === 'flat') && track.voice === 'clap') continue;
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
      case 'food-court': {
        const third = bar % 4 === 2 ? 3 : 4;
        const phrase = bar % 2 ? [19, 16, 12, 7, 12] : [12, 12 + third, 19, 21, 19];
        const pickups = [0, 0.75, 1.5, 2.75, 3.25];
        phrase.forEach((note, i) => {
          put(bar, pickups[i] ?? 0, 'wood', root + note, i === 2 ? 0.65 : 0.30, 0.16);
        });
        put(bar, 2.5, 'bell', root + 24, 0.16, 0.046);
        break;
      }
      case 'flat': {
        const third = bar % 4 === 2 ? 3 : 4;
        put(bar, 0, 'keys', root + (bar % 2 ? 19 : 12 + third), 1.35, 0.15);
        put(bar, 1.5, 'keys', root + (bar % 2 ? 14 : 19), 0.68, 0.12);
        put(bar, 2.5, 'keys', root + (bar % 2 ? 12 : 14), 1.28, 0.14);
        put(bar, 3.5, 'pluck', root + 7, 0.35, 0.065);
        break;
      }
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

export type LiftCue = 'grip' | 'lift' | 'set-down' | 'scrape' | 'throw' | 'land' | 'bump' | 'delivery' | 'warning' | 'finish' | 'catch' | 'gate' | 'help' | 'fold' | 'unlock' | 'wheel' | 'step' | 'wet-step' | 'tile-step' | 'corridor-step' | 'wet-wheel' | 'blocked' | 'glass' | 'hazard-bell' | 'gust' | 'thunder' | 'machinery';
const resonance: Partial<Record<Kind,number>> = {
  box:.72, crate:.82, sofa:.58, bed:.76, chiller:1.6, washer:1.45, trolley:1.8, fan:1.3, piano:.9,
};
export function liftEffect(cue: LiftCue, side = 0, material?: Kind, afterLower = false): SoundCue {
  return (ctx, time, bus) => {
    const stereo = ctx as SoundContext & { createStereoPanner?: () => SoundNode & {pan:{value:number}} };
    const pan = side ? stereo.createStereoPanner?.() : undefined;
    const out = pan ?? bus;
    if (pan) {
      pan.pan.value = side * 0.42;
      pan.connect(bus);
    }
    const pitchScale = material ? resonance[material] ?? 1 : 1;
    const strike = (at: number, hz: number, end: number, length: number, vol: number, wave = 'sine') => { tone(ctx,out,time + at,hz*pitchScale,length,vol,wave,end*pitchScale); };
    switch (cue) {
      case 'step': case 'wet-step':
        strike(0,cue==='wet-step'?330:170,74,.055,.035,'triangle'); break;
      case 'tile-step':
        // Hard sole on glazed tile, followed by a quieter stall-front reflection.
        strike(0, 270, 122, .052, .055, 'triangle');
        strike(.025, 1040, 510, .037, .026);
        break;
      case 'corridor-step':
        // Soft slipper contact and a short scuff along the concrete landing.
        strike(0, 165, 70, .074, .048);
        strike(.040, 460, 185, .067, .018, 'triangle');
        break;
      case 'wheel': case 'wet-wheel':
        if (cue==='wet-wheel') strike(.015,1160,400,.075,.03,'triangle');
        strike(0,380,300,.055,.044,'triangle'); strike(.05,430,310,.045,.032); break;
      case 'blocked':
        strike(0,380,325,.085,.15,'triangle'); strike(.105,265,190,.12,.14,'triangle'); break;
      case 'help':
        strike(0,310,240,.075,.10,'triangle'); strike(.09,235,190,.08,.07); break;
      case 'catch':
        strike(0,265,113,.08,.18); strike(.035,530,700,.10,.11,'triangle'); break;
      case 'gate':
        strike(0,332,440,.14,.16); strike(.11,554,660,.19,.13); break;
      case 'fold':
        strike(0,230,107,.12,.16,'triangle'); strike(.12,1250,414,.055,.08); break;
      case 'hazard-bell':
        strike(0,740,700,.11,.10); strike(.17,990,920,.16,.10); break;
      case 'thunder':
        strike(0,172,46,.32,.17,'triangle'); strike(.095,81,35,.38,.12); break;
      case 'gust':
        strike(0,280,640,.26,.045,'triangle'); strike(.17,510,185,.34,.065,'triangle'); break;
      case 'machinery':
        strike(0,190,105,.13,.095,'triangle'); strike(.11,230,135,.16,.07,'triangle'); break;
      case 'glass':
        strike(0,2480,1490,.09,.17,'triangle');
        strike(.028,1750,890,.13,.14,'triangle');
        strike(.066,3070,1280,.08,.09,'sine');
        break;
      case 'unlock':
        strike(0,440,440,.15,.14); strike(.07,554,554,.20,.14); break;
      case 'grip':
        strike(0,710,325,0.07,0.2,'triangle'); strike(0.035,1040,880,0.04,0.09); break;
      case 'lift':
        strike(0,180,245,0.11,0.15,'triangle'); strike(0.09,405,590,0.16,0.19); break;
      case 'set-down':
        strike(0,720,450,.045,.075,'triangle');
        strike(0,166,69,0.16,0.34); strike(0.022,375,216,0.09,0.08,'triangle'); break;
      case 'throw':
        strike(0,240,1370,0.22,0.15,'triangle'); strike(0.03,429,1680,0.2,0.07); break;
      case 'land':
        strike(0,112,48,0.24,0.38); strike(0.014,420,144,0.095,0.17,'triangle');
        strike(0.14,151,71,0.075,0.09); break;
      case 'scrape':
        strike(0,185,79,.115,.20,'sawtooth');
        strike(.028,550,245,.13,.06,'triangle'); break;
      case 'bump':
        strike(0,190,65,0.13,0.29,'triangle');
        strike(0.014,940,320,0.062,0.13,'triangle'); break;
      case 'delivery':
        if (afterLower) strike(0,166,69,.16,.34);
        [69,73,76,81].forEach((key,i) => { strike(i*0.065,pitch(key),pitch(key),0.28,0.23); }); break;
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

const eventCues: Partial<Record<LiftEventKind, LiftCue>> = {
  grip:'grip', lift:'lift', throw:'throw', land:'land', impact:'bump', shatter:'glass',
  delivery:'delivery', transfer:'gate', blocked:'blocked', miss:'help', fold:'fold', unlock:'unlock', catch:'catch',
};
const priority: readonly LiftCue[] = [
  'step','wheel','help','grip','set-down','lift','throw','land','bump','scrape','catch','blocked','gate','fold','glass','delivery','unlock',
];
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
  for (const [pane,arena] of next.arenas.entries()) {
    const before = previous.arenas.find(a => a.team === arena.team);
    if (!before) continue;
    const effect = crewEffect(before,arena,previous.tick,next);
    if (effect) {
      const local=effect.contactPan??0;
      const side=next.arenas.length===1 ? local : (pane%2===0 ? -1 : 1)+local*.35;
      sound.play(liftEffect(effect.cue,side,effect.material,effect.afterLower),'effects');
    }
  }
}

export function crewEffect(before: Arena, arena: Arena, previousTick: number, next: LiftView): {cue: LiftCue; material?: Kind; afterLower?: boolean; contactPan?:number} | undefined {
  const cursor = eventsOf(before).at(-1)?.seq ?? 0;
  let cue: LiftCue | undefined, material: Kind | undefined, contactPan:number|undefined, afterLower=false;
  for (const event of eventsOf(arena)) {
    if (event.seq<=cursor || next.tick-event.tick>12) continue;
    // Gravity produces an unowned landing. Held placement and support changes are gentler.
    if(event.kind==='impact' && event.snag===false) continue;
    const candidate = event.kind==='impact' && event.snag ? 'scrape' : event.kind==='land' && event.mover!==null ? 'set-down' : eventCues[event.kind];
    if (!candidate || cue && priority.indexOf(candidate)<priority.indexOf(cue)) continue;
    if ((candidate==='help' || candidate==='bump') && arena.events.some(e=>e.seq<event.seq
      && e.kind===event.kind && e.mover===event.mover && e.item===event.item && event.tick-e.tick<24)) continue;
    cue=candidate;
    // Stage metres follow the same left-to-right axis for both crews. Keep the local
    // position inside each team's stereo field when there are two viewports.
    contactPan=candidate==='scrape' ? Math.max(-1,Math.min(1,(event.x-10)/10)) : undefined;
    afterLower=event.kind==='delivery' && arena.events.some(e=>e.tick===event.tick && e.item===event.item && e.kind==='land' && e.mover!==null);
    material=event.item===null ? undefined : arena.items.find(i=>i.id===event.item)?.kind;
  }
  if (cue) return {cue,...(material ? {material} : {}),...(afterLower ? {afterLower} : {}),...(contactPan===undefined ? {} : {contactPan})};

  if (!next.over && arena.finishTick===null && !venueForceMuted(arena,next.tick) && next.tick-previousTick<8) {
    const site=venueForce({id:next.stage});
    if (arena.movers.some(m=>m.connected && !m.fall && exposedToForce(site,m))) {
      const {state}=forcePhase(site,next.tick);
      if (state!==forcePhase(site,previousTick).state) {
        if (state==='warning') return {cue:'hazard-bell'};
        if (state==='active') {
          if (site.kind==='lightning') return {cue:'thunder'};
          return {cue:site.kind==='gust' ? 'gust' : 'machinery'};
        }
      }
    }
  }

  // Do not backfill motion sounds after a gap between renders.
  if (next.over || next.tick-previousTick>=8 || Math.floor(next.tick/18)===Math.floor(previousTick/18)) return;
  const job=getStage(next.stage);
  const wet=equipmentActive(arena,next.tick)?undefined:job.wet;
  const moving=arena.items.find(i=>{
    if (i.delivered || Math.abs(i.vx)+Math.abs(i.vy)<=.01) return false;
    const support=carryMode(arena,i);
    return support==='dolly' || (support==='floor' && FURNITURE[i.kind].rolls && !i.vz && Math.abs(i.z-floorHeight(i,job))<.025);
  });
  if (moving) return {cue:wet && pointInside(moving,wet) ? 'wet-wheel':'wheel',material:moving.kind};
  const walking=arena.movers.find(m=>{
    const prior=before.movers.find(p=>p.id===m.id);
    const distance=prior ? Math.hypot(m.x-prior.x,m.y-prior.y) : 0;
    return m.connected && distance>.015 && distance<.65;
  });
  if (walking) {
    if (wet && pointInside(walking,wet)) return {cue:'wet-step'};
    if (next.stage === 9) return {cue:'tile-step'};
    if (next.stage === 10) return {cue:'corridor-step'};
    return {cue:'step'};
  }
  return undefined;
}
