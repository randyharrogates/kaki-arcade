import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import type { VNode } from 'preact';
import { MotionParts } from './motion-parts';
const model = vi.hoisted(() => ({ states:['prompt', 'prompt'], dismissed:{ current:false }, effects:[] as (() => void)[] }));
vi.mock('preact/hooks', () => ({ useRef:(current:unknown) => current === false ? model.dismissed : ({ current }), useState:() => [model.states, vi.fn()], useLayoutEffect:(effect:() => void) => { model.effects.push(effect); } }));
afterEach(() => { model.dismissed.current = false; model.effects = []; vi.unstubAllGlobals(); });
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
  expect(tree.props.children).toBe('Tilt starting…');
});
it.each([['off', 'Tilt off. Use the buttons. · Shake off. Use the × Cross button.'], ['waiting', 'Tilt starting… · Shake starting…'], ['active', 'Tilt on. · Shake on.']])('CTRL-007 plain %s status', (state, copy) => {
  model.states = [state,state];
  const tree = MotionParts({ layout:{ revision:1, controls:[{ kind:'tilt', id:'tilt' }, { kind:'shake', id:'shake', button:'face-bottom' }] }, leader:false, output:vi.fn() });
  expect(tree.props.children).toBe(copy);
});

it.each([0, 1])('CTRL-007 action %i restores placed-control focus after the step disappears', action => {
  model.states = ['prompt'];
  const onReady = vi.fn();
  const props = { layout:{ revision:1, controls:[{ kind:'tilt' as const, id:'tilt' }] }, leader:false, output:vi.fn(), onReady };
  const step = MotionParts(props);
  const buttons = step.props.children as VNode<{ class:string; onClick:() => void }>[];
  expect(buttons[action]?.props.class).toContain('ka-pressable');
  expect(buttons[action]?.props.class).toContain('ka-layout-target');
  buttons[action]?.props.onClick();
  model.effects.at(-1)?.();
  expect(onReady).not.toHaveBeenCalled();
  model.states = ['waiting'];
  MotionParts(props); model.effects.at(-1)?.();
  expect(onReady).toHaveBeenCalledOnce();
});

it('CTRL-007 status uses the placement box without changing its copy', () => {
  model.states = ['active'];
  const tree = MotionParts({ layout:{ revision:1,controls:[{id:'shake',kind:'shake',button:'face-bottom'}] },leader:false,output:vi.fn(),statusBox:{left:8,top:8,width:536,height:21} });
  expect(tree.props.children).toBe('Shake on.');
  expect((tree.props as {style?:unknown}).style).toEqual({left:'8px',top:'8px',width:'536px',height:'21px',right:'auto'});
});

it('CTRL-007 permission actions share token floors and a phi gap', () => {
  const css = readFileSync(new URL('./layout.css',import.meta.url),'utf8');
  expect(css).toMatch(/\.ka-motion-parts \{[^}]*gap:var\(--ka-space-13\)/);
  expect(css).toMatch(/\.ka-motion-parts button \{[^}]*height:var\(--ka-button-in-play-height-floor\); min-width:var\(--ka-button-in-play-width-floor\)/);
});

it.each([
  ['face-right', '○', 'Circle'],
  ['face-bottom', '×', 'Cross'],
  ['face-left', '□', 'Square'],
  ['face-top', '△', 'Triangle'],
] as const)('CTRL-007 TR-020 names the %s shake fallback with its visible label or shape', (button, symbol, name) => {
  model.states = ['off'];
  const shake = { kind:'shake' as const, id:'shake', button };
  const render = (label?:string) => MotionParts({ layout:{ revision:1, controls:[
    shake,
    { kind:'button', id:'other', button:'shoulder-left', label:'Other' },
    ...(label === undefined ? [] : [{ kind:'button' as const, id:'fallback', button, label }]),
  ] }, leader:false, output:vi.fn() }).props.children;
  expect(render('Act')).toBe(`Shake off. Use the ${symbol} Act button.`);
  expect(render()).toBe(`Shake off. Use the ${symbol} ${name} button.`);
  expect(render('   ')).toBe(`Shake off. Use the ${symbol} ${name} button.`);
});

it('CTRL-007 reads the current visible fallback label when the layout changes', () => {
  model.states = ['off'];
  const render = (leader:boolean, label:string) => MotionParts({ layout:{ revision:1, controls:[
    { kind:'shake', id:'shake', button:'face-right' },
    { kind:'button', id:'leader-act', button:'face-right', label:'Leader act', audience:'leader' },
    { kind:'button', id:'act', button:'face-right', label, audience:'not-leader' },
  ] }, leader, output:vi.fn() }).props.children;
  expect(render(false, 'Act')).toBe('Shake off. Use the ○ Act button.');
  expect(render(false, 'Toss')).toBe('Shake off. Use the ○ Toss button.');
  expect(render(true, 'Act')).toBe('Shake off. Use the ○ Leader act button.');
});
