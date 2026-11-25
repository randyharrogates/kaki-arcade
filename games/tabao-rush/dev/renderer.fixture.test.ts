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
  expect(action(latest(),0)).toBe('throw');
  expect(latest().stations.some(s=>s.fire&&s.worker===1)).toBe(false);
  if(versus){const cook=latest().cooks[4];if(!cook)throw new Error('Missing cook 5');expect(latest().level.tiles[Math.floor(cook.y)*latest().level.width+Math.floor(cook.x)]?.kind).toBe('floor');}
  const checkSpacing=()=>{
    const cooks=latest().cooks;
    for(let i=0;i<cooks.length;i++)for(let j=i+1;j<cooks.length;j++){
      const a=cooks[i],b=cooks[j];if(!a||!b)throw new Error('Missing cook');
      expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeGreaterThanOrEqual(0.8);
    }
  };
  checkSpacing();
  const showcase=latest(),thrower=showcase.items.find(i=>i.place.kind==='flight')?.place;
  if(thrower?.kind!=='flight')throw new Error('Missing showcase flight');
  expect(showcase.items.some(i=>i.place.kind==='held'&&i.place.cook===thrower.thrower)).toBe(false);
  if(versus)expect(showcase.cooks[4]?.x).toBeLessThan(showcase.level.width/2);
  window.__trState('carry-walk');checkSpacing();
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
  // TR-021: these named states supply D-480's single-batch renderer stills.
  window.__trState('target-labelled');
  const labelled=latest().cooks[0]?.targetTile;expect(labelled).not.toBeNull();
  expect(latest().cooks.every(c=>c.targetTile===labelled)).toBe(true);
  expect(latest().level.tiles[labelled??-1]?.kind).toBe('station');
  const rice=latest().level.tiles[labelled??-1];
  expect(rice?.kind==='station'&&rice.ingredient).toBe('rice');
  const tile=latest().level.tiles.findIndex((t,i)=>t.kind==='station'&&i!==labelled);
  expect(tile).toBeGreaterThanOrEqual(0);
  window.__trState('target-labelled',tile+1);
  expect(latest().cooks.every(c=>c.targetTile===tile)).toBe(true);
  window.__trState('target-labelled');
  expect(latest().cooks.every(c=>c.targetTile===labelled)).toBe(true);

});

it.each([1,2,8])('TR-021 D-480 still fixture supplies labelled and unlabelled targets with %s cooks',async count=>{
  vi.useFakeTimers();
  const document={body:{append:vi.fn()},documentElement:{dataset:{}},createElement:()=>({querySelector:()=>null})};
  const window={} as {__trState:(name:string,at?:number)=>void};
  vi.stubGlobal('document',document);vi.stubGlobal('window',window);
  vi.stubGlobal('location',{search:`?players=${String(count)}&targets=1`});
  vi.stubGlobal('innerWidth',1920);vi.stubGlobal('innerHeight',1080);vi.stubGlobal('addEventListener',vi.fn());
  const views:View[]=[];
  await startRenderer((_root,options)=>{views.push(options.view);return {ready:Promise.resolve(),update:next=>{views.push(next.view);},destroy:vi.fn()};});
  for(const name of ['target-labelled','target-unlabelled']){
    window.__trState(name);const view=views.at(-1);expect(view).toBeDefined();
    const tile=view?.cooks[0]?.targetTile;expect(tile).not.toBeNull();
    expect(view?.cooks).toHaveLength(count);expect(view?.cooks.every(c=>c.targetTile===tile)).toBe(true);
    expect(view?.level.tiles[tile??-1]?.kind).toBe(name==='target-labelled'?'station':'counter');
  }
});
