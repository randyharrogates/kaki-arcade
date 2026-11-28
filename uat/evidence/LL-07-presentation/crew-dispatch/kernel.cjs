const fs=require('node:fs'), path=require('node:path'),vm=require('node:vm');
const root=process.env.KAKI_REPO||process.cwd(),game=path.join(root,'apps/web/src/games/lift-lobby/src');
const ts=require(path.join(root,'node_modules/typescript')),modules={};
function load(name){
 if(modules[name])return modules[name];
 const file=name==='@kaki/platform'?path.join(root,'packages/platform/src/game/types.ts'):path.join(game,name+(name.endsWith('.json')?'':'.ts'));
 if(file.endsWith('.json'))return modules[name]=JSON.parse(fs.readFileSync(file));
 const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
 const out=modules[name]={};vm.runInThisContext('(function(exports,require){'+source+'})',{filename:file})(out,n=>load(n.replace(/^\.\//,'')));return out;
}
const {initLift,advanceLift}=load('rules'),{inside,overlaps,bodyOf}=load('geometry'),{STAGES,FURNITURE}=load('stages');
const roster=v=>Array.from({length:8},(_,i)=>({id:'p'+(i+1),seat:i+1,name:'Mover '+(i+1),colour:'seat-'+(i+1),...(v?{team:i<4?0:1}:{})}));
const start=(v)=>initLift(roster(v),{stage:1},v,{},0);
const frame=(x=0,y=0,pressed=0)=>({axes:[x,y,0,0],pressed,held:0,released:0,age:0,seq:0});
const step=(s,inputs)=>advanceLift(s,{frames:new Map(inputs),actions:[],disconnected:[],leader:null,connected:new Map(roster(s.mode==='versus').map(p=>[p.id,true]))});
module.exports={start,step,frame,inside,overlaps,bodyOf,stage:STAGES[0],FURNITURE,game};
