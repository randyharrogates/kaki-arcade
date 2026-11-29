// WebCrypto is unavailable on a plain HTTP LAN origin. Development preview only.
import type {Plugin} from 'vite';
import {readFile} from 'node:fs/promises';
import {pbkdf2,createDecipheriv,createHash} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(pbkdf2);
export function festivalPreview():Plugin {
  return {name:'local-festival-unlock',configResolved(config){config.server.fs.deny.push('**/*.blend');},configureServer(server){
    for(const mode of ['unlock','model'])server.middlewares.use('/local-festival-'+mode,(req,res)=>{void (async()=>{
      if(req.method!=='POST'||req.headers.origin!==('http://'+(req.headers.host??''))){res.statusCode=403;res.end();return;}
      try {
        let pass='';for await(const chunk of req){pass+=String(chunk);if(pass.length>96)throw Error('Too long');}
        if(mode==='model'&&!/^[0-9a-f]{64}$/.test(pass))throw Error('Invalid key');
        const secret=Buffer.from(pass,'hex');
        const filename=mode==='model'?createHash('sha256').update(secret).digest('hex')+'.bin':'catalog.bin';
        const pack=await readFile(server.config.publicDir+'/festival/'+filename);
        const key=mode==='model'?secret:await derive(pass,pack.subarray(0,16),310000,32,'sha256');
        const cipher=createDecipheriv('aes-256-gcm',key,mode==='model'?pack.subarray(0,12):pack.subarray(16,28));cipher.setAuthTag(pack.subarray(-16));
        const plain=Buffer.concat([cipher.update(pack.subarray(mode==='model'?12:28,-16)),cipher.final()]);
        res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type',mode==='model'?'model/gltf-binary':'application/json');res.end(plain);
      }catch{res.statusCode=403;res.end();}
    })();});
  }};
}
