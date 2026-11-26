import { guidanceFixture } from './guidance.fixture';
import { tutorialFixture, tutorialFixtureTick } from './tutorial.fixture';
import { occupiedWorktop } from './occupied-worktop.fixture';
import { itemStatePage } from './item-states.fixture';
import { servedDishes } from './served-dishes.fixture';
import { ConsoleScreen } from '../host';
import { tabaoRush } from '../src/rules/game';
import { ARENAS, FULL_KITCHEN, FIRST_KITCHEN } from '../src/levels/catalogue';
import { loadLevel } from '../src/levels/loader';
import { targetPlaque } from '../host/target-highlight';
import { inventory } from '../src/rules/state';
import type { Item, TabaoState } from '../src/rules/state';
import { PLAYER_COLOURS } from '../../../packages/ui/src/colour';
import { createTick } from '@kaki/platform';
import type { SampledInput } from '@kaki/sim-core';
type Options=Parameters<typeof ConsoleScreen.mount>[1];
type Mounted=ReturnType<typeof ConsoleScreen.mount>;
export async function startRenderer(mount:(root:HTMLElement,options:Options)=>Mounted|Promise<Mounted>=(root,options)=>ConsoleScreen.mount(root,options)){
const params=new URLSearchParams(location.search);
const guidance=params.has('guidance');
const tutorial=params.get('tutorial')==='1';
const versus=params.get('versus')==='1';
const fixtureLevel=params.get('targets')==='1'?FIRST_KITCHEN:versus?ARENAS[0] ?? FULL_KITCHEN:FULL_KITCHEN;
const detail=params.get('detail')==='half'?'half' as const:'full' as const;
const count=Math.max(1,Math.min(8,Number(params.get('players') ?? 8)));
const players=Array.from({length:count},(_,i)=>({id:`cook-${String(i)}`,seat:i+1,name:`Cook ${String(i+1)}`,...(versus?{team:i%2===0?0 as const:1 as const}:{}),colour:PLAYER_COLOURS[i]?.token ?? 'seat-1' as const}));
const loaded=loadLevel(fixtureLevel,707,players);if(!loaded.state)throw new Error(loaded.problems.join('\n'));
let state:TabaoState=tutorial?tutorialFixture(players):guidance?guidanceFixture(loaded.state):loaded.state, running=false;


const root=document.createElement('main');document.body.append(root);
const options=()=>({view:tabaoRush.publicView(params.has('stationHints') ? {...state,stationHints:true} : state),width:innerWidth,height:innerHeight,detail});
const screen=await mount(root,options());
// T-21 round 10 recorded Char kway teow as the widest title. Pin that
// review case first; the exit state exposes Kopi / teh and its cup portion icon.
const versusDishes=['char-kway-teow','kopi-teh','kaya-toast'] as const;
if(versus)document.documentElement.dataset.trVersusDishes=JSON.stringify(versusDishes);
function publish(){screen.update(options());if(tutorial)document.documentElement.dataset.trPhase=state.phase;}
function advance(){
  const frames=new Map<string,SampledInput>(players.map((p,i)=>[p.id,{held:0,pressed:0,released:0,age:0,seq:state.tick,axes:[Math.sin(state.tick/120+i),Math.cos(state.tick/120+i),0,0]}]));
  state=tabaoRush.step(state,(tutorial?tutorialFixtureTick(state,frames):createTick({frames})),1/60);
  publish();
}
/** Real rules continue running for performance. Named review states seed station/item
 * conditions first, then pass through publicView; no alternate renderer or mock view. */
let fixtureName="";
function fixture(name:string,at=0){
  const northSeat5=name==='north-seat5';
  if(northSeat5)name='north';
  const northFacing=name==='north-east'?0:name==='north-west'?4:name==='north-south'?2:6;
  if(name==='north-east'||name==='north-west'||name==='north-south')name='north';
  const previousLevel=state.level, same=fixtureName===name||name==='exit'||name==='done';fixtureName=name;
  running=false;
  const base=loadLevel(fixtureLevel,707,players).state;if(!base)throw new Error('Invalid fixture');state=same?{...base,level:previousLevel}:base;
  if (name === 'occupied-worktop') {
    const sample=occupiedWorktop(base,at);
    state=sample.state;
    document.documentElement.dataset.occupiedTile=String(sample.tile);
    publish();
    return;
  }
  if (name === 'item-states') {
    const page = itemStatePage(base, at);
    state = page.state;
    Object.assign(window, { __trItemStates: { page: at, pages: page.pages, entries: page.ledger } });
    publish();
    return;
  }
  const items:Item[]=[];
  state={...state,tick:120+at,cooks:state.cooks.map((c,i)=>({...c,x:2+i*1.3+((name==='walk'||name==='carry-walk')?at/60*3:0),y:3,facing:((name==='walk'||name==='carry-walk')?0:i%8) as 0|1|2|3|4|5|6|7,vx:name==='walk'?3:0,vy:0}))};
  if(versus)state={...state,cooks:state.cooks.map((c,i)=>{
    if(i!==4)return c;
    // Seat 5 used to start on the solid centre divider.
    const tile=state.level.tiles.findIndex((t,tile)=>t.kind==='floor'&&tile%state.level.width<state.level.width/2&&state.cooks.every((other,j)=>j===i||Math.hypot(tile%state.level.width+0.5-other.x,Math.floor(tile/state.level.width)+0.5-other.y)>=0.8));
    return tile<0?c:{...c,x:tile%state.level.width+0.5,y:Math.floor(tile/state.level.width)+0.5};
  })};
  if(name==='carry-walk'||name==='showcase')for(const c of state.cooks)if(name!=='showcase'||c.id!==players[0]?.id)items.push({id:items.length+100,kind:'raw',ingredient:'chicken',place:{kind:'held',cook:c.id}});
  if(name==='showcase')items.push({id:200,kind:'chopped',ingredient:'cucumber',place:{kind:'flight',start:{x:2,y:3},end:{x:6.5,y:3.5},rest:{kind:'floor',tile:3*state.level.width+6},startStep:120,duration:23,thrower:players[0]?.id ?? ''}});
  if(name==='carry-walk')state={...state,cooks:state.cooks.map(c=>({...c,vx:3}))};
  const stations={...state.stations};
  const station=Object.values(stations).find(s=>name==='extinguish'?['wok','grill','pot','rice'].includes(s.type):s.type===(name==='serve'||name==='entrance'||name==='rejection'?'serving':name==='wash'?'sink':name==='chop'||name==='done'||name==='north'?'chop':'wok'));
  if(station && ['chop','stir','wash','serve','extinguish','done','rejection','north'].includes(name))state={...state,cooks:state.cooks.map((c,i)=>i===0?{...c,x:station.tile%state.level.width+0.5+(station.tile%state.level.width===0?1:station.tile%state.level.width===state.level.width-1?-1:0),y:Math.floor(station.tile/state.level.width)+0.5+(Math.floor(station.tile/state.level.width)===0?1:Math.floor(station.tile/state.level.width)===state.level.height-1?-1:0),facing:Math.floor(station.tile/state.level.width)===0?6:Math.floor(station.tile/state.level.width)===state.level.height-1?2:station.tile%state.level.width===0?4:0,targetTile:station.tile}:c)};
  if(name==='north'&&station){state={...state,cooks:state.cooks.map((c,i)=>i===0?{...c,y:2-Math.min(at,48)/60,vx:northFacing===0?1:northFacing===4?-1:0,vy:northFacing===6?-1:0,facing:northFacing}:c)};items.push({id:205,kind:'raw',ingredient:'chicken',place:{kind:'held',cook:players[0]?.id ?? ''}});}
  if(name==='extinguish')items.push({id:201,kind:'extinguisher',place:{kind:'held',cook:players[0]?.id ?? ''}});
  if(station && ['chop','stir','wash','extinguish','done','rejection','north'].includes(name)){stations[station.tile]={...station,worker:name==='north'?null:players[0]?.seat ?? 1,workedAt:state.tick-1,fire:name==='extinguish',progress:name==='done'?60:15,total:60,...(name==='rejection'?{rejection:{reason:{code:'dirty' as const},until:state.tick+60}}:{}),content:{id:300,kind:'raw',ingredient:'chicken',place:{kind:'counter',tile:station.tile}}};}
  if(name==='served-dishes'||name==='served-dishes-teh'||name==='held-dish'){
    // South-facing hands draw in front of the cook; east is also the base fixture facing.
    if(name==='held-dish')state={...state,cooks:state.cooks.map((c,i)=>i===0?{...c,facing:2}:c)};
    const dishes=servedDishes(name==='served-dishes-teh'?'teh':'kopi');
    const counters=Object.values(stations).filter(s=>s.type!=='serving');
    for(let i=0;i<dishes.length;i++){const dish=dishes[i],counter=counters[i];if(dish&&counter)items.push({...dish,place:{kind:'counter',tile:counter.tile}});}
    const first=dishes[0],serving=Object.values(stations).find(s=>s.type==='serving');
    if(first){
      items.push({...first,id:900,contents:first.contents?.slice(0,1) ?? [],place:{kind:'floor',tile:3*state.level.width+5}});
      items.push({...first,id:901,place:{kind:'held',cook:players[0]?.id ?? ''}});
      const cook=state.cooks[0],plate=items.find(item=>item.id===901);
      document.documentElement.dataset.trHeldDish=cook && plate?.kind==='plate' && plate.place.kind==='held' && plate.place.cook===cook.id && plate.contents?.length
        ? cook.facing===2?'south-plated':'east-plated':'missing';
      if(serving)stations[serving.tile]={...serving,content:{...first,id:902,place:{kind:'counter',tile:serving.tile}}};
    }
  }
  state={...state,players:state.players.map((player,i)=>i===0&&northSeat5?{...player,colour:'seat-5'}:player),stations,inventory:inventory(items),kitchens:state.kitchens?.map(k=>({...k,score:120,tips:20,thresholds:[50,100,200],orders:Array.from({length:6},(_,i)=>({arrivalStep:name==='entrance'?120:state.tick-60,remaining:i===1?1200:i===2?300:2400,total:3600,warning:i===2,id:i,dish:FULL_KITCHEN.allowedDishes[i%FULL_KITCHEN.allowedDishes.length] ?? 'chicken-rice'}))})) ?? []};
  if(name==='showcase'||name==='burning'){
    let index=0;
    const varied={...state.stations};
    for(const station of Object.values(varied).filter(s=>['chop','wok','pot','grill'].includes(s.type))){
      const status=index++%4;
      varied[station.tile]={...station,content:status===0?null:{id:400+station.tile,kind:status===3?'burnt':'cooked',ingredient:'rice',place:{kind:'counter',tile:station.tile}},progress:status>=1?station.total:15,fire:status===3&&name==='showcase',warning:status===1};
    }
    state={...state,stations:varied};
  }
  if(versus)state={...state,kitchens:state.kitchens?.map(k=>({...k,orders:k.orders.slice(0,3).map((order,i)=>({...order,dish:versusDishes[i] ?? 'chicken-rice'}))})) ?? []};
  if(name==='exit')state={...state,kitchens:state.kitchens?.map(k=>({...k,orders:k.orders.slice(1)})) ?? []};
  if(name==='serve')state={...state,orderEvents:[{type:'served',kitchen:'coop',order:0,dish:'chicken-rice',step:120,cook:players[0]?.id ?? '',seat:1,points:100,tip:12,delta:112}]};
  if(name==='throw'){
    // Publish the held socket once before release, including when capture starts at 0.
    const cook=state.cooks[0];if(!cook)throw new Error('Missing thrower');
    const item:Item={id:200,kind:'chopped',ingredient:'cucumber',place:{kind:'held',cook:cook.id}};
    if(!same||at===0){state={...state,tick:120,inventory:inventory([item])};publish();}
    state={...state,tick:121+at,inventory:inventory([{...item,place:{kind:'flight',start:{x:cook.x,y:cook.y},end:{x:6.5,y:3.5},rest:{kind:'floor',tile:3*state.level.width+6},startStep:121,duration:23,thrower:cook.id}}])};
  }
  if(name==='target-labelled'||name==='target-unlabelled'){
    const tile=name==='target-labelled'&&at>0?at-1:state.level.tiles.findIndex((t,i)=>name==='target-labelled'?t.kind==='station'&&!!targetPlaque(state.level,i):t.kind==='counter'&&!targetPlaque(state.level,i));
    if(tile<0)throw new Error('Missing target review tile');
    // Deliberate renderer fixture: share one target, keep all body art away from the plaque.
    state={...state,cooks:state.cooks.map((c,i)=>({...c,targetTile:tile,x:2+i*1.3,y:3,facing:6}))};
  }
  publish();
}
Object.assign(window,{__trClock(ms:number|undefined){const target=root.querySelector('canvas')?.parentElement as (HTMLElement&{__trClock?:(ms:number|undefined)=>void})|null;target?.__trClock?.(ms);},__trState:fixture,__trRun(){running=true;},__trAdvance:advance});
void screen.ready.then(()=>{document.documentElement.dataset.trReady='1';if(tutorial||guidance)publish();else fixture('showcase');if(tutorial?!params.has('perf'):params.has('perf'))running=true;});
const timer=setInterval(()=>{if(running)advance();},1000/60);
addEventListener('resize',publish);addEventListener('pagehide',()=>{clearInterval(timer);screen.destroy();},{once:true});


}
