import { afterEach, expect, it, vi } from 'vitest';
import type { VNode } from 'preact';
import { PhonePlayers } from './remove-player';
const model = vi.hoisted(() => ({ selected: null as null | {seat:number;name:string;top:number;bottom:number} }));
vi.mock('preact/hooks', () => ({
  useRef: () => ({current:null}), useState: () => [model.selected,vi.fn()], useLayoutEffect: vi.fn(),
}));
afterEach(() => { model.selected = null; vi.unstubAllGlobals(); });
function buttons(value: unknown): VNode<{onPointerDown: () => void; children?:unknown}>[] {
  if (Array.isArray(value)) return value.flatMap(buttons);
  if (!value || typeof value !== 'object' || !('props' in value)) return [];
  const node = value as VNode<{onPointerDown: () => void; children?:unknown}>;
  return [...(node.type === 'button' ? [node] : []),...buttons(node.props.children)];
}
it.each([false,true])('CTRL-006 player list and confirmation use shared press feedback (confirm %s)', confirm => {
  if (confirm) model.selected = {seat:2,name:'Fern',top:0,bottom:0};
  const vibrate = vi.fn(); vi.stubGlobal('navigator',{vibrate});
  const tree = PhonePlayers({players:[{seat:1,name:'Randy'},{seat:2,name:'Fern'}],ownSeat:1,remove:vi.fn()});
  const targets = buttons(tree);
  expect(targets).toHaveLength(confirm ? 3 : 1);
  for (const button of targets) button.props.onPointerDown();
  expect(vibrate.mock.calls).toEqual(targets.map(() => [30]));
});
