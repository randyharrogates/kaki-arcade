// Invoke with the passcode on stdin. Run after rendering the authoring GLBs.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash,randomBytes,pbkdf2Sync,createCipheriv} from 'node:crypto';
import {join} from 'node:path';
const [source,destination]=process.argv.slice(2);
if(!source||!destination)throw Error('Expected source and destination folders');
const pass=readFileSync(0,'utf8').trim();
if(!pass)throw Error('A passcode on stdin is required.');
mkdirSync(destination,{recursive:true});
/** @type {Record<string,string>} */
const manifest={};
const checks=[];
for(const name of ['Mei','Nur','Kavi','Jun','Sora','Rani','Yue','Mina']){
    const secret=randomBytes(32),token=secret.toString('hex'),iv=randomBytes(12);
    const filename=createHash('sha256').update(secret).digest('hex');
    checks.push(filename);
    const cipher=createCipheriv('aes-256-gcm',secret,iv);
    const bytes=readFileSync(join(source,name.toLowerCase()+'.gz'));
    writeFileSync(join(destination,filename+'.bin'),Buffer.concat([iv,cipher.update(bytes),cipher.final(),cipher.getAuthTag()]));
    manifest[name]=token;
}
const salt=randomBytes(16),iv=randomBytes(12);
const cipher=createCipheriv('aes-256-gcm',pbkdf2Sync(pass,salt,310000,32,'sha256'),iv);
const data=Buffer.concat([cipher.update(JSON.stringify(manifest)),cipher.final(),cipher.getAuthTag()]);
writeFileSync(join(destination,'catalog.bin'),Buffer.concat([salt,iv,data]));
writeFileSync(join(destination,'checks.json'),JSON.stringify(checks.sort())+'\n');
