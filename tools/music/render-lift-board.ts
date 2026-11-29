// Run from the repo with Node 24, local Playwright Chromium and ffmpeg on PATH.
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

interface Clip {name:string; title?:string; stage?:number; bpm?:number; effect?:string; mix?:boolean; replay?:boolean; muted?:'music'|'effects'|'both'}
type SynthCue = (context: OfflineAudioContext, time: number, output: AudioNode) => void;
declare global {
  interface Window {
    liftAudioBoard: {
      createSoundEngine:(ctx:OfflineAudioContext)=>{play:(cue:SynthCue,channel:'music'|'effects')=>void};
      replayDelivery: (ctx:OfflineAudioContext,music:GainNode,effects:GainNode)=>void;
      scoreBeats:number;
      liftStageMusic: {title:string; bpm:number}[];
      liftMusicBeat: (stage:number,beat:number) => SynthCue;
      liftEffect: (effect:string,side?:number,material?:string) => SynthCue;
    };
  }
}
const here = resolve(dirname(fileURLToPath(import.meta.url)), '../../design-gate/lift-lobby/audio');
const boardRoot=resolve(here,'../../..');
// Bundle the same graph Vite serves to the TV, including nested game modules and stage JSON.
const fromWeb=createRequire(join(boardRoot,'apps/web/package.json'));
interface PreviewBuild { output:{code:string}[] }
const {build}=await import(fromWeb.resolve('vite')) as {build:(options:object)=>Promise<PreviewBuild|PreviewBuild[]>};
const result=await build({
  configFile:false,logLevel:'error',root:boardRoot,
  build:{write:false,lib:{entry:join(boardRoot,'tools/music/lift-board-replay.ts'),formats:['iife'],name:'liftAudioBoard'}},
});
const bundle=(Array.isArray(result)?result[0]:result)?.output[0]?.code;
if(!bundle)throw Error('No production audio bundle');
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.addScriptTag({content:bundle});
  const clips: Clip[] = await page.evaluate(() => {
    const effects = ['grip','lift','set-down','throw','land','bump','delivery','warning','finish','catch','gate','blocked','help','fold','unlock','wheel','wet-wheel','step','wet-step','tile-step','corridor-step','scrape','glass','gust','thunder','machinery','hazard-bell','fall','rescue'];
    return [
      ...window.liftAudioBoard.liftStageMusic.map(({title,bpm}, i) => ({name:'stage-'+String(i+1), title,stage:i+1,bpm})),
      ...effects.map(effect => ({name:effect,effect})), {name:'versus-mix',stage:1,bpm:window.liftAudioBoard.liftStageMusic[0]?.bpm??106,mix:true}, {name:'lift-delivery',replay:true,mix:true}
    ];
  });
  const muteChecks: Clip[] = (['music','effects','both'] as const).map(muted=>({name:muted+' muted',replay:true,mix:true,muted}));
  for (const clip of [...clips,...muteChecks]) {
    const {bytes, peak, delta, frames, rate} = await page.evaluate(async clip => {
      const {liftEffect,liftMusicBeat} = window.liftAudioBoard;
      const rate = 24000;
      const frames = Math.round(rate * (clip.stage ? window.liftAudioBoard.scoreBeats * 60 / (clip.bpm ?? 112.5) : clip.replay ? 12 : 0.8));
      const ctx = new OfflineAudioContext(2, clip.stage ? frames * 3 : frames, rate);
      const music = ctx.createGain(), fx = ctx.createGain();
      // Typical console settings. Show isolated effects at mastering level.
      music.gain.value = clip.muted==='both' || clip.muted==='music' ? 0 : clip.mix ? 1 : 0.9;
      fx.gain.value = clip.muted==='both' || clip.muted==='effects' ? 0 : 1;
      if(clip.mix){
        const sound=window.liftAudioBoard.createSoundEngine(ctx);
        sound.play((_ctx,_when,bus)=>{music.connect(bus);},'music');
        sound.play((_ctx,_when,bus)=>{fx.connect(bus);},'effects');
      } else { music.connect(ctx.destination); fx.connect(ctx.destination); }
      if (clip.replay) window.liftAudioBoard.replayDelivery(ctx,music,fx);
      else if (clip.stage) {
        for(let cycle=0;cycle<3;cycle++) for(let beat=0;beat<window.liftAudioBoard.scoreBeats;beat++) {
          liftMusicBeat(clip.stage,beat)(ctx,(cycle * frames / rate) + beat * 60 / (clip.bpm ?? 112.5),music);
        }
        if (clip.mix) {
          const sequence: [number,string,number,string?][]=[[1,'grip',-1,'box'],[1.5,'grip',1,'sofa'],[2.1,'lift',-1,'box'],[3.2,'throw',1],[3.7,'land',1,'chiller'],[4.3,'bump',-1],[5.5,'delivery',-1],[7,'throw',1],[7.6,'delivery',1],[10,'set-down',-1,'sofa'],[12,'warning',0],[14,'fall',1],[15.25,'rescue',1],[17,'thunder',-1],[20,'glass',1],[22,'catch',1],[24,'finish',0]];
          for (const [at,cue,side,material] of sequence) liftEffect(cue,side,material)(ctx,frames/rate+at,fx);
        }
      } else liftEffect(clip.effect ?? 'grip')(ctx,0,fx);
      const rendered = await ctx.startRendering();
      const channels=[rendered.getChannelData(0),rendered.getChannelData(1)];
      const pcm=new Int16Array(frames*2); let peak=0; let delta=0;
      const start=clip.stage ? frames : 0;
      for(let c=0;c<2;c++){
        const wave=channels[c]; if (!wave) throw Error('missing channel');
        delta=Math.max(delta,Math.abs((wave[start+frames-1] ?? 0)-(wave[start] ?? 0)));
        for(let i=0;i<frames;i++) {
          const sample=wave[start+i] ?? 0; peak=Math.max(peak,Math.abs(sample));
          pcm[i*2+c]=Math.round(sample*32767);
        }
      }
      if(clip.muted==='both' ? peak!==0 : peak>=0.99 || peak<0.02 || (!clip.mix && delta>0.045)) throw Error(clip.name+' failed peak/seam check '+String(peak)+' / '+String(delta));
      const raw=new Uint8Array(pcm.buffer), chunks=[];
      for(let i=0;i<raw.length;i+=16384)chunks.push(String.fromCharCode(...raw.subarray(i,i+16384)));
      return {bytes:btoa(chunks.join('')),peak,delta,frames,rate};
    },clip);
    if (clip.muted) {console.log(clip.name,'rendered peak',peak); if(clip.muted!=='music')continue;}
    const filename=clip.muted==='music'?'handling-only':clip.name;
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','s16le','-ar',String(rate),'-ac','2','-i','pipe:0','-c:a','flac','-compression_level','8',join(here,filename+'.flac')],{input:Buffer.from(bytes,'base64')});
    console.log(clip.name, frames/rate, 's; peak', (20*Math.log10(peak)).toFixed(2),'dBFS; wrap difference', delta.toFixed(5));
  }
  const labels: Record<string,string> = {fall:'Over the edge',rescue:'Back on the landing',scrape:'Furniture scrapes a jamb',glass:'Fragile glass breaks',thunder:'Lightning strike',gust:'Crosswind',machinery:'Machinery engages','hazard-bell':'Hazard warning','tile-step':'Food court tile','corridor-step':'Corridor slippers',catch:'Catch a carton',gate:'Lift transfer',blocked:'Far landing blocked',help:'Missed handle',fold:'Stall folds',unlock:'Piano released',wheel:'Dry floor wheels','wet-wheel':'Wet apron wheels',step:'Dry footstep','wet-step':'Wet footstep','lift-delivery':'Postal lorry delivery · controller replay',grip:'Grab a handle',lift:'Partner joins the lift','set-down':'Set down',throw:'Throw',land:'Furniture lands',bump:'Furniture hits an obstacle',delivery:'Load delivered',warning:'Clock warning',finish:'Job complete','versus-mix':'Two teams on one TV'};
  const links = clips.map(c => '<li><strong>'+(labels[c.name] ?? ('Stage '+String(c.stage)+' · '+String(c.title)))+'</strong><audio controls preload="none" '+(c.stage && !c.mix?'loop':'')+' src="'+c.name+'.flac"></audio></li>');
  writeFileSync(join(here,'index.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Shift House audio</title><style>body{background:#f5efe1;color:#30291e;font:18px system-ui;margin:34px auto;max-width:960px;padding:0 21px}h1,h2{font-family:Georgia,serif}ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:13px;padding:0;list-style:none}li{border:1px solid #b8a88a;border-radius:12px;padding:13px;background:#fff9ec}strong{display:block}audio{width:100%;margin-top:8px}</style><h1>Shift House audio</h1><h2>In play</h2><p>The postal replay follows a solo controller recording into its first lorry delivery. One shared score. Handling and delivery sounds follow each team slightly left or right. The clock and results sound at the centre.</p><ul>'+links.slice(-2).join('')+'</ul><h2>Compare directions</h2><ul><li><strong>Previous stage-one arrangement</strong><audio controls preload="none" src="previous-intro.flac"></audio></li><li><strong>Handling only · same controller replay</strong><audio controls preload="none" src="handling-only.flac"></audio></li><li><strong>Selected · Keys in the Bowl</strong><audio controls preload="none" src="stage-1.flac"></audio></li></ul><p>The selected score uses swung percussion, electric piano and short melodic phrases. All instruments and physical effects are synthesized on the TV. These listening files are for this board only.</p><h2>Stage music</h2><ul>'+links.slice(0,clips.filter(c=>c.stage && !c.mix).length).join('')+'</ul><h2>Gameplay sounds</h2><ul>'+links.slice(clips.filter(c=>c.stage && !c.mix).length,-2).join('')+'</ul></html>');
} finally {await browser.close();}
