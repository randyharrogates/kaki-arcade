import { BUTTON, createTick } from '@kaki/platform';
import { advanceLift, type LiftState } from './rules';

/** Use the same single-frame button edges as a paired phone. */
export function tutorialPress(state:LiftState,buttons:readonly (readonly [string,number])[],disconnected:string[]=[]){
  return advanceLift(state,createTick({disconnected,frames:new Map(buttons.map(([id,button])=>[
    id,{pressed:1<<button,held:1<<button,released:0,axes:[0,0,0,0],age:0,seq:0},
  ]))}));
}
export function skipTutorial(state:LiftState){
  return tutorialPress(state,(state.tutorial??[]).map(r=>[r.id,BUTTON.FACE_TOP]));
}
