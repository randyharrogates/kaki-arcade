// Use the current solo route and the same input, physics and audio hooks as the TV.
import type {Sound, SoundChannel, SoundCue} from '../../packages/platform/src/sound';
import {advanceLift, initLift} from '../../apps/web/src/games/lift-lobby/src/rules';
import {playLiftAudio} from '../../apps/web/src/games/lift-lobby/host/audio';
import recordings from '../../apps/web/src/games/lift-lobby/src/crew-routes.fixture.json' with {type:'json'};
import {recordedFrames} from '../lift-lobby/replay';

export {liftEffect,liftMusicBeat,liftStageMusic} from '../../apps/web/src/games/lift-lobby/host/audio';
export {scoreBeats} from '../../apps/web/src/games/lift-lobby/host/score';
export {createSoundEngine} from '../../packages/platform/src/sound';

export function replayDelivery(ctx:OfflineAudioContext, music:GainNode, effects:GainNode) {
  const route=recordings.find(r=>r.crew===1 && r.stage===3);
  if(!route)throw Error('Missing solo postal route');
  let state=initLift([{id:'p1',name:'Porter',seat:1,colour:'seat-1'}],{stage:3},false,{});
  const cues:{tick:number; cue:SoundCue; channel:SoundChannel}[]=[];
  const sound:Sound={
    play(cue,channel='effects'){cues.push({cue,channel,tick:state.tick});},
    getLevel(channel){return (channel==='effects'?effects:music).gain.value*100;},
    setLevel(channel,level){(channel==='effects'?effects:music).gain.value=level/100;},
  };
  playLiftAudio(null,state,sound);
  for(const frames of recordedFrames(route)){
    const before=state;
    state=advanceLift(state,{frames,actions:[],disconnected:[],leader:null,connected:new Map([['p1',true]])});
    playLiftAudio(before,state,sound);
    if(state.arenas[0]?.delivered)break;
  }
  if(!state.arenas[0]?.delivered)throw Error('The postal delivery recording no longer delivers');
  const start=Math.max(0,state.tick-660);
  for(const {tick,cue,channel} of cues)if(tick>=start)cue(ctx,(tick-start)/60,channel==='music'?music:effects);
}
