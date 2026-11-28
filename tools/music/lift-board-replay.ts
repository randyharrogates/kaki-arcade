// Offline board fixture. The input recording walks a carton into the service lift, rides
// to its receiving landing and delivers it using the production tick and audio hooks.
import { BUTTON } from '../../packages/platform/src/game/types';
import type { Sound } from '../../packages/platform/src/sound';
import { advanceLift, initLift } from '../../apps/web/src/games/lift-lobby/src/rules';
import { playLiftAudio } from '../../apps/web/src/games/lift-lobby/host/audio';

export function replayDelivery(ctx: OfflineAudioContext, music: GainNode, effects: GainNode) {
  let next=initLift([{id:'solo',name:'Solo',seat:1,colour:'seat-1'}],{stage:3},false,{});
  const sound: Sound = {
    play(cue,channel) {
      cue(ctx,next.tick/60,channel==='music' ? music : effects);
    },
    getLevel(channel) { return (channel==='music' ? music : effects).gain.value*100; },
    setLevel(channel,level) { (channel==='music' ? music : effects).gain.value=level/100; },
  };
  playLiftAudio(null,next,sound);
  for(const command of 'R24 G R45 G R9 U12 F R15 D12 G R75 G'.split(' ')) {
    const action=command.charAt(0),ticks=Number(command.slice(1)) || 1;
    const axes=[Number(action==='R')-Number(action==='L'),Number(action==='D')-Number(action==='U'),0,0];
    const pressed=action==='G' ? 1<<BUTTON.FACE_BOTTOM : action==='F' ? 1<<BUTTON.FACE_RIGHT : 0;
    const frames=new Map([['solo',{axes,pressed,held:0,released:0,age:0,seq:0}]]);
    for(let i=0;i<ticks;i++) {
      const previous=next;
      next=advanceLift(previous,{frames,actions:[],disconnected:[],leader:null,connected:new Map([['solo',true]])});
      playLiftAudio(previous,next,sound);
    }
  }
  const crew=next.arenas[0];
  if (crew?.delivered!==1 || !crew.events.some(e=>e.kind==='transfer')) throw Error('Service lift input recording did not deliver');
}
