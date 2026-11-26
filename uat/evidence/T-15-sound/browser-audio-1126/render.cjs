const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createRequire } = require('node:module');
const root = process.cwd();
const local = createRequire(path.join(root, 'package.json'));
const esbuild = local('./node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild');
const { chromium } = local('playwright');
const out = process.argv[2];
if (!out) throw Error('Supply a new directory for the reproduced capture.');
fs.mkdirSync(out);
const imports = [
  "export {RECIPES, scheduleCue, createKitchenSound} from './games/tabao-rush/host/sound'",
  "export {createSoundEngine,createMusicPlayer,rotateMusic} from './packages/platform/src/sound'",
  "export {meta} from './games/tabao-rush/src/rules/meta'"
].join('\n');
const bundle = esbuild.buildSync({stdin:{contents:imports,resolveDir:root},bundle:true,write:false,globalName:'kitchen',treeShaking:true,define:{'import.meta.env.DEV':'false'},loader:{'.css':'empty'}}).outputFiles[0].text;
const manifest = local('./assets/dist/manifest.json').music;
function asWav(pcm) {
  const header = Buffer.alloc(44);
  header.write('RIFF');header.writeUInt32LE(36+pcm.length,4);header.write('WAVEfmt ',8);header.writeUInt32LE(16,16);
  header.writeUInt16LE(1,20);header.writeUInt16LE(1,22);header.writeUInt32LE(48000,24);header.writeUInt32LE(96000,28);
  header.writeUInt16LE(2,32);header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(pcm.length,40);
  return Buffer.concat([header,pcm]);
}
(async()=>{
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addScriptTag({content:bundle});
    const assets = Object.fromEntries(Object.entries(manifest).filter(([id])=>id !== 'music-a-kopitiam').map(([id,{webm}])=>[id,{...webm,encoded:fs.readFileSync(path.join(root,'assets/dist',webm.file)).toString('base64')}]));
    const result = await page.evaluate(async assets=>{
      const {RECIPES,scheduleCue,createKitchenSound,createSoundEngine,createMusicPlayer,rotateMusic,meta}=kitchen;
      const rate=48000;
      async function render(play,effects=70,music=55,duration=1.2){
        const context=new OfflineAudioContext(1,Math.round(rate*duration),rate);
        const engine=createSoundEngine(context,{getItem:()=>JSON.stringify({effects,music})});
        await play(engine,context);
        const pcm=(await context.startRendering()).getChannelData(0);
        let peak=0,sum=0, last=-1;
        const chunks=[];
        for(let offset=0;offset<pcm.length;offset+=4096){
          const bytes=[];
          for(let i=offset;i<Math.min(pcm.length,offset+4096);i++){
            const sample=pcm[i];
            if(!Number.isFinite(sample))throw Error('Nonfinite output');
            peak=Math.max(Math.abs(sample),peak); sum+=sample*sample;
            if(Math.abs(sample)>0.0001)last=i;
            const val=Math.round(sample*32767);bytes.push(val&255,(val>>8)&255);
          }
          chunks.push(String.fromCharCode(...bytes));
        }
        return {peak,rms:Math.sqrt(sum/pcm.length),lastActiveSeconds:last/rate,data:btoa(chunks.join(''))};
      }
      const cues={};
      for(const cue of Object.keys(RECIPES))cues[cue]=await render(engine=>engine.play(scheduleCue(cue)));
      const level={id:'review'},base={phase:'play',tick:100,level,cooks:[],stations:[],kitchens:[],items:[],orderEvents:[],timer:{total:7000,remaining:6900}};
      const pickups=Array.from({length:8},(_,id)=>({id,kind:'raw',place:{kind:'held',cook:String(id)}}));
      const pickup=async(effects)=>render(engine=>{const update=createKitchenSound();update(base,engine);update({...base,tick:101,items:pickups},engine);},effects);
      const burst=await pickup(70),muted=await pickup(0);
      let indices={};const rounds=[];
      for(let i=0;i<3;i++){
        const choice=rotateMusic(indices,meta);indices=choice.indices;const id=choice.track,asset=assets[id];
        const track=await render(async(engine,ctx)=>{
          const bytes=Uint8Array.from(atob(asset.encoded),c=>c.charCodeAt(0));
          const decoded=await ctx.decodeAudioData(bytes.buffer);
          const player=createMusicPlayer(ctx,engine);player.supply(id,decoded,asset);player.select(id);player.unlock(true);
        },0,55,2);
        rounds.push({id,track});
      }
      return {cues,burst,muted,rounds};
    },assets);
    const reel=[], summary={commit:require('node:child_process').execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),browser:browser.version(),rate:48000,cues:{},rounds:[]};
    function stats(v){
      const data=Buffer.from(v.data,'base64'); const {peak,rms,lastActiveSeconds}=v;
      return {peak,rms,lastActiveSeconds,pcm16sha256:crypto.createHash('sha256').update(data).digest('hex')};
    }
    for(const [cue,v] of Object.entries(result.cues)){
      if(v.peak<0.001||v.peak>=1||v.lastActiveSeconds>1.1)throw Error(cue);
      summary.cues[cue]={startSeconds:reel.length*1.2,...stats(v)};reel.push(Buffer.from(v.data,'base64'));
    }
    summary.eightSimultaneousPickups=stats(result.burst);
    summary.eightSimultaneousPickupsMuted=stats(result.muted);
    if(result.burst.data!==result.cues.pickup.data||result.muted.peak!==0)throw Error('Unexpected stacked or muted signal');
    for(const {id,track} of result.rounds)summary.rounds.push({track:id,file:manifest[id].webm.file,...stats(track)});
    if(result.rounds.map(r=>r.id).join(',')!=='music-b-arcade,music-c-gamelan,music-b-arcade'||result.rounds.some(r=>!(r.track.rms>0.001))||result.rounds[0].track.data!==result.rounds[2].track.data||result.rounds[0].track.data===result.rounds[1].track.data)throw Error('Music rotation or output mismatch');
    fs.writeFileSync(path.join(out,'kitchen-cues.wav'),asWav(Buffer.concat(reel)));
    fs.writeFileSync(path.join(out,'music-b-c-b.wav'),asWav(Buffer.concat(result.rounds.map(r=>Buffer.from(r.track.data,'base64')))));
    fs.writeFileSync(path.join(out,'measurements.json'),JSON.stringify(summary,null,2)+'\n');
    console.log(summary.browser,Object.keys(summary.cues).length,summary.rounds.map(r=>r.rms),summary.eightSimultaneousPickupsMuted);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
