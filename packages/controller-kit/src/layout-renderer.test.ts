import { afterEach, expect, it, vi } from 'vitest';
import type { VNode } from 'preact';
import { readFileSync } from 'node:fs';
import { motionStatusHeight } from '@kaki/platform/private-placement';
import { Stick } from './stick';
import { LayoutEngine } from './layout-renderer';
import { phoneLayout } from '@kaki/platform/layout';
import type { Layout, LayoutOutput } from './layout-types';
const hooks = vi.hoisted(() => ({ labelFits:undefined as Record<string,boolean> | undefined, updates:[] as unknown[], refs:[] as { current:unknown }[], index:0, deps:[] as unknown[][], effects:[] as (() => undefined | (() => void))[] }));
vi.mock('preact/hooks',() => ({
  useEffect: () => undefined,
  useMemo:(compute:() => unknown) => compute(),
  useRef:(initial:unknown) => hooks.refs[hooks.index++] ?? (hooks.refs[hooks.index-1] = { current:initial }),
  useState:(initial:unknown) => [initial && typeof initial === 'object' && !Array.isArray(initial) ? hooks.labelFits ?? initial : initial,(value:unknown) => { hooks.updates.push(value); }],
  useLayoutEffect:(effect:() => undefined | (() => void), deps:unknown[]) => { hooks.effects.push(effect); hooks.deps.push(deps); },
}));
afterEach(() => { hooks.labelFits = undefined; hooks.updates = []; hooks.refs = []; hooks.index = 0; hooks.effects = []; hooks.deps = []; vi.unstubAllGlobals(); vi.useRealTimers(); });
function engine(layout:Layout,onOutput:(output:LayoutOutput) => void = vi.fn()) {
  hooks.index = 0; hooks.effects = []; hooks.deps = [];
  return LayoutEngine({ layout,viewport:{ width:844,height:390 }, area:{ width:844,height:322 },onOutput });
}
function children<P>(node:VNode<P>): VNode[] {
  const value = (node.props as { children?:VNode | VNode[] }).children;
  return Array.isArray(value) ? value.filter(Boolean) : value ? [value] : [];
}
function invoke(node:VNode): VNode {
  if (typeof node.type !== 'function') throw new Error('Expected component');
  return (node.type as (props:unknown) => VNode)(node.props);
}
it('CTRL-002 accepts a wire state-only revision bump through the engine', () => {
  const before:Layout = { revision:1,controls:[{ kind:'grid',id:'cells',rows:1,cols:1,cells:[{}] }] };
  engine(before); hooks.effects.forEach(effect => { effect(); });
  expect(() => engine({ revision:2,controls:[{ kind:'grid',id:'cells',rows:1,cols:1,cells:[{ state:'selected' }] }] })).not.toThrow();
  expect(children(engine(before))).toHaveLength(2);
});
it('CTRL-006 disabled held faces remain silent and stationary without sending input after a layout change', () => {
  const onOutput = vi.fn();
  const vibrate = vi.fn(); vi.stubGlobal('navigator', { vibrate });
  const layout:Layout = { revision:1,controls:[{ kind:'button',id:'face',button:'face-top',label:'Act',disabled:true }] };
  const renderTarget = (input:Layout) => {
    const wrapper = children(engine(input,onOutput))[1]; if (!wrapper) throw new Error('No part');
    // Component hook storage belongs to each mounted instance.
    hooks.index = 10;
    const partNode = children(wrapper)[0]; if (!partNode) throw new Error('No content');
    const part = invoke(partNode);
    hooks.index = 20;
    const targetNode = children(part)[0]; if (!targetNode) throw new Error('No target');
    return invoke(targetNode);
  };
  const target = renderTarget(layout);
  expect((target.props as Record<string,unknown>)['aria-disabled']).toBe(true);
  expect((target.props as Record<string,unknown>).disabled).toBeUndefined();
  expect((target.props as Record<string,unknown>)['aria-pressed']).toBeUndefined();
  class Button extends EventTarget {
    dataset = { control:'face',held:'false' }; style = { transform:'' }; offsetWidth = 110; offsetHeight = 110;
    getBoundingClientRect() { return { left:0,top:0,width:110,height:110 }; }
    getAnimations() { return []; } animate = vi.fn(); setPointerCapture() { /* browser stub */ }
  }
  const button = new Button();
  vi.stubGlobal('window',new EventTarget()); vi.stubGlobal('document',Object.assign(new EventTarget(),{ hidden:false }));
  const ref = hooks.refs[20]; if (!ref) throw new Error('No target ref'); ref.current = button;
  const effect = hooks.effects.at(-1); const dispose = effect?.();
  const pointer = (type:string) => { const event = new Event(type,{ cancelable:true }); Object.assign(event,{ button:0,pointerId:1,clientX:55,clientY:55 }); button.dispatchEvent(event); };
  try {
    pointer('pointerdown'); expect(button.dataset.held).toBe('false'); expect(button.style.transform).toBe('');
    expect(vibrate).not.toHaveBeenCalled();
    renderTarget({ ...layout,revision:2 }); pointer('pointerup');
    expect(onOutput).not.toHaveBeenCalled();
  } finally { if (typeof dispose === 'function') dispose(); }
});

it('CTRL-002 releases an enabled press at its original revision after disabling the surviving face', () => {
  const onOutput = vi.fn<(output:LayoutOutput) => void>();
  const vibrate = vi.fn(); vi.stubGlobal('navigator', { vibrate });
  const layout:Layout = { revision:1,controls:[{ kind:'button',id:'face',button:'face-top',label:'Act',disabled:false }] };
  const renderTarget = (input:Layout) => {
    const wrapper = children(engine(input,onOutput))[1]; if (!wrapper) throw new Error('No part');
    // Component hook storage belongs to each mounted instance.
    hooks.index = 10;
    const partNode = children(wrapper)[0]; if (!partNode) throw new Error('No content');
    const part = invoke(partNode);
    hooks.index = 20;
    const targetNode = children(part)[0]; if (!targetNode) throw new Error('No target');
    return invoke(targetNode);
  };
  const target = renderTarget(layout);
  expect((target.props as Record<string,unknown>)['aria-disabled']).toBe(false);
  expect((target.props as Record<string,unknown>).disabled).toBeUndefined();
  expect((target.props as Record<string,unknown>)['aria-pressed']).toBeUndefined();
  class Button extends EventTarget {
    dataset = { control:'face',held:'false' }; style = { transform:'' }; offsetWidth = 110; offsetHeight = 110;
    getBoundingClientRect() { return { left:0,top:0,width:110,height:110 }; }
    getAnimations() { return []; } animate = vi.fn(); setPointerCapture() { /* browser stub */ }
  }
  const button = new Button();
  vi.stubGlobal('window',new EventTarget()); vi.stubGlobal('document',Object.assign(new EventTarget(),{ hidden:false }));
  const ref = hooks.refs[20]; if (!ref) throw new Error('No target ref'); ref.current = button;
  const effect = hooks.effects.at(-1); const dispose = effect?.();
  const pointer = (type:string) => { const event = new Event(type,{ cancelable:true }); Object.assign(event,{ button:0,pointerId:1,clientX:55,clientY:55 }); button.dispatchEvent(event); };
  try {
    pointer('pointerdown');
    renderTarget({ ...layout, revision:2, controls:[{kind:'button',id:'face',button:'face-top',label:'Act',disabled:true}] });
    const heldTransform = button.style.transform;
    pointer('pointerup');
    expect(button.animate).not.toHaveBeenCalled();
    expect(button.style.transform).toBe(heldTransform);
    expect(onOutput.mock.calls.map(call => call[0])).toEqual([
      {control:'face',phase:'press',value:true,revision:1},
      {control:'face',phase:'release',value:false,revision:1},
    ]);
    pointer('pointerdown'); pointer('pointerup');
    expect(onOutput).toHaveBeenCalledTimes(2);
  } finally { if (typeof dispose === 'function') dispose(); }
});

it('CTRL-002 D-pad releases retain the press revision across a surviving update', () => {
  const onOutput = vi.fn<(output:LayoutOutput) => void>();
  const pad = (revision:number) => {
    const wrapper = children(engine({ revision,controls:[{ kind:'dpad',id:'pad' }] },onOutput))[1];
    if (!wrapper) throw new Error('No wrapper');
    const part = children(wrapper)[0]; if (!part) throw new Error('No part');
    hooks.index = 10;
    const node = children(invoke(part))[0]; if (!node) throw new Error('No pad');
    return node.props as unknown as { onPress:(direction:string) => void; onRelease:(direction:string) => void };
  };
  pad(1).onPress('Up'); pad(2).onRelease('Up');
  expect(onOutput.mock.calls.map(call => call[0])).toEqual([
    { control:'pad',phase:'press',value:'up',revision:1 },{ control:'pad',phase:'release',value:'up',revision:1 },
  ]);
});

it('CTRL-002 leaves unlabelled cells blank and unshaped options plain', () => {
  const renderItems = (layout:Layout) => {
    const wrapper = children(engine(layout))[1]; if (!wrapper) throw new Error('No wrapper');
    const part = children(wrapper)[0]; if (!part) throw new Error('No part');
    hooks.index = 10;
    const items = children(invoke(part))[0]; if (!items) throw new Error('No items');
    const target = children(items)[0]; if (!target) throw new Error('No target');
    hooks.index = 20;
    return invoke(target);
  };
  const cell = renderItems({ revision:1,controls:[{ kind:'grid',id:'grid',rows:1,cols:1,cells:[{}] }] });
  expect((cell.props as Record<string,unknown>)['aria-label']).toBe('Cell 1');
  expect(children(cell).at(-1)?.props.children).toBe('');
  const option = renderItems({ revision:2,controls:[{ kind:'options',id:'options',options:[{ id:'a',label:'Answer',state:'selected' }] }] });
  expect((option.props as Record<string,unknown>).class).toBe('ka-layout-target');
  expect((option.props as Record<string,unknown>)['aria-pressed']).toBe(true);
});
it('CTRL-002 honours supplied area and reports a backwards revision outside render', () => {
  const layout:Layout = { revision:2,controls:[] };
  const vnode = engine(layout); hooks.effects.forEach(effect => { effect(); });
  expect((vnode.props as { style:Record<string,string> }).style.width).toBe('844px');
  const report = vi.fn(); hooks.index = 0; hooks.effects = [];
  expect(() => LayoutEngine({ layout:{ ...layout,revision:1 },viewport:{ width:844,height:390 }, area:{ width:600,height:300 },onOutput:vi.fn(),onRevisionProblem:report })).not.toThrow();
  expect(report).not.toHaveBeenCalled(); hooks.effects.forEach(effect => { effect(); });
  expect(report).toHaveBeenCalledWith('Layout revision must be a non-decreasing whole number');
});
it('CTRL-002 captures the current DOM only at a tap-signature swap', () => {
  const before:Layout = { revision:1,controls:[{ kind:'options',id:'options',options:[{ id:'a',label:'Answer' }] }] };
  engine(before);
  const cloneNode = vi.fn(() => ({}));
  const ref = hooks.refs[0]; if (!ref) throw new Error('No root');
  ref.current = { cloneNode,querySelector:() => null };
  engine({ ...before });
  engine({ ...before,revision:2 });
  expect(cloneNode).not.toHaveBeenCalled();
  engine({ revision:3,controls:[{ kind:'options',id:'options',options:[{ id:'b',label:'Changed answer' }] }] });
  expect(cloneNode).toHaveBeenCalledExactlyOnceWith(true);
});

it('CTRL-003 private-only score changes snapshot only the panel, never held controls', () => {
  const layout:Layout = { revision:1,controls:[{ kind:'stick',id:'move' }] };
  const render = (value:number) => { hooks.index = 0; hooks.effects = []; return LayoutEngine({ layout,privateView:{ revision:value,blocks:[{ kind:'stat',label:'Points',value }] },area:{ width:667,height:307 },viewport:{ width:667,height:375 },onOutput:vi.fn() }); };
  render(1);
  const cloneControls = vi.fn();
  const clonePanel = vi.fn(() => ({}));
  const ref = hooks.refs[0]; if (!ref) throw new Error('No root');
  ref.current = { cloneNode:cloneControls,querySelector:() => ({ cloneNode:clonePanel }) };
  render(2);
  expect(cloneControls).not.toHaveBeenCalled();
  expect(clonePanel).toHaveBeenCalledExactlyOnceWith(true);
});

// Exercise the actual fit and transition effects with DOM geometry that overflows
// only while an outgoing decorative block participates in scroll measurement.
import { privateFixtures } from '../../../apps/web/src/private-fixtures';
import { layoutFixtures } from '../../../apps/web/src/layout-fixtures';
import { placeController } from './private-panel';
class PrivateNode {
  style:Record<string,string> = {}; inert = false; children:PrivateNode[] = [];
  classes = new Set<string>(); parent:PrivateNode | null = null;
  classList = { contains:(name:string) => this.classes.has(name),add:(name:string) => { this.classes.add(name); } };
  getBoundingClientRect() { return { left:0,top:0 }; }
  offsetLeft = 0; offsetTop = 0; offsetWidth = 100; offsetHeight = 100;
  clientWidth = 100; clientHeight = 100;
  get scrollWidth() { return this.children.some(n => n.classes.has('ka-private-ghost')) ? 1000 : 100; }
  get scrollHeight() { return this.scrollWidth; }
  setAttribute() { /* inert snapshot metadata */ }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(n => n !== this); }
  replaceWith(node:PrivateNode) { const parent = this.parent; if (parent) { parent.children[parent.children.indexOf(this)] = node; node.parent = parent; this.parent = null; } }
  append(node:PrivateNode) { node.remove(); this.children.push(node); node.parent = this; }
  insertBefore(node:PrivateNode,incoming:PrivateNode) { node.remove(); this.children.splice(this.children.indexOf(incoming),0,node); node.parent = this; }
  cloneNode():PrivateNode { const node = new PrivateNode(); this.children.forEach(child => { node.append(child.cloneNode()); }); return node; }
  querySelectorAll(selector:string):PrivateNode[] { return selector === '.ka-private-ghost' ? this.children.filter(n => n.classes.has('ka-private-ghost')) : []; }
  querySelector(selector:string) { return selector.includes('ka-private-panel') ? this.children[0] ?? null : null; }
  animations:{ finish:() => void; keyframes:unknown; options:unknown }[] = [];
  animate(keyframes:unknown,options:unknown) { let finish = () => { /* resolved by the test */ }; const finished = new Promise<void>(resolve => { finish = resolve; }); this.animations.push({ finish,keyframes,options }); return { finished,cancel:() => { finish(); } }; }
}
for (const scope of ['layout','private'] as const) for (const timeline of ['running','late','stalled'] as const) it(`CTRL-003 PP-004 ${scope} fade preserves ${timeline} timeline until completion or stall fallback`, async () => {
  vi.useFakeTimers();
  vi.stubGlobal('HTMLElement',PrivateNode);
  vi.stubGlobal('window',{ matchMedia:() => ({ matches:false }) });
  vi.stubGlobal('getComputedStyle',() => ({ backgroundPosition:'0px 0px' }));
  const start=Date.now(), duration=377, frame=1000/60;
  class FadeNode extends PrivateNode {
    override cloneNode() { return new FadeNode(); }
    override animate(keyframes:unknown,options:unknown) {
      const animation=super.animate(keyframes,options);
      // Running WAAPI model: no pause. A busy first frame delays the timeline.
      const latency=timeline==='late' ? 100 : 0;
      Object.defineProperty(animation,'currentTime',{ get:() => timeline==='stalled' ? 0 : Math.max(0,Date.now()-start-latency) });
      if(timeline==='running') setTimeout(() => { this.animations.at(-1)?.finish(); },duration);
      return animation;
    }
  }
  const parent=new PrivateNode(), root=new FadeNode(), panel=new FadeNode(), surface=new FadeNode();
  parent.append(root); root.append(panel); panel.append(new PrivateNode());
  Object.assign(root,{ parentElement:parent });
  root.querySelector=selector => selector === '.ka-layout-surface' ? surface : panel;
  const render=(changed:boolean,value:number) => {
    hooks.index=0; hooks.effects=[];
    LayoutEngine({ layout:{ revision:changed ? 2 : 1,controls:changed ? [{kind:'text',id:'watch',text:'Watch'}] : [] },privateView:{revision:value,blocks:[{kind:'stat',label:'Seconds',value}]},area:{width:844,height:322},viewport:{width:844,height:390},onOutput:vi.fn() });
  };
  render(false,1);
  const ref=hooks.refs[0]; if(!ref) throw Error('Missing root'); ref.current=root;
  render(scope==='layout',2);
  hooks.effects[3]?.(); hooks.effects[5]?.();
  const ghosts=() => [...parent.children,...root.children,...panel.children].filter(node => node.classes.has(scope==='layout' ? 'ka-layout-ghost' : 'ka-private-ghost'));
  expect(ghosts()).toHaveLength(1);
  if(scope==='layout') {
    await vi.advanceTimersByTimeAsync(20);
    render(true,3); hooks.effects[3]?.();
    expect(ghosts()).toHaveLength(1);
  }
  await vi.advanceTimersByTimeAsync(200-(Date.now()-start));
  expect(ghosts()).toHaveLength(1);
  await vi.advanceTimersByTimeAsync(duration+frame+1-(Date.now()-start));
  expect(ghosts()).toHaveLength(timeline==='late' ? 1 : 0);
  if(timeline==='late') {
    await vi.advanceTimersByTimeAsync(100);
    expect(ghosts()).toHaveLength(0);
  }
});

it('PP-004 full-layout exits own the private snapshot when both views change', () => {
  vi.stubGlobal('HTMLElement',PrivateNode);
  vi.stubGlobal('window',{ matchMedia:() => ({ matches:false }) });
  const root = new PrivateNode(), panel = new PrivateNode(); root.append(panel);
  const render = (next:boolean) => {
    hooks.index = 0; hooks.effects = []; hooks.deps = [];
    return LayoutEngine({ layout:{ revision:1,controls:next ? [{ kind:'text',id:'watch',text:'Scores on the TV' }] : [] },privateView:{ revision:1,blocks:next ? [{ kind:'stat',label:'Score',value:0 }] : [{ kind:'cards',cards:[{ id:'one',label:'A',mark:'spade' }] }] },area:{ width:844,height:322 },viewport:{ width:844,height:390 },onOutput:vi.fn() });
  };
  render(false);
  const ref = hooks.refs[0]; if (!ref) throw new Error('Missing root'); ref.current = root;
  panel.append(new PrivateNode());
  render(true);
  // Run the private exit effect before the full-layout exit, as Preact does.
  hooks.effects[3]?.();
  expect(root.children).toEqual([panel]);
  expect(panel.animations).toHaveLength(0);
});
for (const [from,to] of [['cards','text'],['cards','stats'],['revealed','text'],['grid','text'],['stats','rabakz'],['rabakz','stats']] as const) it(`CTRL-003 motion ${from} -> ${to} ignores ghosts and remeasures on completion`, async () => {
  const fonts = Object.assign(new EventTarget(),{ ready:new Promise<void>(() => { /* fonts remain pending */ }) });
  vi.stubGlobal('document',{ fonts,createComment:() => new PrivateNode() });
  vi.stubGlobal('HTMLElement',PrivateNode);
  vi.stubGlobal('window',{ matchMedia:() => ({ matches:false }) });
  vi.stubGlobal('ResizeObserver',class { observe() { /* manual geometry */ } disconnect() { /* no observer */ } });
  const root = new PrivateNode(), panel = new PrivateNode(); root.append(panel);
  const render = (name:string) => {
    hooks.index = 0; hooks.effects = []; hooks.deps = [];
    const view = privateFixtures[name]; if (!view) throw new Error(`Missing private fixture ${name}`);
    return LayoutEngine({ layout:{ revision:1,controls:[] },privateView:view,area:{ width:844,height:390 },viewport:{ width:844,height:390 },onOutput:vi.fn() });
  };
  render(from); const ref = hooks.refs[0]; if (!ref) throw new Error('Missing root'); ref.current = root;
  privateFixtures[from]?.blocks.forEach(() => { panel.append(new PrivateNode()); });
  render(to);
  panel.children = []; privateFixtures[to]?.blocks.forEach(() => { panel.append(new PrivateNode()); });
  // Fit effect precedes the crossfade effect; font completion can measure mid-fade.
  const fit = hooks.effects[2]?.(); hooks.effects[3]?.();
  expect(root.children.some(n => n.classes.has('ka-private-ghost')) || panel.children.some(n => n.classes.has('ka-private-ghost'))).toBe(true);
  fonts.dispatchEvent(new Event('loadingdone'));
  expect(panel.style.visibility).toBe('');
  const animations = [...root.children,...panel.children].flatMap(n => n.animations);
  expect(animations.length).toBeGreaterThan(0);
  panel.style.visibility = 'hidden'; // Completion must actively remeasure.
  animations.forEach(a => { a.finish(); }); await Promise.resolve();
  expect(panel.children.some(n => n.classes.has('ka-private-ghost'))).toBe(false);
  expect(panel.style.visibility).toBe('');
  expect(hooks.updates.at(-1)).toBe(true);
  if (typeof fit === 'function') fit();
});
it('CTRL-003 D-132 word-grid renderer mount agrees with pure placement at review sizes', () => {
  for (const [name,width,height] of [['stick-faces',667,375],['stick-faces',667,443],['shoulders',844,390]] as const) {
    const layout = layoutFixtures[name]; if (!layout) throw new Error(name);
    const area = { width,height:height-68 }, viewport = { width,height };
    const placed = placeController(layout,privateFixtures['grid-words'],area,false,{},viewport);
    hooks.index = 0; hooks.effects = []; hooks.deps = [];
    const words = privateFixtures['grid-words']; if (!words) throw new Error('Missing grid-words fixture');
    const node = LayoutEngine({ layout,privateView:words,area,viewport,onOutput:vi.fn() });
    expect((node.props as unknown as Record<string,unknown>)['data-fits']).toBe(String(placed.fits));
    if (placed.fits && placed.panel) {
      const gridGap = placed.gap === 5 ? 5 : 8;
      const cell = ((placed.metrics.heights[0] ?? 0)-gridGap)/2;
      expect(cell-12).toBeGreaterThanOrEqual(59); // Chrome's measured Dumplings at 13 px.
      const label = new PrivateNode(); label.clientWidth = cell-12;
      // Model Chrome's measured word across the permitted type steps.
      Object.defineProperty(label,'scrollWidth',{ get:() => 59*Number(label.style.fontSize?.match(/type-(\d+)/)?.[1] ?? 13)/13 });
      Object.defineProperty(label,'scrollHeight',{ get:() => 13 });
      const panel = new PrivateNode();
      const grid = new PrivateNode();
      Object.assign(grid,{ contains:(node:PrivateNode) => node === label });
      panel.querySelectorAll = selector => selector === '.ka-private-grid-label' ? [label] : selector === '.ka-layout-grid' ? [grid] : [];
      const root = new PrivateNode(); root.append(panel);
      const ref = hooks.refs[0]; if (!ref) throw new Error('Missing root'); ref.current = root;
      vi.stubGlobal('document',{ fonts:Object.assign(new EventTarget(),{ ready:new Promise<void>(() => { /* pending */ }) }),createComment:() => new PrivateNode() });
      vi.stubGlobal('ResizeObserver',class { observe() { /* manual geometry */ } disconnect() { /* no observer */ } });
      const dispose = hooks.effects[2]?.();
      expect(hooks.updates.at(-1)).toBe(placed.fits);
      expect(panel.style.visibility).toBe('');
      if (typeof dispose === 'function') dispose();
    }
  }
});

it('CTRL-003 restores live styles before a second private change 90 ms into a fade', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('HTMLElement',PrivateNode);
  vi.stubGlobal('window',{ matchMedia:() => ({ matches:false }) });
  vi.stubGlobal('document',{ fonts:Object.assign(new EventTarget(),{ ready:new Promise<void>(() => { /* pending fonts */ }) }),createComment:() => new PrivateNode() });
  vi.stubGlobal('ResizeObserver',class { observe() { /* manual geometry */ } disconnect() { /* no observer */ } });
  const root = new PrivateNode(), panel = new PrivateNode(); root.append(panel); panel.append(new PrivateNode());
  const render = (name:string) => {
    hooks.index = 0; hooks.effects = []; hooks.deps = [];
    LayoutEngine({ layout:{ revision:1,controls:[] },privateView:privateFixtures[name] ?? null,area:{ width:932,height:362 },viewport:{ width:932,height:430 },onOutput:vi.fn() });
  };
  const surface = new PrivateNode();
  root.querySelector = selector => selector === '.ka-layout-surface' ? surface : root.children.find(node => !node.classes.has('ka-private-ghost')) ?? null;
  vi.stubGlobal('getComputedStyle',() => ({ backgroundColor:'var(--ka-paper)',backgroundImage:'radial-gradient(black, transparent)',backgroundSize:'8px 8px',backgroundPosition:'0px 0px' }));
  render('picker'); const ref = hooks.refs[0]; if (!ref) throw new Error('Missing root'); ref.current = root;
  render('long-text'); hooks.effects[2]?.(); hooks.effects[3]?.();
  expect(panel.children.find(node => !node.classes.has('ka-private-ghost'))?.style.backgroundImage).toContain('radial-gradient');
  await vi.advanceTimersByTimeAsync(90);
  render('picker'); hooks.effects[2]?.(); hooks.effects[3]?.();
  [...root.children,...panel.children].flatMap(node => node.animations).forEach(animation => { animation.finish(); });
  await Promise.resolve();
  for (const node of [panel,...panel.children]) for (const property of ['backgroundImage','zIndex','position']) expect(node.style[property] ?? '').toBe('');
  expect(root.children.some(node => node.classes.has('ka-private-ghost'))).toBe(false);
  vi.useRealTimers();
});

it('CTRL-003 D-140 private grid labels share the largest step fitting every label', () => {
  const short = new PrivateNode(), long = new PrivateNode(), grid = new PrivateNode(), panel = new PrivateNode(), root = new PrivateNode();
  for (const [node,factor] of [[short,1],[long,4]] as const) {
    Object.defineProperty(node,'scrollWidth',{ get:() => factor*Number(node.style.fontSize?.match(/type-(\d+)/)?.[1] ?? 34) });
  }
  Object.assign(grid,{ contains:(node:PrivateNode) => node === short || node === long });
  panel.querySelectorAll = selector => selector === '.ka-layout-grid' ? [grid] : selector === '.ka-private-grid-label' ? [short,long] : [];
  root.append(panel);
  engine({ revision:1,controls:[] }); const ref = hooks.refs[0]; if (!ref) throw new Error('Missing root'); ref.current = root;
  vi.stubGlobal('document',{ fonts:Object.assign(new EventTarget(),{ ready:new Promise<void>(() => { /* pending */ }) }) });
  vi.stubGlobal('ResizeObserver',class { observe() { /* manual */ } disconnect() { /* manual */ } });
  hooks.effects[2]?.();
  expect(short.style.fontSize).toBe('var(--ka-phone-type-21)');
  expect(long.style.fontSize).toBe(short.style.fontSize);
  expect(hooks.updates.at(-1)).toBe(true);
});

it('PP-005 D-164 names face-down grid targets by row-major index and preserves selection', () => {
  const layout:Layout = { revision:1,controls:[{ kind:'grid',id:'grid',rows:4,cols:4,
    cells:Array.from({ length:16 },(_,i) => ({ faceDown:true,state:i === 5 ? 'selected' : 'plain' })) }] };
  const wrapper = children(engine(layout))[1]; if (!wrapper) throw new Error('No wrapper');
  const part = children(wrapper)[0]; if (!part) throw new Error('No part');
  hooks.index = 10;
  const items = children(invoke(part))[0]; if (!items) throw new Error('No grid');
  const targets = children(items);
  expect(targets).toHaveLength(16);
  targets.forEach((target,index) => {
    hooks.index = 20+index*4;
    const button = invoke(target), props = button.props as Record<string,unknown>;
    expect(props['aria-label']).toBe(`Card ${String(index+1)}`);
    expect(props['aria-pressed']).toBe(index === 5);
    expect(props.class).toContain('ka-layout-card-back');
    expect(children(button).at(-1)?.props.children ?? null).toBeNull();
  });
});

it('PP-020 D-175 private notes stay at 13 while Points fits at 89', () => {
  const note = new PrivateNode(), stat = new PrivateNode(), panel = new PrivateNode(), root = new PrivateNode();
  note.classes.add('ka-layout-note');
  panel.querySelectorAll = selector => selector === '.ka-layout-text' ? [note] : selector === '.ka-private-stat-value' ? [stat] : [];
  root.append(panel);
  const view = { revision:1,blocks:[{ kind:'text' as const,tone:'note' as const,text:'Missing picks were filled at random' },{ kind:'stat' as const,label:'Points',value:3 }] };
  const placed = placeController({ revision:1,controls:[] },view,{ width:844,height:322 },false,{}, { width:844,height:390 });
  expect(placed.metrics?.steps).toEqual([13,89]);
  LayoutEngine({ layout:{ revision:1,controls:[] },privateView:view,area:{ width:844,height:322 },viewport:{ width:844,height:390 },onOutput:vi.fn() });
  const ref = hooks.refs[0]; if (!ref) throw Error('Missing root'); ref.current = root;
  vi.stubGlobal('document',{ fonts:Object.assign(new EventTarget(),{ ready:new Promise<void>(() => { /* pending */ }) }) });
  vi.stubGlobal('ResizeObserver',class { observe() { /* manual */ } disconnect() { /* manual */ } });
  hooks.effects[2]?.();
  expect(note.style.fontSize).toBe('var(--ka-phone-type-13)');
  expect(stat.style.fontSize).toBe('var(--ka-phone-type-89)');
  expect(hooks.updates.at(-1)).toBe(true);
});

it('PP-005 CTRL-001 clips a shell-sized felt painter and retains its opaque paint during layout crossfade', () => {
  const surface = new PrivateNode(), root = new PrivateNode(), shell = new PrivateNode(), parent = new PrivateNode();
  const rect = { left:0,top:0,width:667,height:375 };
  shell.getBoundingClientRect = () => rect;
  root.getBoundingClientRect = () => ({ ...rect,top:50,height:304 });
  Object.assign(root,{ closest:() => shell,parentElement:parent });
  root.querySelector = () => surface;
  const old = new PrivateNode();
  Object.assign(root,{ cloneNode:() => old });
  vi.stubGlobal('window',Object.assign(new EventTarget(),{ matchMedia:() => ({ matches:false }) }));
  vi.stubGlobal('ResizeObserver',class { observe() { /* manual */ } disconnect() { /* manual */ } });
  let themeChanged = () => { /* observer callback */ };
  const observe = vi.fn(), disconnect = vi.fn();
  vi.stubGlobal('MutationObserver',class {
    constructor(callback:() => void) { themeChanged = callback; }
    observe = observe; disconnect = disconnect;
  });
  const paint = { backgroundColor:'var(--ka-bg)',backgroundImage:'var(--ka-bg-treatment)',backgroundSize:'auto',backgroundPosition:'0px 0px' };
  vi.stubGlobal('getComputedStyle',() => paint);
  const tree = engine({ revision:1,controls:[] });
  const clip = children(tree)[0];
  if (!clip) throw Error('Missing decorative clip');
  expect(clip.props).toMatchObject({ class:'ka-layout-surface-clip','aria-hidden':'true' });
  expect(children(clip)[0]?.props).toMatchObject({ class:'ka-layout-surface' });
  const css = readFileSync(new URL('./layout.css',import.meta.url),'utf8');
  expect(css).toMatch(/\.ka-layout-surface-clip\s*\{[^}]*position: absolute;[^}]*inset: 0;[^}]*overflow: clip;/);
  const ref = hooks.refs[0]; if (!ref) throw Error('Missing root'); ref.current = root;
  const dispose = hooks.effects[4]?.(); hooks.effects[5]?.();
  expect(surface.style).toMatchObject({ ...paint,backgroundSize:'667px 375px',backgroundPosition:'0px 0px',left:'0px',top:`${String(rect.top-root.getBoundingClientRect().top)}px`,width:'667px',height:'375px' });
  engine({ revision:2,controls:[{ kind:'text',id:'watch',text:'Watch the TV' }] });
  const transitionEffect = hooks.effects.find((_, index) => {
    const deps = hooks.deps[index];
    return deps?.length === 1 && typeof deps[0] === 'string' && deps[0].includes(':');
  });
  expect(transitionEffect).toBeDefined();
  transitionEffect?.();
  expect(surface.animations).toHaveLength(1);
  // Opacity animates, but the covering background itself keeps the shell's opaque colour.
  expect(surface.style.backgroundColor).toBe(paint.backgroundColor);
  expect(surface.style.backgroundImage).toBe(paint.backgroundImage);
  expect(parent.children).toContain(old);
  expect(observe).toHaveBeenCalledWith(shell,{ attributes:true,attributeFilter:['data-theme'] });
  paint.backgroundColor = 'changed shell base'; paint.backgroundImage = 'changed shell treatment';
  themeChanged();
  expect(surface.style.backgroundColor).toBe(paint.backgroundColor);
  expect(surface.style.backgroundImage).toBe(paint.backgroundImage);
  expect(parent.children).toContain(old);
  if (typeof dispose === 'function') dispose();
  expect(disconnect).toHaveBeenCalledOnce();
});
it.each([undefined, 'Bot 2'])('CTRL-003 picture targets retain accessible names, label fallback and token badge metadata (%s)', badgeLabel => {
  hooks.index = 0; hooks.effects = []; hooks.deps = [];
  const node = LayoutEngine({ layout:{revision:0,controls:[{kind:'grid',id:'pictures',rows:1,cols:1,cells:[{image:'portrait',label:'Portrait',colour:'seat-2',badge:{colour:'seat-1',text:'1',tick:true,...(badgeLabel ? {label:badgeLabel} : {})}}]}]}, images:{portrait:'/picture.webp','portrait-mask':'/mask.webp'},area:{width:844,height:314},viewport:{width:844,height:390},onOutput:vi.fn() });
  const wrapper=children(node)[1]; if(!wrapper)throw Error('Missing part');
  hooks.index=10;
  const partNode=children(wrapper)[0]; if(!partNode)throw Error('Missing content');
  const part=invoke(partNode), grid=children(part)[0]; if(!grid)throw Error('Missing grid');
  const targetNode=children(grid)[0]; if(!targetNode)throw Error('Missing target');
  hooks.index=20;
  const target=invoke(targetNode);
  expect((target.props as Record<string,unknown>)['aria-label']).toBe('Portrait');
  const badge=children(target).find(n=>(n.props as Record<string,unknown>).class==='ka-layout-badge');
  expect((badge?.props as Record<string,unknown>)['aria-label']).toBe(`${badgeLabel ?? 'Seat 1'}, Ready`);
  const label=children(target)[0]; if(!label)throw Error('Missing label');
  const picture=children(label)[0]; if(!picture)throw Error('Missing picture');
  expect(picture.props).toMatchObject({url:'/picture.webp',mask:'/mask.webp',colour:'seat-2',label:'Portrait'});
  hooks.index=30;
  const fallback=invoke(picture);
  expect(children(fallback)[0]?.props).toMatchObject({children:'Portrait'});
});

it.each(['plain-grid', 'picture-grid', 'single-option', 'multi-option'])('CTRL-003 selection snapshots are scoped to picture grids and single options (%s)', kind => {
  const picture = kind === 'picture-grid';
  const fades = picture || kind === 'single-option';
  const renderTarget = (selected: boolean) => {
    let layout: Layout = { revision: 1, controls: [{ kind: 'grid', id: 'grid', rows: 4, cols: 4, cells: Array.from({ length: 16 }, () => ({ state: selected ? 'selected' : 'plain', ...(picture ? { image: 'cook' } : { faceDown: true }) })) }] };
    if (kind.endsWith('option')) layout = { revision: 1, controls: [{ kind: 'options', id: 'options', options: Array.from({ length: kind === 'single-option' ? 1 : 2 }, (_, index) => ({ id: String(index), label: String(index), state: selected ? 'selected' : 'plain' })) }] };
    const wrapper = children(engine(layout))[1]; if (!wrapper) throw Error('wrapper');
    const part = children(wrapper)[0]; if (!part) throw Error('part');
    hooks.index = 10;
    const grid = children(invoke(part))[0]; if (!grid) throw Error('grid');
    const target = children(grid)[0]; if (!target) throw Error('target');
    hooks.index = 20;
    invoke(target);
  };
  const attributes = new Map([['aria-pressed', 'false'], ['data-state', 'plain'], ['data-target', 'target'], ['data-control', 'control']]);
  const old = { style: {}, classList: { add: vi.fn() }, removeAttribute: (key: string) => attributes.delete(key), setAttribute: (key: string, value: string) => attributes.set(key, value), animate: () => ({ finished: new Promise(() => { /* keep the snapshot alive for inspection */ }), cancel: vi.fn() }), remove: vi.fn() };
  const append = vi.fn(), cloneNode = vi.fn(() => old);
  renderTarget(false);
  const ref = hooks.refs[20]; if (!ref) throw Error('ref');
  ref.current = { cloneNode, parentElement: { append }, animate: () => ({ cancel: vi.fn() }) };
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  renderTarget(true);
  hooks.effects.at(-2)?.();
  expect(cloneNode).toHaveBeenCalledTimes(fades ? 1 : 0);
  expect(append).toHaveBeenCalledTimes(fades ? 1 : 0);
  if (fades) {
    expect(old.classList.add).toHaveBeenCalledWith('ka-layout-ghost');
    for (const key of ['aria-pressed', 'data-state', 'data-target', 'data-control']) expect(attributes.has(key)).toBe(false);
    expect(attributes.get('aria-hidden')).toBe('true');
  }
  cloneNode.mockClear(); append.mockClear();
  renderTarget(false);
  hooks.effects.at(-2)?.();
  expect(append).toHaveBeenCalledTimes(fades ? 1 : 0);
});

it('TR-055 marks a highlighted control without replacing its stable input node', () => {
  const base: Layout = { revision: 0, controls: [{ kind: 'stick', id: 'move' }] };
  const before = children(engine(base)).find(n => (n.props as Record<string, unknown>)['data-part'] === 'move');
  const after = children(engine({ ...base, controls: [{ kind: 'stick', id: 'move', highlighted: true }] })).find(n => (n.props as Record<string, unknown>)['data-part'] === 'move');
  expect(before?.key).toBe(after?.key);
  expect((after?.props as Record<string, unknown>)['data-highlighted']).toBe('true');
});

it('CTRL-002 CTRL-003 single-option Lock in emits once across selection crossfade and pointerup/click', () => {
  const output = vi.fn<(output: LayoutOutput) => void>();
  const draw = (selected: boolean) => {
    const wrapper = children(engine({ revision: selected ? 2 : 1, controls: [{ kind: 'options', id: 'lock', options: [{ id: 'go', label: selected ? 'Locked in' : 'Lock in', state: selected ? 'selected' : 'plain' }] }] }, output))[1];
    if (!wrapper) throw Error('wrapper');
    const part = children(wrapper)[0]; if (!part) throw Error('part');
    hooks.index = 10;
    const items = children(invoke(part))[0]; if (!items) throw Error('items');
    const target = children(items)[0]; if (!target) throw Error('target');
    hooks.index = 20; invoke(target);
  };
  class Button extends EventTarget {
    dataset = { control: 'lock:go', held: 'false' }; style = {}; offsetWidth = 110; offsetHeight = 110;
    classList = { add: vi.fn() }; inert = false;
    parentElement = { append: vi.fn() };
    removeAttribute() { /* cloned attributes do not affect listeners */ }
    setAttribute() { /* aria attributes */ }
    remove() { /* animation cleanup */ }
    getBoundingClientRect() { return { left: 0, top: 0, width: 110, height: 110 }; }
    getAnimations() { return []; }
    animate() { return { finished: new Promise(() => { /* retain ghost */ }), cancel: vi.fn() }; }
    setPointerCapture() { /* capture stub */ }
    cloneNode() { return ghost; }
  }
  const ghost = new Button(), button = new Button();
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', Object.assign(new EventTarget(), { hidden: false }));
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  draw(false);
  const ref = hooks.refs[20]; if (!ref) throw Error('ref'); ref.current = button;
  const dispose = hooks.effects.at(-1)?.();
  const pointer = (node: Button, type: string) => {
    const event = new Event(type, { cancelable: true });
    Object.assign(event, { button: 0, pointerId: 1, clientX: 55, clientY: 55 }); node.dispatchEvent(event);
  };
  try {
    pointer(button, 'pointerdown');
    draw(true); const cleanup = hooks.effects.at(-2)?.();
    expect(button.parentElement.append).toHaveBeenCalledWith(ghost);
    expect(ghost.inert).toBe(true);
    for (const node of [button, ghost]) { pointer(node, 'pointerup'); pointer(node, 'click'); }
    expect(output.mock.calls.map(call => call[0])).toEqual([{ control: 'lock', phase: 'choose', value: 'go', revision: 1 }]);
    if (typeof cleanup === 'function') cleanup();
  } finally { if (typeof dispose === 'function') dispose(); }
});

it('D-328 counts the motion row when fitting every placed box at 844×340', () => {
  const tree = LayoutEngine({ layout:{ revision:1, controls:[{ kind:'tilt', id:'tilt' }, { kind:'stick', id:'move' }, { kind:'button', id:'a', button:'face-bottom', label:'Act' }, { kind:'button', id:'b', button:'face-top', label:'Back' }] }, area:{ width:844, height:340 }, viewport:{ width:844, height:390 }, onOutput:vi.fn() });
  const style = (tree.props as unknown as { style:Record<string,string> }).style;
  const scale = Number(style.transform?.match(/scale\(([^)]+)\)/)?.[1] ?? 1);
  const parts = children(tree).filter(node => (node.props as Record<string,unknown>)['data-part']);
  expect(parts.length).toBeGreaterThan(0);
  for (const part of parts) {
    const box = (part.props as unknown as { style:Record<string,string> }).style;
    expect((parseFloat(box.top ?? '0') + parseFloat(box.height ?? '0')) * scale).toBeLessThanOrEqual(340);
    // Scaling uses the top-centre origin, leaving equal horizontal insets.
    const left = (844 - 844 * scale) / 2 + parseFloat(box.left ?? '0') * scale;
    expect(left).toBeGreaterThanOrEqual(0);
    expect(left + parseFloat(box.width ?? '0') * scale).toBeLessThanOrEqual(844);
  }
});
it('CTRL-002 reserves no motion row for another audience', () => {
  const tree = engine({ revision:1, controls:[{ kind:'tilt', id:'tilt', audience:'leader' }, { kind:'button', id:'a', button:'face-bottom', label:'Act' }] });
  expect(children(tree).some(node => typeof node.type === 'function' && node.type.name === 'MotionParts')).toBe(false);
});


it.each([[844,301,1],[874,290,0.98657],[844,322,1]])('CTRL-007 CTRL-002 D-341 renders placement directly at %i × %i', (width,height,expectedScale) => {
  const layout:Layout = { revision:1,controls:[{ id:'stick',kind:'stick' },
    ...(['face-top','face-left','face-right','face-bottom'] as const).map(button => ({ id:button,kind:'button' as const,button,label:button })),
    { id:'shake',kind:'shake',button:'face-bottom' }] };
  const area = { width,height }, viewport = { width,height:height+68 };
  const placement = placeController(layout,null,area,false,{},viewport,motionStatusHeight(layout,false));
  const tree = LayoutEngine({ layout,area,viewport,onOutput:vi.fn() });
  const nodes = children(tree);
  const motion = nodes.find(node => typeof node.type === 'function' && node.type.name === 'MotionParts');
  expect(motion).toBeDefined();
  expect((motion?.props as unknown as { statusBox:unknown }).statusBox).toEqual(placement.status);
  const parts = nodes.filter(node => (node.props as Record<string,unknown>)['data-part']);
  expect(parts).toHaveLength(placement.parts.length);
  for (const box of placement.parts) {
    const node = parts.find(part => (part.props as Record<string,unknown>)['data-part'] === box.control.id);
    expect(node).toBeDefined();
    expect((node?.props as unknown as { style:unknown }).style).toMatchObject({
      left:`${String(box.left)}px`,top:`${String(box.top)}px`,width:`${String(box.width)}px`,height:`${String(box.height)}px`,
    });
  }
  const style = (tree.props as { style:Record<string,string> }).style;
  const scale = Number(style.transform?.match(/scale\(([^)]+)\)/)?.[1] ?? 1);
  expect(Math.abs(scale-expectedScale)).toBeLessThan(0.001);
  if (expectedScale === 1) expect(scale).toBe(1);
});

it('CTRL-002 timer is a full-width read-only part with no tap meaning', async () => {
  const { layoutTapSignature } = await import('./layout-types');
  const clock:Layout = {revision:1,controls:[{kind:'timer',id:'clock',totalMs:20000,remainingMs:5000}]};
  expect(layoutTapSignature(clock)).toBe(layoutTapSignature({revision:1,controls:[]}));
  const tree = children(engine(clock));
  const part = tree.find(n => (n.props as Record<string,unknown>)['data-part'] === 'clock');
  expect(part).toBeDefined();
  if (!part) throw new Error('Missing timer part');
  const timerPart = children(part)[0];
  if (!timerPart) throw new Error('Missing timer content');
  const content = invoke(timerPart);
  expect((content.props as Record<string,unknown>)['data-kind']).toBe('timer');
  const timerChild = children(content)[0];
  if (!timerChild) throw new Error('Missing timer');
  expect((timerChild.props as Record<string,unknown>).revision).toBe(1);
  hooks.deps = [];
  const timer = invoke(timerChild);
  const before = hooks.deps.at(-1);
  expect(before).toEqual([20000,5000,false,1]);
  invoke({ ...timerChild, props: { ...timerChild.props, revision:2 } } as VNode<Record<string,unknown>>);
  expect(hooks.deps.at(-1)).toEqual([20000,5000,false,2]);
  expect((timer.props as Record<string,unknown>).role).toBe('timer');
});


it('CTRL-002 K-14 scaled every layout clears copied texture and restores it only at full scale', () => {
  const surface = { style:{} as Record<string,string>, removeAttribute:vi.fn((name:string) => {
    if (name === 'style') surface.style = {};
  }) };
  const shell = { getBoundingClientRect:() => ({ left:0,top:0,width:667,height:375 }) };
  const root = { cloneNode:() => null, querySelector:() => surface, closest:() => shell,
    getBoundingClientRect:() => ({ left:0,top:55 }), parentElement:shell };
  vi.stubGlobal('window',new EventTarget());
  vi.stubGlobal('ResizeObserver',class { observe() { /* manual */ } disconnect() { /* manual */ } });
  vi.stubGlobal('MutationObserver',class { observe() { /* manual */ } disconnect() { /* manual */ } });
  const paint = { backgroundColor:'var(--ka-bg)',backgroundImage:'var(--ka-bg-treatment)',backgroundSize:'8px 8px',backgroundPosition:'0px 0px' };
  const computed = vi.fn(() => paint);
  vi.stubGlobal('getComputedStyle',computed);
  const every = layoutFixtures.every;
  if (!every) throw Error('Missing every fixture');
  const render = (scaled:boolean) => {
    hooks.index = 0; hooks.effects = []; hooks.deps = [];
    const tree = LayoutEngine({ layout:scaled ? every : { revision:1,controls:[] },
      area:{ width:667,height:307 },viewport:{ width:667,height:375 },onOutput:vi.fn() });
    const ref = hooks.refs[0]; if (!ref) throw Error('Missing root'); ref.current = root;
    const dispose = hooks.effects[4]?.();
    if (typeof dispose === 'function') dispose();
    return (tree.props as { style:Record<string,string> }).style;
  };
  render(false);
  expect(surface.style.backgroundImage).toBe(paint.backgroundImage);
  computed.mockClear();
  const style = render(true);
  expect(style.transform).toMatch(/translate\(.+\) scale\(0\./);
  expect(style.transformOrigin).toBe('top left');
  expect(surface.removeAttribute).toHaveBeenCalledWith('style');
  expect(surface.style).toEqual({});
  expect(computed).not.toHaveBeenCalled();
  render(false);
  expect(surface.style.backgroundImage).toBe(paint.backgroundImage);
  const css = readFileSync(new URL('./shell.css',import.meta.url),'utf8');
  expect(css).toMatch(/\.ka-controller-shell\s*\{[^}]*background-image: var\(--ka-bg-treatment\);[^}]*background-size: var\(--ka-bg-treatment-size\)/);
  const layoutCss = readFileSync(new URL('./layout.css',import.meta.url),'utf8');
  expect(layoutCss).toMatch(/\.ka-layout-surface\s*\{[^}]+\}/);
  expect(layoutCss.match(/\.ka-layout-(?:engine|surface)\s*\{[^}]*\}/g)?.join('')).not.toMatch(/background/);
});

it.each(['options', 'grid'] as const)('C-79 emits two choices from overlapping pointers on one %s target (CTRL-003, PLAT-030)', kind => {
  const output = vi.fn<(output: LayoutOutput) => void>();
  const control: Layout['controls'][number] = kind === 'options'
    ? { kind, id:'pick', options:[{ id:'A', label:'A' }] }
    : { kind, id:'pick', rows:1, cols:1, cells:[{ label:'A' }] };
  const wrapper = children(engine({ revision:1, controls:[control] }, output))[1];
  if (!wrapper) throw Error('wrapper');
  const part = children(wrapper)[0]; if (!part) throw Error('part');
  hooks.index = 10;
  const items = children(invoke(part))[0]; if (!items) throw Error('items');
  const target = children(items)[0]; if (!target) throw Error('target');
  hooks.index = 20; invoke(target);
  class Button extends EventTarget {
    dataset = { control:'pick:A', held:'false' }; style = {}; offsetWidth = 110; offsetHeight = 110;
    getBoundingClientRect() { return { left:0, top:0, width:110, height:110 }; }
    getAnimations() { return []; }
    animate() { return { cancel:vi.fn() }; }
    setPointerCapture() { /* capture stub */ }
  }
  const button = new Button();
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', Object.assign(new EventTarget(), { hidden:false }));
  const ref = hooks.refs[20]; if (!ref) throw Error('ref'); ref.current = button;
  const dispose = hooks.effects.at(-1)?.();
  const pointer = (type:string, id:number) => {
    const event = new Event(type, { cancelable:true });
    Object.assign(event, { button:0, pointerId:id, clientX:55, clientY:55, pointerType:'touch', isPrimary:id === 1 });
    button.dispatchEvent(event);
  };
  try {
    pointer('pointerdown', 1); pointer('pointerdown', 2);
    expect(output.mock.calls.map(call => call[0])).toEqual([
      { control:'pick', phase:'choose', value:kind === 'options' ? 'A' : 0, revision:1 },
      { control:'pick', phase:'choose', value:kind === 'options' ? 'A' : 0, revision:1 },
    ]);
    pointer('pointerup', 1); expect(button.dataset.held).toBe('true');
    pointer('pointercancel', 2); expect(button.dataset.held).toBe('false');
    expect(output).toHaveBeenCalledTimes(2);
  } finally { if (typeof dispose === 'function') dispose(); }
});

it('CTRL-001 CTRL-002 D-441 measures header pseudo targets against the unscaled play origin', () => {
  const disconnect = vi.fn();
  const observe = vi.fn();
  vi.stubGlobal('ResizeObserver',class { observe = observe; disconnect = disconnect; });
  vi.stubGlobal('MutationObserver',class { observe = observe; disconnect = disconnect; });
  const button = {clientLeft:3,clientTop:3,getBoundingClientRect:() => ({left:458,top:16,right:547,bottom:50,width:89,height:34})};
  vi.stubGlobal('getComputedStyle',vi.fn(() => ({content:'""',left:'0px',top:'-8px',width:'83px',height:'68px'})));
  const header = {querySelectorAll:() => [button]};
  const play = {getBoundingClientRect:() => ({left:8,top:79})};
  engine({revision:1,controls:[]});
  const root = hooks.refs[0];
  if (!root) throw new Error('Missing engine root');
  root.current = {parentElement:play,closest:() => ({querySelector:() => header})};
  const stop = hooks.effects.at(-1)?.();
  const update = hooks.updates.at(-1) as (old:unknown[]) => unknown[];
  expect(update([])).toEqual([{left:429,top:-89,width:131,height:110}]);
  expect(observe).toHaveBeenCalledWith(header);
  expect(observe).toHaveBeenCalledWith(play);
  stop?.();
  expect(disconnect).toHaveBeenCalledTimes(2);
});


it.each(['lobby leader', 'lobby follower', 'paused', 'results', 'Ali Bomb watch', 'Rabakz ineligible question', 'Wok the Fudge play'])('CTRL-001/002 %s has one button per face part even during an outgoing layout fade', screen => {
  vi.useFakeTimers();
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
  const watch = layoutFixtures.watch, play = layoutFixtures['stick-faces'];
  if (!watch || !play) throw Error('Missing game fixtures');
  // Representative wire layouts: lobby home has only Choose for its leader;
  // followers have unused slots; pause/results use the standard menu remote.
  const menu: Layout = { revision: 0, controls: screen === 'lobby follower' ? [] : screen === 'lobby leader'
    ? [{ kind: 'button', id: 'console-menu-choose', button: 'face-right', label: 'Choose' }]
    : [{ kind: 'stick', id: 'console-menu-stick' }, { kind: 'button', id: 'console-menu-choose', button: 'face-right', label: 'Choose' }, { kind: 'button', id: 'console-menu-back', button: 'face-bottom', label: 'Back' }] };
  const layout = phoneLayout(screen === 'Ali Bomb watch' ? watch
    : screen === 'Rabakz ineligible question' ? { revision: 1, controls: [{ kind: 'timer', id: 'timer', totalMs: 10000, remainingMs: 5000 }] }
    : screen === 'Wok the Fudge play' ? play : menu, { leader: screen !== 'lobby follower' });
  const tree = engine(layout);
  const parts = children(tree).filter(node => (node.props as Record<string, unknown>)['data-part']);
  const faces = parts.filter(node => layout.controls.some(c => c.id === (node.props as Record<string, unknown>)['data-part'] && c.kind === 'button'));
  expect(faces).toHaveLength(4);
  for (const [index, wrapper] of faces.entries()) {
    hooks.index = 100 + index * 30;
    const part = children(wrapper)[0]; if (!part) throw Error('Missing part');
    const target = children(invoke(part))[0]; if (!target) throw Error('Missing target');
    const button = invoke(target);
    expect(button.type).toBe('button');
    expect((button.props as Record<string, unknown>)['data-control']).toBe((wrapper.props as Record<string, unknown>)['data-part']);
  }
  // Keep a real renderer transition's outgoing snapshot alive. Model the exact
  // selector attributes cloned from the mounted layout, including its wrappers.
  const attributes = parts.map(part => new Map<string, string>([['data-part', String((part.props as Record<string, unknown>)['data-part'])]]));
  const nodes = attributes.map(attrs => ({ removeAttribute: (key: string) => { attrs.delete(key); } }));
  const old = new PrivateNode();
  const metadata = new Map<string, string>();
  Object.assign(old, { setAttribute: (key: string, value: string) => { metadata.set(key, value); } });
  old.querySelectorAll = selector => nodes.filter((_, index) => selector.split(', ').some(attr => attributes[index]?.has(attr.slice(1, -1)))) as unknown as PrivateNode[];
  const root = new PrivateNode(), parent = new PrivateNode(); parent.append(root);
  Object.assign(root, { parentElement: parent, cloneNode: () => old });
  root.querySelector = () => null;
  const ref = hooks.refs[0]; if (!ref) throw Error('Missing engine ref'); ref.current = root;
  engine({ ...layout, revision: layout.revision + 1, controls: [...layout.controls, { kind: 'text', id: 'next', text: 'Next' }] });
  const transitionEffect = hooks.effects.find((_, index) => {
    const deps = hooks.deps[index];
    return deps?.length === 1 && typeof deps[0] === 'string' && deps[0].includes(':');
  });
  expect(transitionEffect).toBeDefined();
  transitionEffect?.();
  expect(parent.children).toContain(old);
  expect(old.inert).toBe(true);
  expect(metadata.get('aria-hidden')).toBe('true');
  for (const part of parts) {
    const id = String((part.props as Record<string, unknown>)['data-part']);
    expect(1 + attributes.filter(attrs => attrs.get('data-part') === id).length).toBe(1);
  }
});


it('CTRL-001 D-454 draws the stick border without offsetting its capture origin', () => {
  const css = readFileSync(new URL('./stick.css', import.meta.url), 'utf8');
  const slot = /\.ka-stick-slot \{([^}]+)\}/.exec(css)?.[1];
  expect(slot).toBeDefined();
  expect(slot).not.toMatch(/border\s*:/);
  expect(css).toMatch(/\.ka-stick-slot::before \{[^}]*inset: 0;[^}]*border: var\(--ka-panel-edge\);[^}]*pointer-events: none/);
});

it('CTRL-001 enabled sticks omit aria-disabled while unused sticks expose it', () => {
  expect(Stick({onChange:vi.fn()}).props['aria-disabled']).toBeUndefined();
  expect(Stick({onChange:vi.fn(),disabled:true}).props['aria-disabled']).toBe(true);
});

it('CTRL-001 CTRL-003 transition keeps one live stick and its outgoing copy cannot interact', () => {
  const layout: Layout = { revision: 1, controls: [{ kind: 'stick', id: 'move' }] };
  const tree = engine(layout);
  expect(children(tree).filter(node => (node.props as Record<string, unknown>)['data-part'] === 'move')).toHaveLength(1);
  const old = new PrivateNode(), root = new PrivateNode(), parent = new PrivateNode();
  parent.append(root);
  const metadata = new Map<string, string>();
  Object.assign(old, { setAttribute: (key: string, value: string) => { metadata.set(key, value); } });
  Object.assign(root, { parentElement: parent, cloneNode: () => old });
  root.querySelector = () => null;
  const ref = hooks.refs[0]; if (!ref) throw Error('Missing engine ref'); ref.current = root;
  const next = engine({ ...layout, revision: 2, controls: [...layout.controls, { kind: 'text', id: 'lesson', text: 'Next lesson' }] });
  const transitionEffect = hooks.effects.find((_, index) => {
    const deps = hooks.deps[index];
    return deps?.length === 1 && typeof deps[0] === 'string' && deps[0].includes(':');
  });
  expect(transitionEffect).toBeDefined();
  transitionEffect?.();
  expect(parent.children).toContain(old);
  expect(old.classes.has('ka-layout-ghost')).toBe(true);
  expect(old.inert).toBe(true);
  expect(metadata.get('aria-hidden')).toBe('true');
  expect(children(next).filter(node => (node.props as Record<string, unknown>)['data-part'] === 'move')).toHaveLength(1);
  const css = readFileSync(new URL('./layout.css', import.meta.url), 'utf8');
  expect(css).toMatch(/\.ka-layout-ghost, \.ka-layout-ghost \* \{ pointer-events: none !important;/);
});


it('CTRL-002 reports a measured minimum-step label overflow through engine data-fits', () => {
  const layout:Layout = {revision:1,privatePick:true,controls:[{kind:'grid',id:'cells',rows:1,cols:1,cells:[{label:'Answer'}]}]};
  expect(engine(layout).props['data-fits']).toBe('true');
  hooks.labelFits = {cells:false};
  expect(engine(layout).props['data-fits']).toBe('false');
  hooks.labelFits = {cells:true};
  expect(engine(layout).props['data-fits']).toBe('true');
  hooks.labelFits = {removed:false};
  expect(engine(layout).props['data-fits']).toBe('true');
});

it('CTRL-002 clears a stale group failure when the same id becomes read-only or changes kind', () => {
  const layout:Layout = {revision:1,privatePick:true,controls:[{kind:'grid',id:'cells',rows:1,cols:1,cells:[{label:'Answer'}]}]};
  hooks.labelFits = {cells:false};
  const wrapper = children(engine(layout))[1];
  const part = wrapper && children(wrapper)[0];
  if (!part || typeof part.type !== 'function') throw Error('Missing Part');
  for (const change of [{readOnly:true},{control:{kind:'text',id:'cells',text:'Watch'}}]) {
    hooks.index = 10; hooks.effects = []; hooks.updates = [];
    (part.type as (props:unknown) => VNode)({...part.props,...change});
    const group = hooks.refs[10]; if (!group) throw Error('Missing group ref');
    group.current = {}; // Prove readOnly/kind guards clear state even with a mounted group.
    hooks.effects[0]?.();
    expect(hooks.updates).toHaveLength(1);
    const update = hooks.updates[0] as (old:Record<string,boolean>) => Record<string,boolean>;
    hooks.labelFits = update({cells:false});
    expect(hooks.labelFits).toEqual({cells:true});
    expect(engine(layout).props['data-fits']).toBe('true');
  }
});
