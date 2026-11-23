import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {pathToFileURL, fileURLToPath} from 'node:url';
const root=pathToFileURL(process.cwd()+'/');
const require=createRequire(new URL('apps/web/package.json',root));
const {build}=await import(pathToFileURL(require.resolve('vite')));
const test=new URL('apps/web/src/tabao-tutorial-ring.dom.test.ts',root);
const source=readFileSync(new URL('games/tabao-rush/host/tutorial-ring-fixture.ts',root),'utf8');
const literal=source.match(/return (`[\s\S]*?`);/)[1];
const path=p=>fileURLToPath(new URL(p,test));
const code=new Function('path','return '+literal)(path);
for(const before of [true,false]){
const entry=path('./tutorial-ring.fixture.ts');
const result=await build({configFile:false,build:{write:false,target:'esnext',lib:{entry,formats:['es']}},plugins:[{name:'probe',resolveId:id=>id===entry?id:undefined,load:id=>id===entry?code:before&&id.endsWith('/versus-model.ts')?readFileSync(id,'utf8').replace("from './plaque-depth'","from './cook-drawing'"):undefined}]});
console.log(before?'BEFORE':'AFTER',(Array.isArray(result)?result[0]:result).output.filter(c=>c.type==='chunk').map(c=>({name:c.fileName,pixi:Object.keys(c.modules).filter(m=>m.includes('pixi')).length})));
}
