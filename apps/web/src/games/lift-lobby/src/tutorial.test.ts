import { BUTTON, checkLayout, checkPrivateView, createTick, packPhone } from '@kaki/platform';
import type { PlayerInfo } from '@kaki/platform';
import { expect, it } from 'vitest';
import { liftLobby } from './index';
import { STAGES } from './stages';
import { tutorialPages } from './stage-guide';
import { tutorialPress } from './tutorial-test-helpers';

const players:PlayerInfo[]=[
  {id:'a',seat:1,name:'June',colour:'seat-1',team:0},
  {id:'b',seat:2,name:'Sal',colour:'seat-2',team:1},
];
function select(stage:number,versus:boolean){
  const initial=liftLobby.init(0,players,{stage},{teams:versus,saved:null,data:{}});
  return tutorialPress(initial,players.map(p=>[p.id,BUTTON.FACE_RIGHT]));
}
it.each(STAGES)('offers a readable briefing in both modes for $name and starts on a fresh clock',stage=>{
  for(const teams of [false,true]){
    let state=select(stage.id,teams);
    const initial=state;
    const pages=tutorialPages(stage.id,state.mode);
    expect(state.tutorial?.map(r=>r.page)).toEqual([0,0]);
    expect(liftLobby.publicView(state).tutorial).toEqual(state.tutorial);
    const first=tutorialPress(state,[['a',BUTTON.FACE_RIGHT]]);
    expect(first.tutorial?.map(r=>r.page)).toEqual([1,0]);
    state=tutorialPress(first,[['a',BUTTON.FACE_LEFT],['b',BUTTON.FACE_TOP]]);
    expect(state.tutorial?.map(r=>[r.page,r.done])).toEqual([[0,false],[0,true]]);
    expect(liftLobby.controllerLayout(state,'b').controls).toEqual([]);
    for(const page of pages){
      const layout=liftLobby.controllerLayout(state,'a'),view=liftLobby.privateView(state,'a');
      expect(checkLayout(layout)).toEqual([]);
      expect(checkPrivateView(view)).toEqual([]);
      expect(packPhone(layout,view).problems).toEqual([]);
      expect(layout.controls[0]).toMatchObject({id:'header-heading',text:page.title});
      expect(view?.blocks.map(b=>b.kind==='text' && b.text)).toEqual(page.body.split('\n'));
      state=tutorialPress(state,[['a',BUTTON.FACE_RIGHT]]);
    }
    expect(state.tutorial).toBeUndefined();
    expect(state.tick).toBe(0);
    expect(state.remaining).toBe(stage.seconds);
    expect(state.arenas.map(a=>a.items)).toEqual(initial.arenas.map(a=>a.items));
    expect(liftLobby.step(state,createTick(),1000/60).tick).toBe(1);
  }
});
it('preserves the progress of a disconnected reader and releases ready players when the last reader disconnects or leaves',()=>{
  const intro=select(2,true);
  let state=tutorialPress(intro,[['a',BUTTON.FACE_RIGHT]]);
  state=tutorialPress(state,[['a',BUTTON.FACE_TOP]],['a','b']);
  expect(state.tutorial?.every(r=>!r.online && !r.done)).toBe(true);
  state=tutorialPress(state,[],['b']);
  expect(state.tutorial?.find(r=>r.id==='a')).toMatchObject({page:1,online:true,done:false});
  const ready=tutorialPress(intro,[['a',BUTTON.FACE_TOP]]);
  expect(tutorialPress(ready,[],['b']).tutorial).toBeUndefined();
  const left=liftLobby.leave(ready,'b');
  expect(left.tutorial).toBeUndefined();
  expect(left.tick).toBe(0);
});
