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
import { liftStageMusic, pitch, scoreBeats, scores, type Note } from './score';
export { liftStageMusic } from './score';

function tone(ctx: SoundContext, output: SoundNode, when: number, hz: number, length: number, level: number, wave = 'sine', endHz = hz, attack = 0.006) {
  const oscillator = ctx.createOscillator(), gain = ctx.createGain();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime?.(hz, when);
  oscillator.frequency.exponentialRampToValueAtTime?.(endHz, when + length);
  gain.gain.value = .00001;
  gain.gain.setValueAtTime(0.00001, when);
  gain.gain.exponentialRampToValueAtTime(level, when + attack);
  gain.gain.exponentialRampToValueAtTime(level*.30, when + attack + (length-attack)*.36);
  gain.gain.exponentialRampToValueAtTime(0.00001, when + length);
  oscillator.connect(gain); gain.connect(output);
  oscillator.addEventListener('ended', () => { oscillator.disconnect(); gain.disconnect(); });
  oscillator.start(when); oscillator.stop(when + length);
}

type Texture = 'cloth'|'paper'|'wood'|'steel'|'rain'|'air'|'sole';
const textures=new WeakMap<SoundContext, Map<Texture,AudioBuffer>>();
const colours:Record<Texture,readonly [number,number]> = {
  cloth:[290,1300],paper:[650,4100],wood:[170,1180],steel:[1800,6400],rain:[880,3600],air:[200,2200],sole:[130,780],
};
/** Seeded, band-limited friction shared by drums and foley. At most seven mono
 * buffers per context; each transient owns just a source and its finite envelope. */
function friction(ctx:SoundContext,out:SoundNode,at:number,kind:Texture,length:number,level:number,attack=.005) {
  const web=ctx as SoundContext & Partial<Pick<BaseAudioContext,'createBuffer'|'createBufferSource'|'sampleRate'>>;
  if(!web.createBuffer || !web.createBufferSource || !web.sampleRate) return;
  let bank=textures.get(ctx);
  if(!bank){bank=new Map();textures.set(ctx,bank);}
  let buffer=bank.get(kind);
  if(!buffer){
    const rate=web.sampleRate;
    buffer=web.createBuffer(1,Math.ceil(rate*.75),rate);
    const data=buffer.getChannelData(0);
    const [low,high]=colours[kind];
    const slow=1-Math.exp(-2*Math.PI*low/rate),fast=1-Math.exp(-2*Math.PI*high/rate);
    let a=0,b=0,seed=137+low,energy=0;
    for(let i=0;i<data.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const sample=seed/2147483648-1;
      a+=slow*(sample-a);b+=fast*(sample-b);
      data[i]=b-a;energy+=(b-a)**2;
    }
    const normal=.32/Math.sqrt(energy/data.length);
    for(let i=0;i<data.length;i++)data[i]=(data[i]??0)*normal;
    bank.set(kind,buffer);
  }
  const src=web.createBufferSource(),gain=ctx.createGain();
  src.buffer=buffer;src.connect(gain as GainNode);gain.connect(out);
  gain.gain.value = .00001;
  gain.gain.setValueAtTime(.00001,at);
  gain.gain.exponentialRampToValueAtTime(level,at+attack);
  gain.gain.exponentialRampToValueAtTime(level*.38,at+attack+(length-attack)*.42);
  gain.gain.exponentialRampToValueAtTime(.00001,at+length);
  src.onended=()=>{src.disconnect();gain.disconnect();};
  src.start(at,0,length);
}

function playNote(ctx:SoundContext,output:SoundNode,when:number,n:Note){
  const {frequency:hz,length:len,volume:vol}=n;
  const partial=(ratio:number,time:number,gain:number,wave='sine',attack=.006)=>{
    tone(ctx,output,when,hz*ratio,time,vol*gain,wave,hz*ratio,attack);
  };
  switch(n.voice){
    case 'kick':
      tone(ctx,output,when,132,.19,vol,'sine',51,.004);
      friction(ctx,output,when,'sole',.027,vol*.38);break;
    case 'shaker':friction(ctx,output,when,'paper',.078,vol,.015);break;
    case 'rim':
      partial(1.18,.06,.48,'triangle');
      friction(ctx,output,when,'wood',.08,vol*1.9);break;
    case 'bass':
      partial(1,len,.76,'triangle',.015);partial(2,len*.55,.29);break;
    case 'keys':
      partial(1,len,.81,'sine',.018);partial(2,len*.63,.29);
      partial(3.004,len*.29,.12);break;
    case 'felt':
      partial(1,len,.87,'triangle',.012);partial(2.002,len*.6,.22);
      friction(ctx,output,when,'cloth',.039,vol*.22);break;
    case 'mallet':
      partial(1,len,.9);partial(2.72,len*.28,.27);partial(4.1,.045,.1);break;
    case 'vibes':
      partial(1,len*1.18,.82);partial(3.98,len*.42,.17);
      tone(ctx,output,when+.075,hz*.998,len*.79,vol*.21,'sine',hz*.998,.035);break;
    case 'guitar':
      partial(1,len,.71,'triangle');partial(2,len*.67,.37);
      friction(ctx,output,when,'paper',.03,vol*.36);break;
    case 'reed':
      partial(1,len,.75,'triangle',.045);partial(3,len*.85,.13,'sine',.027);
      friction(ctx,output,when,'cloth',len*.64,vol*.13,.025);break;
  }
}

export function liftMusicBeat(stage: number, beat: number): SoundCue {
  const score = scores[stage - 1] ?? scores[0];
  return (ctx, time, output) => {
    for (const note of score?.[beat % scoreBeats] ?? []) playNote(ctx, output, time + note.at, note);
  };
}

export type LiftCue = 'grip' | 'lift' | 'set-down' | 'scrape' | 'throw' | 'land' | 'bump' | 'delivery' | 'warning' | 'finish' | 'catch' | 'gate' | 'help' | 'fold' | 'unlock' | 'wheel' | 'step' | 'wet-step' | 'tile-step' | 'corridor-step' | 'wet-wheel' | 'blocked' | 'glass' | 'hazard-bell' | 'gust' | 'thunder' | 'machinery' | 'fall' | 'rescue';
const resonance: Partial<Record<Kind,number>> = {
  box:.72, crate:.82, sofa:.58, bed:.76, chiller:1.6, washer:1.45, trolley:1.8, fan:1.3, piano:.9,
};
const surfaces:Partial<Record<Kind,Texture>> = {box:'paper',sofa:'cloth',bed:'cloth',chiller:'steel',washer:'steel',trolley:'steel',fan:'steel'};
export function liftEffect(cue: LiftCue, side = 0, material?: Kind, afterLower = false, level = 1): SoundCue {
  return (ctx, time, bus) => {
    const stereo = ctx as SoundContext & { createStereoPanner?: () => SoundNode & {pan:{value:number}} };
    const pan = side ? stereo.createStereoPanner?.() : undefined;
    const out = pan ?? bus;
    if (pan) {
      pan.pan.value = side * 0.42;
      pan.connect(bus);
    }
    const pitchScale = material ? resonance[material] ?? 1 : 1;
    const strike = (at: number, hz: number, end: number, length: number, vol: number, wave = 'sine') => { tone(ctx,out,time + at,hz*pitchScale,length,vol*level,wave,end*pitchScale); };
    const surface = material ? surfaces[material] ?? 'wood' : 'wood';
    const brush = (at:number, texture:Texture, length:number, gain:number, attack=.005) => {
      friction(ctx,out,time+at,texture,length,gain*level,attack);
    };
    switch (cue) {
      case 'step': case 'wet-step':
        brush(0,cue==='wet-step'?'rain':'sole',.09,.15);
        strike(0,cue==='wet-step'?330:170,74,.055,.035,'triangle'); break;
      case 'tile-step':
        brush(.022,'sole',.068,.11);
        // Hard sole on glazed tile, followed by a quieter stall-front reflection.
        strike(0, 270, 122, .052, .055, 'triangle');
        strike(.025, 1040, 510, .037, .026);
        break;
      case 'corridor-step':
        brush(.035,'cloth',.13,.16,.018);
        // Soft slipper contact and a short scuff along the concrete landing.
        strike(0, 165, 70, .074, .048);
        strike(.040, 460, 185, .067, .018, 'triangle');
        break;
      case 'wheel': case 'wet-wheel':
        brush(0,cue==='wet-wheel'?'rain':'wood',.14,.16,.02);
        if (cue==='wet-wheel') strike(.015,1160,400,.075,.03,'triangle');
        strike(0,380,300,.055,.044,'triangle'); strike(.05,430,310,.045,.032); break;
      case 'blocked':
        strike(0,380,325,.085,.15,'triangle'); strike(.105,265,190,.12,.14,'triangle'); break;
      case 'help':
        strike(0,310,240,.075,.10,'triangle'); strike(.09,235,190,.08,.07); break;
      case 'catch':
        brush(0,surface,.14,.29);
        strike(0,265,113,.08,.18); strike(.035,530,700,.10,.11,'triangle'); break;
      case 'gate':
        brush(.03,'steel',.22,.16,.03);
        strike(0,332,440,.14,.16); strike(.11,554,660,.19,.13); break;
      case 'fold':
        brush(0,'wood',.19,.24,.04);
        strike(0,230,107,.12,.16,'triangle'); strike(.12,1250,414,.055,.08); break;
      case 'hazard-bell':
        strike(0,740,700,.11,.10); strike(.17,990,920,.16,.10); break;
      case 'thunder':
        brush(0,'steel',.071,.59);brush(.035,'sole',.52,.60,.025);
        strike(0,172,46,.32,.17,'triangle'); strike(.095,81,35,.38,.12); break;
      case 'gust':
        brush(0,'air',.59,.55,.15);
        strike(0,280,640,.26,.045,'triangle'); strike(.17,510,185,.34,.065,'triangle'); break;
      case 'machinery':
        brush(.015,'steel',.22,.25,.04);brush(.20,'wood',.08,.16);
        strike(0,190,105,.13,.095,'triangle'); strike(.11,230,135,.16,.07,'triangle'); break;
      case 'fall':
        brush(0,'air',.38,.36,.06); strike(.035,510,90,.34,.17); break;
      case 'rescue':
        brush(0,'cloth',.15,.24); strike(.015,349,349,.15,.16); strike(.13,523,523,.23,.15); break;
      case 'glass':
        brush(0,'steel',.12,.49); brush(.11,'steel',.10,.20);
        strike(0,2480,1490,.09,.17,'triangle');
        strike(.028,1750,890,.13,.14,'triangle');
        strike(.066,3070,1280,.08,.09,'sine');
        break;
      case 'unlock':
        strike(0,440,440,.15,.14); strike(.07,554,554,.20,.14); break;
      case 'grip':
        brush(0,surface,.11,.36); strike(.025,410,210,.055,.12,'triangle'); break;
      case 'lift':
        brush(0,surface,.19,.30,.032); strike(0,172,214,.12,.14,'triangle'); strike(.10,332,415,.15,.12); break;
      case 'set-down':
        brush(0,surface,.12,.28);
        strike(0,720,450,.045,.075,'triangle');
        strike(0,166,69,0.16,0.34); strike(0.022,375,216,0.09,0.08,'triangle'); break;
      case 'throw':
        brush(0,'air',.23,.49,.055); strike(.04,215,530,.17,.07); break;
      case 'land':
        brush(0,surface,.19,.47); brush(.122,surface,.075,.15);
        strike(0,112,48,0.24,0.38); strike(0.014,420,144,0.095,0.17,'triangle');
        strike(0.14,151,71,0.075,0.09); break;
      case 'scrape':
        brush(0,surface,.20,.48,.027); strike(0,185,79,.115,.12,'triangle');
        strike(.028,550,245,.13,.06,'triangle'); break;
      case 'bump':
        brush(0,surface,.12,.36);
        strike(0,190,65,0.13,0.29,'triangle');
        strike(0.014,940,320,0.062,0.13,'triangle'); break;
      case 'delivery':
        brush(0,'paper',.07,.25);
        if (afterLower) strike(0,166,69,.16,.34);
        [69,73,76,81].forEach((key,i) => { strike(i*0.065,pitch(key),pitch(key),0.28,0.20); }); break;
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
  const stage = liftStageMusic[next.stage-1] ?? {bpm:106};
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
  const active = next.arenas.flatMap((arena,pane) => {
    const before = previous.arenas.find(a => a.team === arena.team);
    if (!before) return [];
    const effect = crewEffect(before,arena,previous.tick,next);
    if (effect) {
      const local=effect.contactPan??0;
      const side=next.arenas.length===1 ? local : (pane%2===0 ? -1 : 1)+local*.35;
      return [{effect,side}];
    }
    return [];
  });
  for (const {effect,side} of active) {
    sound.play(liftEffect(effect.cue,side,effect.material,effect.afterLower,1/Math.sqrt(active.length)),'effects');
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

  if (!next.over && next.tick-previousTick<8) {
    const changes = (current:{fall?:unknown},prior:{fall?:unknown}|undefined) =>
      prior && (!!current.fall !== !!prior.fall) ? (current.fall ? 'fall' : 'rescue') : undefined;
    for (const m of arena.movers) {
      const transition=changes(m,before.movers.find(p=>p.id===m.id));
      if (m.connected && transition) return {cue:transition};
    }
    for (const item of arena.items) {
      const transition=changes(item,before.items[item.id]);
      if (transition) return {cue:transition,material:item.kind};
    }
  }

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
