import {afterEach,expect,it,vi} from 'vitest';
import {startRenderer} from './renderer.fixture';
import {action,type View} from '../host/model';
vi.mock('../host',()=>({ConsoleScreen:{mount:vi.fn()}}));
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers();});
it.each([false,true])('TR-034/TR-035 review fixtures publish real release/serve/extinguish poses (versus=%s)',async versus=>{
  vi.useFakeTimers();
  const document={body:{append:vi.fn()},documentElement:{dataset:{}},createElement:()=>({querySelector:()=>null})};
  const window={} as {__trState:(name:string,at?:number)=>void};
  vi.stubGlobal('document',document);vi.stubGlobal('window',window);
  vi.stubGlobal('location',{search:versus?'?players=8&versus=1':'?players=8'});
  vi.stubGlobal('innerWidth',1920);vi.stubGlobal('innerHeight',1080);vi.stubGlobal('addEventListener',vi.fn());
  const views:View[]=[];
  await startRenderer((_root,options)=>{
    views.push(options.view);
    return {ready:Promise.resolve(),update:next=>{views.push(next.view);},destroy:vi.fn()};
  });
  const latest=()=>{const view=views.at(-1);if(!view)throw new Error('Missing publication');return view;};
  expect(action(latest(),0)).toBe('carry-walk');
  expect(latest().stations.some(s=>s.fire&&s.worker===1)).toBe(false);
  if(versus){const cook=latest().cooks[4];if(!cook)throw new Error('Missing cook 5');expect(latest().level.tiles[Math.floor(cook.y)*latest().level.width+Math.floor(cook.x)]?.kind).toBe('floor');}
  window.__trState('serve');expect(action(latest(),0)).toBe('serve');
  window.__trState('extinguish');expect(action(latest(),0)).toBe('extinguish');
  const count=views.length;
  window.__trState('throw',0);
  const held=views[count],released=views[count+1];
  expect(held?.items.find(i=>i.id===200)?.place.kind).toBe('held');expect(released?.items.find(i=>i.id===200)?.place.kind).toBe('flight');
  expect(held&&action(held,0)).toBe('carry-walk');expect(action(latest(),0)).toBe('throw');
  const item=latest().items.find(i=>i.id===200);if(item?.place.kind!=='flight')throw new Error('Missing flight');
  expect(latest().tick-item.place.startStep).toBe(0);
  const afterRelease=views.length;
  window.__trState('throw',1);
  expect(views.length).toBe(afterRelease+1); // Later samples must not restart the clip.
  expect(latest().tick).toBe(122);
});
