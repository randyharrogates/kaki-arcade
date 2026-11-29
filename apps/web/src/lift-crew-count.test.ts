import { expect, it, vi } from 'vitest';
import type { RoomState } from '@kaki/platform';
import type * as GameRegistry from './game-registry';
import { createHost } from './host';
import type { DialCallbacks } from './host';
import { Clock, MemoryStorage, CODE, SECRET } from './testing.fixture';

vi.mock('./game-registry', async original => {
  const actual = await original<typeof GameRegistry>();
  return { ...actual, gameMetas: actual.gameMetas.filter(game => game.id === 'lift-lobby') };
});
async function fixture(count: number, storage = new MemoryStorage()) {
  const clock = new Clock();
  let callbacks: DialCallbacks | undefined;
  let token = 0;
  const tokens = new Map<string,string>();
  const start = vi.fn<(id: string, room: RoomState) => Promise<void>>(() => Promise.resolve());
  const host = createHost({clock,storage,session:{start},mintToken:()=>String(++token).padStart(32,'0'),dial:(_credentials,cb)=>{
    callbacks=cb; return Promise.resolve({credentials:{code:CODE,hostToken:SECRET},reopened:false,stop(){ /* Test link. */ }});
  }},()=>undefined);
  await host.start();
  const cb=callbacks;
  if (!cb) throw Error('Missing dial callbacks');
  function connect(id:string) {
    if (!cb) throw Error('Missing dial callbacks');
    cb.peer(id,{sendHost(message){ if(message.t==='seat') tokens.set(id,message.seatToken); return true; },close(){ /* Test peer. */ },bindIdentity(){ /* Test peer. */ }});
  }
  function join(n:number) {
    const id='p'+String(n); connect(id);
    cb?.control(id,{v:1,t:'hello',name:id});
  }
  for(let n=1;n<=count;n++) join(n);
  function input(key:'open'|'select'|'start') { clock.advance(150); host.leaderInput('p1',key); }
  input('open'); input('select');
  function set(count:number) {
    cb?.control('p2',{v:1,t:'action',rev:0,viewRev:host.teamSetup?.revision??0,data:{control:'setting',id:'crewCount',value:count}});
  }
  const field=()=>host.teamSetup?.settings?.fields.find(f=>f.id==='crewCount');
  return {host,start,cb,join,connect,tokens,input,set,field};
}

it.each([2,4,6,8])('keeps two-crew versus available for %i players',async count=>{
  const f=await fixture(count);
  expect(f.field()).toBeUndefined();
  f.set(4);
  f.host.teamInput('p2','teams-toggle');
  if (count < 4) expect(f.field()).toBeUndefined();
  else expect(f.field()).toMatchObject({label:'Crew count',options:[{value:2,chosen:true},{value:4,chosen:false}]});
  f.input('start');
  expect(f.host.teamSetup?.teamCount).toBe(2);
  expect(f.host.teamSetup?.players.filter(p=>p.team===0)).toHaveLength(count/2);
  f.host.teamInput('p2','teams-start');
  expect(new Set(f.start.mock.calls[0]?.[1].players.map(p=>p.team))).toEqual(new Set(['red','blue']));
  f.host.stop();
});
it('keeps chosen four crews across phone reconnects, departures and a new host',async()=>{
  const storage=new MemoryStorage();
  const f=await fixture(4,storage);
  f.host.teamInput('p2','teams-toggle');
  f.cb.control('p2',{v:1,t:'action',rev:0,viewRev:f.host.teamSetup?.revision??0,data:{control:'console-menu',key:'ArrowRight'}});
  expect(f.field()).toMatchObject({options:[{chosen:false},{chosen:true}]});
  f.input('start');
  expect(f.host.teamSetup?.players.map(p=>p.team)).toEqual([0,1,2,3]);
  const token=f.tokens.get('p4');
  if(!token) throw Error('Missing issued seat token');
  f.cb.dropped('p4'); f.connect('back'); f.cb.control('back',{v:1,t:'resume',seatToken:token});
  expect(f.host.teamSetup?.players.find(p=>p.seat===4)?.team).toBe(3);
  f.cb.control('back',{v:1,t:'leave'});
  expect(f.host.teamSetup?.teamCount).toBe(2);
  f.join(5);
  expect(f.host.teamSetup?.teamCount).toBe(4);
  for(let n=6;n<=9;n++) f.join(n);
  f.host.teamInput('p2','teams-start');
  expect(f.start.mock.calls[0]?.[1].players.map(p=>p.team).sort()).toEqual(['blue','blue','gold','gold','green','green','red','red']);
  f.host.stop();
  // Fresh room on the same TV with retained host preferences.
  storage.removeItem('kaki.host-reconnect.v1');
  const next=await fixture(4,storage);
  next.host.teamInput('p2','teams-toggle');
  expect(next.field()).toMatchObject({options:[{chosen:false},{chosen:true}]});
  next.host.stop();
});
it('rejects four with fewer than four seats and never offers a three-crew option',async()=>{
  const f=await fixture(3);
  f.host.teamInput('p2','teams-toggle'); f.set(4);
  expect(f.field()).toBeUndefined();
  f.join(4); f.set(3);
  expect(f.field()).toMatchObject({options:[{value:2,chosen:true},{value:4,chosen:false}]});
  f.input('start'); expect(f.host.teamSetup?.teamCount).toBe(2); f.host.stop();
});

it('launches eight-player co-op when Teams is off, even with a saved four-crew preference', async () => {
  const f=await fixture(8);
  f.host.teamInput('p2','teams-toggle'); f.set(4); f.host.teamInput('p2','teams-toggle');
  expect(f.field()).toBeUndefined(); f.input('start');
  expect(f.start.mock.calls[0]?.[1].players.every(p=>p.team===null)).toBe(true);
  f.host.stop();
});
