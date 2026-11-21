import { tabaoRush } from '../src/rules/game';
import { decodeHostMessage } from '../../../packages/protocol/src/channel';
import { decodePhoneFrame } from '../../../packages/protocol/src/wire';
import type { PerfTimingEvent } from '../../../packages/platform/src/harness/perf-timing';
interface Sample {player:string;sequence:number;wire?:number;applied?:boolean}
declare global {interface Window {__trPerfArm?:Sample;__trPerfFrame?:number;__trPerfRecord?:(event:PerfTimingEvent)=>void}}
/** Harness-only observation: no synthetic frames or changes to the simulation. Install before pairing. */
export function install() {
  let frame=0;
  const players=new WeakMap<RTCPeerConnection,number>();
  const playerIds=new Map<number,string>();const tick=()=>{frame++;requestAnimationFrame(tick);};requestAnimationFrame(tick);
  const emit=(stage:PerfTimingEvent['stage'],s:Sample)=>window.__trPerfRecord?.({marker:'kaki-perf-timing-v1',stage,player:s.player,sequence:s.sequence,frame,epochMs:performance.timeOrigin+performance.now()});
  // Preserve the receiver of each peer when forwarding the instrumentation wrapper.
  // eslint-disable-next-line @typescript-eslint/unbound-method
  const original=RTCPeerConnection.prototype.createDataChannel;
  RTCPeerConnection.prototype.createDataChannel=function(...args){
    const channel=original.apply(this,args);
    if(channel.label==='kaki-control'){
      const send=channel.send.bind(channel);
      channel.send=((data:string)=>{
        const decoded=decodeHostMessage(data);
        if(decoded.ok&&decoded.value.t==='seat')players.set(this,decoded.value.seat);
        send(data);
      }) as typeof channel.send;
    }
    if(channel.label==='kaki-input'){
      channel.addEventListener('message',(event:MessageEvent<unknown>)=>{
        const sample=window.__trPerfArm;if(!sample||sample.player!==playerIds.get(players.get(this) ?? 0)||sample.wire!==undefined)return;
        const decoded=decodePhoneFrame(event.data);
        if(decoded.ok&&decoded.value.kind==='input'&&(decoded.value.input.buttons&16)){
          sample.wire=decoded.value.input.seq;emit('receipt',sample);
        }
      });
    }
    return channel;
  };
  const step=tabaoRush.step.bind(tabaoRush);
  tabaoRush.step=(state,inputs,dt)=>{
    playerIds.clear();for(const player of state.players)playerIds.set(player.seat,player.id);
    const sample=window.__trPerfArm,pad=sample?inputs.frames.get(sample.player):undefined;
    if(sample&&!sample.applied&&sample.wire!==undefined&&pad&&(pad.pressed&16)&&((pad.seq-sample.wire+65536)%65536)<32768){sample.applied=true;emit('applied',sample);}
    return step(state,inputs,dt);
  };
}
