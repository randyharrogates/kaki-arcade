import {it,expect} from 'vitest';
import {BUTTON,createTick} from '@kaki/platform/kit';
import {initLift,advanceLift} from './rules';
import {liftLobby} from './index';
import {getStage} from './stages';
import {secretDoor} from './secret-rooms';

it.each([3,8])('discovers, explores and exits the secret room on job %d, collecting a relic without changing race places',stage=>{
  const secret=secretDoor(getStage(stage));
  if(!secret)throw Error('Missing passage');
  const seats=([0,1] as const).map(team=>({id:'p'+String(team),name:'Mover',colour:'seat-1' as const,seat:team+1,team}));
  let state=initLift(seats,{stage},true,{});
  const who=()=>{
    const member=state.arenas[0]?.movers[0];
    if(!member)throw Error('Missing explorer');
    return member;
  };
  const press=(x:number,y:number,pressed:number)=>{
    state=advanceLift(state,createTick({frames:new Map([['p0',{axes:[x,y,0,0],pressed,held:0,released:0,age:0,seq:0}]])}));
  };
  const use=()=>{press(0,0,1<<BUTTON.FACE_RIGHT);};
  Object.assign(who(),secret.approach);
  use();
  expect(who()).toMatchObject(secret.exit);
  expect(state.arenas[1]?.secretOpenedAt).toBeUndefined();
  const direction=Math.sign(secret.relic.y-secret.exit.y);
  for(let i=0;i<100 && Math.abs(who().y-secret.relic.y)>.22;i++)press(0,direction,0);
  expect(who().hint).toContain(secret.prize);
  use();use();
  expect(state.arenas[0]).toMatchObject({score:0,secretFound:true,delivered:0});
  expect(liftLobby.results(state).teams?.map(team=>team.place)).toEqual([1,1]);
  for(let i=0;i<100 && Math.abs(who().y-secret.exit.y)>.22;i++)press(0,-direction,0);
  use();
  expect(who()).toMatchObject(secret.approach);
});
