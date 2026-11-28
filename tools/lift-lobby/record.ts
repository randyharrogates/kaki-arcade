// node tools/lift-lobby/record.ts OUTPUT_DIRECTORY [coop|versus|reduced|crew|physics]
// Builds a review entry point with the real host, virtual browser routing and no live game server.
import {resolve,dirname,join,extname} from 'node:path';
import {mkdtemp,mkdir,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {chromium} from 'playwright';
interface CapturePage {
  begin(split:boolean,half:boolean,cast:number|null,throwJob:string|null):Promise<{inputs:{focus:[number,number]}[];events:unknown[]}>;
  show(index:number):[number,number];
  samples():Promise<string>;
}
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const here=join(root,'design-gate/lift-lobby/motion');
const webRequire=createRequire(join(root,'apps/web/package.json'));
const vite=join(dirname(webRequire.resolve('vite/package.json')),'bin/vite.js');
const output=process.argv[2],modeArg=process.argv[3];
if(!output || (modeArg && !['coop','versus','reduced','crew','physics'].includes(modeArg))) throw Error('Expected OUTPUT_DIRECTORY [coop|versus|reduced|crew|physics]');
const out=resolve(output),modes=modeArg==='physics'?['over','blocked','stack','tilt']:modeArg==='crew'?['crew-a','crew-b']:modeArg?[modeArg]:['coop','versus','reduced'];
const scratch=await mkdtemp(join(tmpdir(),'ll-motion-footage-'));
await mkdir(out,{recursive:true});
const bundle=spawn(process.execPath,[vite,'build',here,'--outDir',scratch,'--logLevel','error'],{stdio:'inherit'});
if((await once(bundle,'close'))[0]!==0) throw Error('Gameplay capture build failed');
const browser=await chromium.launch();
try {
  for(const mode of modes) {
    const throwJob = modeArg==='physics' ? mode : null;
    const half=mode==='reduced',split=throwJob===null && mode!=='coop';
    const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1,reducedMotion:half?'reduce':'no-preference'});
    await page.route('http://motion.local/**',async route=>{
      const rel=new URL(route.request().url()).pathname.slice(1)||'index.html';
      const types:Record<string,string>={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};
      const mime=types[extname(rel)];
      try {await route.fulfill({body:await readFile(join(scratch,rel)),contentType:mime??'application/octet-stream'});}
      catch {await route.fulfill({status:404,body:''});}
    });
    await page.goto('http://motion.local/index.html');await page.waitForFunction(()=>typeof (globalThis as unknown as CapturePage).begin==='function');
    const cast=mode==='crew-a'?0:mode==='crew-b'?1:null;
    const log=await page.evaluate(({split,half,cast,throwJob})=>(globalThis as unknown as CapturePage).begin(split,half,cast,throwJob),{split,half,cast,throwJob});
    const bare=join(scratch,mode+'.mp4'),pcm=join(scratch,mode+'.pcm');
    const ffmpeg=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','pipe:0',
      '-c:v','libx264','-threads','2','-preset','veryfast','-crf','19','-pix_fmt','yuv420p',bare],{stdio:['pipe','ignore','inherit']});
    const done=once(ffmpeg,'close');
    for(let i=0;i<log.inputs.length;i+=2) {
      const focus=await page.evaluate(({first,hasNext})=>{
        const view=globalThis as unknown as CapturePage;
        const pair=[view.show(first)];if(hasNext) pair.push(view.show(first+1));return pair;
      },{first:i,hasNext:i+1<log.inputs.length});
      focus.forEach((point,j)=>{const frame=log.inputs[i+j];if(frame) frame.focus=point;});
      const jpg=await page.screenshot({type:'jpeg',quality:90});
      if(!ffmpeg.stdin.write(jpg)) await once(ffmpeg.stdin,'drain');
    }
    await writeFile(join(out,mode+'-inputs.json'),JSON.stringify(log));
    ffmpeg.stdin.end();if((await done)[0]!==0)throw Error('Video encode failed');
    await writeFile(pcm,Buffer.from(await page.evaluate(()=>(globalThis as unknown as CapturePage).samples()),'base64'));
    const mux=spawn('ffmpeg',['-v','error','-y','-i',bare,'-f','s16le','-ar','44100','-ac','2','-i',pcm,
      '-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest',join(out,mode+'.mp4')],{stdio:'inherit'});
    if((await once(mux,'close'))[0]!==0)throw Error('Audio mux failed');
    await page.close();
  }
} finally {await browser.close();}
