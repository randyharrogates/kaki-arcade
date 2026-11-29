import { unpackKitchenModel } from './kitchen-model-decode';
import {festivalModel,validCostume} from './festival-costumes';
const models=import.meta.glob<string>('../../../assets/src/models/kitchen/*.gz',{eager:true,query:'?url',import:'default'});
const cache=new Map<string,Promise<ArrayBuffer>>();
export function modelSource(style:string,festival?:string):string|undefined {
  return festival??models['../../../assets/src/models/kitchen/'+style+'.gz'];
}
export function modelBytes(source:string):Promise<ArrayBuffer>{
  const previous=cache.get(source);
  if(previous)return previous;
  const load=async()=>{
    let bytes:ArrayBuffer;
    if(validCostume(source))bytes=await festivalModel(source);
    else{const res=await fetch(source);if(!res.ok)throw Error('Cook unavailable');bytes=await res.arrayBuffer();}
    if(new Uint8Array(bytes)[0]===0x1f)bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    return unpackKitchenModel(bytes);
  };
  const task=load().catch((error:unknown)=>{cache.delete(source);throw error;});
  cache.set(source,task);return task;
}
