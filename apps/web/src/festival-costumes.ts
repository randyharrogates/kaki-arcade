// Model capabilities stay on the paired host.
export const festivalCostumes = new Map<number,string>();
export const validCostume = (key: unknown): key is string => typeof key === 'string' && /^[a-f0-9]{64}$/.test(key);
export async function festivalCatalogue(passcode: string): Promise<Record<string,string>> {
  const signal = AbortSignal.timeout(9000);
  if (!globalThis.isSecureContext) {
    const reply = await fetch('/local-festival-unlock', {method:'POST', headers:{'Content-Type':'text/plain'},body:passcode,signal});
    if (!reply.ok) throw Error('Unlock failed');
    return await reply.json() as Record<string,string>;
  }
  const bytes = new Uint8Array(await (await fetch('/festival/catalog.bin', { signal })).arrayBuffer());
  const crypto = globalThis.crypto.subtle;
  const material = await crypto.importKey('raw', new TextEncoder().encode(passcode),'PBKDF2',false,['deriveKey']);
  const key = await crypto.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes.slice(0,16),iterations:310000},material,{name:'AES-GCM',length:256},false,['decrypt']);
  const plain = await crypto.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},key,bytes.slice(28));
  return JSON.parse(new TextDecoder().decode(plain)) as Record<string,string>;
}

function costumeSecret(token: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(token.match(/../g) ?? [], octet => parseInt(octet, 16));
}
async function costumeDigest(secret: Uint8Array<ArrayBuffer>): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', secret));
  return Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}

let packDigests: Promise<Set<string>> | undefined;
async function loadPackDigests(): Promise<Set<string>> {
  const response = await fetch('/festival/checks.json');
  if (!response.ok) throw Error('Cook catalogue unavailable');
  const digests: unknown = await response.json();
  if (!Array.isArray(digests) || !digests.every(validCostume)) throw Error('Invalid cook catalogue');
  return new Set(digests);
}

/** Check possession of a pack key without loading the model before Wok starts. */
export async function knownFestivalCook(token: string): Promise<boolean> {
  if (!validCostume(token)) return false;
  if (!globalThis.isSecureContext) {
    const response = await fetch('/local-festival-check', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: token });
    return response.status === 204;
  }
  packDigests ??= loadPackDigests().catch((error: unknown) => { packDigests = undefined; throw error; });
  const [known, digest] = await Promise.all([packDigests, costumeDigest(costumeSecret(token))]);
  return known.has(digest);
}

export async function festivalModel(token:string):Promise<ArrayBuffer>{
  if(!validCostume(token))throw Error('Invalid costume');
  if(!globalThis.isSecureContext){
    const res=await fetch('/local-festival-model',{method:'POST',headers:{'Content-Type':'text/plain'},body:token});
    if(!res.ok)throw Error('Unlock failed');
    return res.arrayBuffer();
  }
  const crypto=globalThis.crypto.subtle,secret=costumeSecret(token);
  const file=await costumeDigest(secret);
  const response=await fetch('/festival/'+file+'.bin');
  if(!response.ok)throw Error('Cook unavailable');
  const data=new Uint8Array(await response.arrayBuffer());
  const key=await crypto.importKey('raw',secret,'AES-GCM',false,['decrypt']);
  return crypto.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12));
}

const roomStorageKey = 'kaki:wok:festival-room';
let roomIdentity = '';
let roomCatalogue: Record<string, string> | undefined;
export let festivalPicking = false;

export function setFestivalPicking(picking: boolean) {
  festivalPicking = picking;
}

function validCatalogue(value: unknown): value is Record<string, string> {
  if (!value || typeof value !== 'object') return false;
  const names = ['Mei', 'Nur', 'Kavi', 'Jun', 'Sora', 'Rani', 'Yue', 'Mina'];
  const entries = Object.entries(value);
  return entries.length === names.length && entries.every(([name, key]) => names.includes(name) && validCostume(key))
    && new Set(Object.values(value)).size === names.length;
}

export function enterFestivalRoom(identity: string) {
  roomIdentity = identity;
  roomCatalogue = undefined;
  festivalPicking = false;
  festivalCostumes.clear();
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(roomStorageKey) ?? 'null');
    if (stored && typeof stored === 'object' && 'identity' in stored && stored.identity === identity &&
        'roster' in stored && validCatalogue(stored.roster)) roomCatalogue = stored.roster;
    else sessionStorage.removeItem(roomStorageKey);
  } catch { /* Private browsing can still use the in-memory room unlock. */ }
}

export function roomHasFestival(): boolean { return roomCatalogue !== undefined; }
export function roomCostume(head: string): string | undefined {
  return roomCatalogue?.[head.charAt(0).toUpperCase() + head.slice(1)];
}

export async function unlockFestivalRoom(code: string, stillAdmitted: () => boolean): Promise<boolean> {
  const identity = roomIdentity;
  const active = () => Boolean(identity) && roomIdentity === identity && festivalPicking && stillAdmitted();
  if (!active()) return false;
  if (roomCatalogue) return true;
  const roster = await festivalCatalogue(code);
  if (!active() || !validCatalogue(roster)) return false;
  roomCatalogue = roster;
  try { sessionStorage.setItem(roomStorageKey, JSON.stringify({ identity, roster })); } catch { /* Memory remains available. */ }
  return true;
}
