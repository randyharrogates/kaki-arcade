import {normaliseAxes} from '@kaki/sim-core';
import {STICK_DEAD_ZONE} from '../src/rules/state';
import {BUTTON} from '@kaki/platform';
import type {tabaoRush} from '../src/rules/game';
/** Development-only, on-demand copies: observing a sprite must never mutate the scene. */
export function observeSprite(sprite: {visible:boolean;alpha:number;zIndex:number;tint?:number;texture?:{uid:number};getBounds():{x:number;y:number;width:number;height:number}}) {
  const {x,y,width,height}=sprite.getBounds();
  return {visible:sprite.visible,alpha:sprite.alpha,depth:sprite.zIndex,zIndex:sprite.zIndex,tint:sprite.tint ?? null,texture:sprite.texture?.uid ?? null,x,y,width,height};
}

/** Annotations are fixed-shape pool fields and must not survive reuse. */
export function resetAnnotations(node: {observedItem:number|undefined;observedCook:string|undefined;observedFire:number|undefined}) {
  node.observedItem=undefined;node.observedCook=undefined;node.observedFire=undefined;
}
/** DEV-only input observation. Delegate unchanged, count only applied Cross edges. */
export function observeCrossInputs(game: typeof tabaoRush) {
  const acks:Record<string,number>={};const original=game.step.bind(game);
  game.step=(state,inputs,dt)=>{const next=original(state,inputs,dt);for(const [id,pad] of inputs.frames){if(pad.pressed&(1<<BUTTON.FACE_BOTTOM))acks[id]=(acks[id] ?? 0)+1;if(pad.pressed&(1<<BUTTON.FACE_TOP))acks[`${id}:triangle`]=(acks[`${id}:triangle`] ?? 0)+1;}return next;};
  return acks;
}

/** Install once, on demand: ordinary DEV play never wraps the simulation step. */
export function lazyCrossInputs(game: typeof tabaoRush) {
  let acks:Record<string,number>|undefined;
  return ()=>acks ??= observeCrossInputs(game);
}

/** DEV-only applied-stick observation. Kinematic velocity may include passive
 * separation, so it cannot acknowledge that the input itself was released. */
export function observeStickInputs(game: typeof tabaoRush) {
  const samples: Record<string, { x: number; y: number; tick: number }> = {};
  const original = game.step.bind(game);
  game.step = (state, inputs, dt) => {
    const next = original(state, inputs, dt);
    for (const [id, frame] of inputs.frames) {
      let [x, y] = normaliseAxes(frame.axes[0] ?? 0, frame.axes[1] ?? 0);
      if (Math.hypot(x, y) <= STICK_DEAD_ZONE) { x = 0; y = 0; }
      samples[id] = { x, y, tick: state.tick };
    }
    return next;
  };
  return samples;
}
