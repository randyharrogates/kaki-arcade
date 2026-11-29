import { BUTTON } from '@kaki/platform';
import type { ControllerLayout, PrivateView, StepInputs } from '@kaki/platform';
import type { LiftState } from './rules';
import { tutorialPages } from './stage-guide';

export interface TutorialSeat {
  id: string;
  seat: number;
  page: number;
  done: boolean;
  online: boolean;
}

export function tutorialSeat(id: string, seat: number, online: boolean): TutorialSeat {
  return {id,seat,online,page:0,done:false};
}

export function tutorialLayout(reader: TutorialSeat, state: LiftState): ControllerLayout {
  if (reader.done) return {revision:1,controls:[]};
  const pages=tutorialPages(state.stage,state.mode);
  const controls: ControllerLayout['controls'][number][] = [
    {kind:'text',id:'header-heading',text:pages[reader.page]?.title??'Job tutorial'},
    {kind:'button', id:'tutorial-next', button:'face-right', label:reader.page===pages.length-1 ? 'Ready' : 'Next'},
    {kind:'button', id:'tutorial-skip', button:'face-top', label:'Skip tutorial'},
  ];
  if (reader.page>0) controls.push({kind:'button', id:'tutorial-back', button:'face-left', label:'Back'});
  return {revision:1,controls};
}

export function tutorialPrivateView(reader:TutorialSeat,state:LiftState):PrivateView {
  const pages=tutorialPages(state.stage,state.mode);
  const page=pages[reader.page];
  if(reader.done || !page) return {revision:1,blocks:[{kind:'text',tone:'title',text:'Ready to move'},
    {kind:'text',text:'The job starts when everyone is ready.'}]};
  return {revision:reader.page+2,blocks:[
    ...page.body.split('\n').map(text=>({kind:'text' as const,text})),
  ]};
}

/** Release every arena together once its connected readers have finished. If the whole
 * room drops, preserve their places until a controller returns. */
export function resolveTutorial(state:LiftState,readers:TutorialSeat[]):LiftState {
  if(readers.some(r=>r.online) && readers.every(r=>r.done || !r.online)) {
    const playing={...state};
    delete playing.tutorial;
    return {...playing,arenas:state.arenas.map(arena=>({...arena,movers:arena.movers.map(mover=>({
      ...mover,controlRevision:1,connected:readers.some(r=>r.id===mover.id && r.online),
    }))}))};
  }
  return state.tutorial===readers ? state : {...state,tutorial:readers};
}

export function advanceTutorial(state:LiftState,before:TutorialSeat[],input:StepInputs):LiftState {
  const last=tutorialPages(state.stage,state.mode).length-1;
  let readers=before;
  for(const [i,reader] of before.entries()){
    const online=!input.disconnected.includes(reader.id);
    const pressed=online && !reader.done ? input.frames.get(reader.id)?.pressed??0 : 0;
    const next=Boolean(pressed & (1<<BUTTON.FACE_RIGHT));
    const done=reader.done || Boolean(pressed & (1<<BUTTON.FACE_TOP)) || (next && reader.page===last);
    let page=reader.page;
    if(!done) {
      if(next) page++;
      else if(pressed & (1<<BUTTON.FACE_LEFT)) page=Math.max(0,page-1);
    }
    if(online===reader.online && done===reader.done && page===reader.page) continue;
    if(readers===before) readers=[...before];
    readers[i]={...reader,online,page,done};
  }
  return resolveTutorial(state,readers);
}
