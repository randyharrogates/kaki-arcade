import {it,expect} from 'vitest';
import {FixedPool} from './model';
import {BUTTON,createTick,EMPTY_SETUP,STEP_MS} from '@kaki/platform';
import {tabaoRush} from '../src/rules/game';
import {observeSprite,resetAnnotations,lazyCrossInputs,observeStickInputs} from './uat-observer';
it('TR-033/TR-035 copies actual visible sprite colour, depth and bounds without retaining mutable bounds',()=>{
  const bounds={x:12,y:34,width:56,height:78};
  const sprite={visible:true,alpha:0.5,zIndex:42,tint:42,texture:{uid:7},getBounds:()=>bounds};
  const seen=observeSprite(sprite);bounds.x=99;
  expect(seen).toEqual({visible:true,alpha:0.5,depth:42,zIndex:42,tint:42,texture:7,x:12,y:34,width:56,height:78});
  expect(sprite.visible).toBe(true);
  expect(observeSprite({...sprite,visible:false}).visible).toBe(false);
});

it('TR-042 clears item, cook and fire annotations when a pool slot is reused',()=>{
  const pool=new FixedPool(1,()=>({observedItem:undefined as number|undefined,observedCook:undefined as string|undefined,observedFire:undefined as number|undefined}));
  const first=pool.take();if(!first)throw Error('Missing pool entry');first.observedItem=7;first.observedCook='old';first.observedFire=11;pool.reset();
  const reused=pool.take();if(!reused)throw Error('Missing reused entry');resetAnnotations(reused);expect(reused).toBe(first);expect(reused).toEqual({observedItem:undefined,observedCook:undefined,observedFire:undefined});
});

it('TR-010/TR-008 acknowledges applied edges and preserves simulation results',()=>{
  const game={...tabaoRush};const original:unknown=Reflect.get(game,'step');const read=lazyCrossInputs(game);expect(Reflect.get(game,'step')).toBe(original);const acks=read();expect(Reflect.get(game,'step')).not.toBe(original);const wrapped:unknown=Reflect.get(game,'step');expect(read()).toBe(acks);expect(Reflect.get(game,'step')).toBe(wrapped);const state=game.init(42,[{id:'p1',seat:1,name:'Cook',colour:'seat-1'}],{},EMPTY_SETUP);
  const inputs=createTick({frames:new Map([['p1',{held:1<<BUTTON.FACE_BOTTOM,pressed:1<<BUTTON.FACE_BOTTOM,released:0,age:0,seq:9,axes:[0,0]}]])});
  expect(game.step(state,inputs,STEP_MS)).toEqual(tabaoRush.step(state,inputs,STEP_MS));expect(acks.p1).toBe(1);
  game.step(state,createTick({frames:new Map([['p1',{held:1<<BUTTON.FACE_BOTTOM,pressed:0,released:0,age:0,seq:10,axes:[0,0]}]])}),STEP_MS);expect(acks.p1).toBe(1);
  game.step(state,createTick({frames:new Map([['p1',{held:1<<BUTTON.FACE_TOP,pressed:1<<BUTTON.FACE_TOP,released:0,age:0,seq:11,axes:[0,0]}]])}),STEP_MS);expect(acks['p1:triangle']).toBe(1);expect(acks.p1).toBe(1);
});

it('TR-010 observes refused Cross when installed before createRound copies step', async () => {
  const {createRound}=await import('../src/rules/game');
  // eslint-disable-next-line @typescript-eslint/unbound-method -- preserve and restore the exact method under observation.
  const original=tabaoRush.step;
  try {
    const read=lazyCrossInputs(tabaoRush);const acks=read();
    const round=createRound();
    const state=round.init(42,[{id:'p1',seat:1,name:'Cook',colour:'seat-1'}],{},EMPTY_SETUP);
    const inputs=createTick({frames:new Map([['p1',{held:1<<BUTTON.FACE_BOTTOM,pressed:1<<BUTTON.FACE_BOTTOM,released:0,age:0,seq:9,axes:[0,0]}]])});
    const expected=original(state,inputs,STEP_MS);
    expect(round.step(state,inputs,STEP_MS)).toEqual(expected);
    expect(acks.p1).toBe(1);
  }finally{tabaoRush.step=original;}
});

it('TR-001/TR-020 observes applied stick release without changing simulation or public views', () => {
  const game = { ...tabaoRush }, samples = observeStickInputs(game);
  const state = game.init(498, [{ id: 'p1', seat: 1, name: 'Cook', colour: 'seat-1' }], {}, EMPTY_SETUP);
  for (const axes of [[0.8, 0], [0, 0], [0.1, 0], [NaN, Infinity]]) {
    const inputs = createTick({ frames: new Map([['p1', { axes, held: 0, pressed: 0, released: 0, age: 0, seq: 1 }]]) });
    const next = game.step(state, inputs, STEP_MS);
    expect(next).toEqual(tabaoRush.step(state, inputs, STEP_MS));
    expect(samples.p1).toEqual({ x: axes[0] === 0.8 ? 0.8 : 0, y: 0, tick: state.tick });
    expect(game.publicView(next)).not.toHaveProperty('stickInputs');
  }
});
