// node design-gate/lift-lobby/motion/record.mjs OUTPUT_DIRECTORY [coop|versus|reduced]
// Builds a review entry point with the real host, virtual browser routing and no live game server.
import {resolve,dirname,join,extname} from 'node:path';
import {mkdtemp,mkdir,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../..');
const webRequire=createRequire(join(root,'apps/web/package.json'));
const {build}=await import(pathToFileURL(webRequire.resolve('vite')));
const {chromium}=createRequire(join(root,'package.json'))('playwright');
const out=resolve(process.argv[2]),modes=process.argv[3]?[process.argv[3]]:['coop','versus','reduced'];
const scratch=await mkdtemp(join(tmpdir(),'ll-motion-footage-'));
await mkdir(out,{recursive:true});
await build({root:here,configFile:false,logLevel:'error',build:{outDir:scratch,emptyOutDir:false,
  reportCompressedSize:false,rollupOptions:{input:join(here,'capture.html')}}});
const browser=await chromium.launch();
try {
  for(const mode of modes) {
    const half=mode==='reduced',split=mode!=='coop';
    const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1,reducedMotion:half?'reduce':'no-preference'});
    await page.route('http://motion.local/**',async route=>{
      const rel=new URL(route.request().url()).pathname.slice(1)||'capture.html';
      const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'}[extname(rel)];
      try {await route.fulfill({body:await readFile(join(scratch,rel)),contentType:mime??'application/octet-stream'});}
      catch {await route.fulfill({status:404,body:''});}
    });
    await page.goto('http://motion.local/capture.html');await page.waitForFunction(()=>typeof window.begin==='function');
    const log=await page.evaluate(([s,h])=>window.begin(s,h),[split,half]);
    await writeFile(join(out,mode+'-inputs.json'),JSON.stringify(log));
    const bare=join(scratch,mode+'.mp4'),pcm=join(scratch,mode+'.pcm');
    const ffmpeg=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','pipe:0',
      '-c:v','libx264','-threads','2','-preset','veryfast','-crf','19','-pix_fmt','yuv420p',bare],{stdio:['pipe','ignore','inherit']});
    const done=once(ffmpeg,'close');
    for(let i=0;i<log.inputs.length;i+=2) {
      await page.evaluate(n=>{window.show(n[0]);if(n[1])window.show(n[0]+1);},[i,i+1<log.inputs.length]);
      const jpg=await page.screenshot({type:'jpeg',quality:90});
      if(!ffmpeg.stdin.write(jpg)) await once(ffmpeg.stdin,'drain');
    }
    ffmpeg.stdin.end();if((await done)[0]!==0)throw Error('Video encode failed');
    await writeFile(pcm,Buffer.from(await page.evaluate(()=>window.samples()),'base64'));
    const mux=spawn('ffmpeg',['-v','error','-y','-i',bare,'-f','s16le','-ar','44100','-ac','2','-i',pcm,
      '-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest',join(out,mode+'.mp4')],{stdio:'inherit'});
    if((await once(mux,'close'))[0]!==0)throw Error('Audio mux failed');
    await page.close();
  }
} finally {await browser.close();}
