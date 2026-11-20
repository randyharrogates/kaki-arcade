import { afterEach, expect, it, vi } from 'vitest';
import type { VNode } from 'preact';
import { MotionParts } from './motion-parts';
const model = vi.hoisted(() => ({ states:['prompt', 'prompt'] }));
vi.mock('preact/hooks', () => ({ useRef:(current:unknown) => ({ current }), useState:() => [model.states, vi.fn()], useLayoutEffect:vi.fn() }));
afterEach(() => { vi.unstubAllGlobals(); });
it.each([['prompt', 'prompt', 2], ['off', 'off', 0], ['active', 'active', 0]] as const)('CTRL-007 %s/%s has %i enable steps', (tilt, shake, count) => {
  model.states = [tilt, shake];
  vi.stubGlobal('document', { querySelector:() => null });
  const tree = MotionParts({ layout:{ revision:1, controls:[{ kind:'tilt', id:'tilt' }, { kind:'shake', id:'shake', button:'face-bottom' }, { kind:'button', id:'a', button:'face-bottom', label:'Act' }] }, leader:false, output:vi.fn() });
  const buttons:VNode[] = [];
  function visit(node:unknown) {
    if (!node || typeof node !== 'object') return;
    const vnode = node as VNode<{ children?:unknown }>;
    if (vnode.type === 'button') buttons.push(vnode);
    const children = vnode.props.children;
    (Array.isArray(children) ? children : [children]).forEach(visit);
  }
  visit(tree);
  expect(buttons).toHaveLength(count);
});

it('CTRL-007 status renders on the first mount without a shell or DOM lookup', () => {
  model.states = [];
  const tree = MotionParts({ layout:{ revision:1, controls:[{ kind:'tilt', id:'tilt' }] }, leader:false, output:vi.fn() });
  expect((tree.props as unknown as Record<string,unknown>).role).toBe('status');
  expect(tree.props.children).toBe('Tilt on.');
});
it.each([['off', 'Tilt off. Use the buttons. · Shake off. Use the Shake button.'], ['waiting', 'Tilt on. · Shake on.']])('CTRL-007 plain %s status', (state, copy) => {
  model.states = [state,state];
  const tree = MotionParts({ layout:{ revision:1, controls:[{ kind:'tilt', id:'tilt' }, { kind:'shake', id:'shake', button:'face-bottom' }] }, leader:false, output:vi.fn() });
  expect(tree.props.children).toBe(copy);
});
