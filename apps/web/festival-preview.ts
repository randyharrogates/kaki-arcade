// WebCrypto is unavailable on a plain HTTP LAN origin. Development preview only.
import type {Plugin} from 'vite';
import {readFile} from 'node:fs/promises';
import {pbkdf2,createDecipheriv,createHash} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(pbkdf2);
export function festivalPreview():Plugin {
  return {name:'local-festival-unlock',configResolved(config){config.server.fs.deny.push('**/*.blend');},configureServer(server){
    for(const mode of ['unlock','model','check'])server.middlewares.use('/local-festival-'+mode,(req,res)=>{void (async()=>{
      if(req.method!=='POST'||req.headers.origin!==('http://'+(req.headers.host??''))){res.statusCode=403;res.end();return;}
      try {
        let pass='';for await(const chunk of req){pass+=String(chunk);if(pass.length>96)throw Error('Too long');}
        if(mode!=='unlock'&&!/^[0-9a-f]{64}$/.test(pass))throw Error('Invalid key');
        const secret=Buffer.from(pass,'hex');
        const digest=mode!=='unlock'?createHash('sha256').update(secret).digest('hex'):'';
        const filename=mode!=='unlock'?digest+'.bin':'catalog.bin';
        const path=server.config.publicDir+'/festival/'+filename;
        res.setHeader('Cache-Control','no-store');
        if(mode==='check'){
          const checks:unknown=JSON.parse(await readFile(server.config.publicDir+'/festival/checks.json','utf8'));
          if(!Array.isArray(checks)||!checks.includes(digest))throw Error('Unknown cook');
          res.statusCode=204;
          res.end();
          return;
        }
        const pack=await readFile(path);
        const key=mode==='model'?secret:await derive(pass,pack.subarray(0,16),310000,32,'sha256');
        const cipher=createDecipheriv('aes-256-gcm',key,mode==='model'?pack.subarray(0,12):pack.subarray(16,28));cipher.setAuthTag(pack.subarray(-16));
        const plain=Buffer.concat([cipher.update(pack.subarray(mode==='model'?12:28,-16)),cipher.final()]);
        res.setHeader('Content-Type',mode==='model'?'model/gltf-binary':'application/json');res.end(plain);
      }catch{res.statusCode=403;res.end();}
    })();});
  }};
}
