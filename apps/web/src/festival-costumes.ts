// Only the paired host learns the selected asset capability.
export const festivalCostumes = new Map<number,string>();
export const validCostume = (key: unknown): key is string => typeof key === 'string' && /^[a-f0-9]{64}$/.test(key);
export async function festivalCatalogue(passcode: string): Promise<Record<string,string>> {
  if (!globalThis.isSecureContext) {
    const reply = await fetch('/local-festival-unlock', {method:'POST', headers:{'Content-Type':'text/plain'},body:passcode});
    if (!reply.ok) throw Error('Unlock failed');
    return await reply.json() as Record<string,string>;
  }
  const bytes = new Uint8Array(await (await fetch('/festival/catalog.bin')).arrayBuffer());
  const crypto = globalThis.crypto.subtle;
  const material = await crypto.importKey('raw', new TextEncoder().encode(passcode),'PBKDF2',false,['deriveKey']);
  const key = await crypto.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes.slice(0,16),iterations:310000},material,{name:'AES-GCM',length:256},false,['decrypt']);
  const plain = await crypto.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},key,bytes.slice(28));
  return JSON.parse(new TextDecoder().decode(plain)) as Record<string,string>;
}

export async function festivalModel(token:string):Promise<ArrayBuffer>{
  if(!validCostume(token))throw Error('Invalid costume');
  if(!globalThis.isSecureContext){
    const res=await fetch('/local-festival-model',{method:'POST',headers:{'Content-Type':'text/plain'},body:token});
    if(!res.ok)throw Error('Unlock failed');
    return res.arrayBuffer();
  }
  const crypto=globalThis.crypto.subtle,secret=Uint8Array.from(token.match(/../g)??[],v=>parseInt(v,16));
  const digest=new Uint8Array(await crypto.digest('SHA-256',secret));
  const file=Array.from(digest,v=>v.toString(16).padStart(2,'0')).join('');
  const response=await fetch('/festival/'+file+'.bin');
  if(!response.ok)throw Error('Cook unavailable');
  const data=new Uint8Array(await response.arrayBuffer());
  const key=await crypto.importKey('raw',secret,'AES-GCM',false,['decrypt']);
  return crypto.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12));
}

export function phoneCostume(room:string):{roster:Record<string,string>|null,selected:string}{
  try{
    const stored=JSON.parse(sessionStorage.getItem('festival:'+room)??'null') as {roster:Record<string,string>,selected:string}|null;
    if(stored?.roster && Object.values(stored.roster).every(validCostume))return stored;
  }catch{ /* Storage may be unavailable on a private controller. */ }
  return {roster:null,selected:''};
}
export function savePhoneCostume(room:string,value:unknown):void {
  try{
    if(value===null)sessionStorage.removeItem('festival:'+room);
    else sessionStorage.setItem('festival:'+room,JSON.stringify(value));
  }catch{ /* The current picker continues to work in memory. */ }
}
