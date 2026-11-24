import { BUTTON, STEPS_PER_SECOND } from '@kaki/platform';
import type { StepInputs } from '@kaki/platform';
import { accepts, automatic } from './stations';
import { assemblyAction, checkRecipe, containerOf, food, RECIPES, readyForContainer } from './recipes';
import { itemPress, THROW_STEPS } from './items';
import { FACING_X, FACING_Y, facingFor, targetTile } from './target';
import { clearOfWalls } from './level';
import { steerBots, previewBotTraffic } from './bot-steering';
import { COOK_RADIUS, DASH_DISTANCE, SOFT_SEPARATION, WALK_SPEED, items } from './state';
import type { Cook, Facing, Station, TabaoState } from './state';

// TR-052: four versus bots can staff two recipes with two workers each.
const VERSUS_PARALLEL_CREW = 4;
// D-366: allow one three-second chop cycle before shelving secondary food.
const COUNTER_HANDOFF_WAIT = 3 * STEPS_PER_SECOND;

interface BotTransport { readonly item: number; readonly kind: string; readonly station: Station['type']; readonly launch?: number; readonly facing?: Facing; readonly rest?: number }
export interface BotPlan {
  readonly serialWork?: boolean;
  readonly ready?: { readonly item: number; readonly at: number } | undefined;
  readonly approach?: { readonly tile: number; readonly humans: string; readonly points: readonly { readonly x:number; readonly y:number }[] } | undefined;
  readonly transport?: BotTransport | undefined;
  readonly target: number;
  readonly work?: number | undefined;
  readonly blockedFor?: number;
  readonly trolleyAt?: number | undefined;
  readonly centering?: number | undefined;
  readonly waitingFor?: number | undefined;
  readonly delivering?: string | undefined;
  readonly stillAt?: number;
  readonly stillX?: number;
  readonly stillY?: number;
  readonly stillHeld?: number;
  readonly path: readonly number[];
  readonly order?: number;
  readonly recipeOwner?: boolean;
  readonly conflictAt?: number;
  readonly congested?: number;
  readonly yieldUntil?: number;
  readonly yieldGoal?: number;
  readonly pressed?: number;
  readonly carrying?: number;
  readonly x?: number;
  readonly y?: number;
  readonly stalled?: number;
}
function kitchenSide(s: TabaoState, kitchen: string | undefined, tile: number): boolean {
  const x = tile % s.level.width, middle = Math.floor(s.level.width / 2);
  return x !== middle && (x < middle) === (kitchen === s.level.kitchenIds?.[0]);
}
const inKitchen = (s: TabaoState, c: Cook, tile: number) => !s.versus || kitchenSide(s, c.kitchen, tile);
const ownTile = (s: TabaoState, c: Cook) => Math.floor(c.y) * s.level.width + Math.floor(c.x);
function neighbours(s: TabaoState, tile: number, automatedRight: boolean): number[] {
  // TR-052: mirror automated kitchens; mixed crews retain the established human-approach order.
  const horizontal = automatedRight && tile % s.level.width > Math.floor(s.level.width / 2) ? -1 : 1;
  return [-s.level.width, horizontal, s.level.width, -horizontal].map(d => tile + d).filter(t =>
    Math.abs(t % s.level.width - tile % s.level.width) + Math.abs(Math.floor(t / s.level.width) - Math.floor(tile / s.level.width)) === 1 && s.level.tiles[t]?.kind === 'floor');
}
function trolleyPath(s: TabaoState): readonly number[] {
  return s.level.twists?.find(t => t.kind === 'moving-trolley')?.path ?? [];
}
function besideTrack(s: TabaoState, tile: number): boolean {
  return trolleyPath(s).some(t=>Math.abs(t%s.level.width-tile%s.level.width)<=1 && Math.abs(Math.floor(t/s.level.width)-Math.floor(tile/s.level.width))<=1);
}
function touchesTrack(s: TabaoState, c: Cook): boolean {
  return trolleyPath(s).some(t=>c.x+COOK_RADIUS>t%s.level.width && c.x-COOK_RADIUS<t%s.level.width+1 && c.y+COOK_RADIUS>Math.floor(t/s.level.width) && c.y-COOK_RADIUS<Math.floor(t/s.level.width)+1);
}
function trolleyBlocked(s: TabaoState, tile: number): boolean {
  const track = trolleyPath(s), trolley = s.trolley;
  return !!trolley && (tile === trolley.tile || tile === track[(trolley.index + (trolley.direction ?? 1) + track.length) % track.length]);
}
function distance(s: TabaoState, c: Cook, tile: number): number {
  return Math.hypot(tile % s.level.width + 0.5 - c.x, Math.floor(tile / s.level.width) + 0.5 - c.y);
}
function parking(
  s: TabaoState, c: Cook, workingCook: Cook | undefined, tile: number,
  blocked: Set<number>, claimed: Set<number>, plans: Readonly<Record<string, BotPlan>>,
): boolean {
  return inKitchen(s,c,tile) && !!s.botParking?.includes(tile) &&
    !trolleyPath(s).some(t => Math.abs(t % s.level.width - tile % s.level.width) <= 1 && Math.abs(Math.floor(t / s.level.width) - Math.floor(tile / s.level.width)) <= 1) && !blocked.has(tile) && !claimed.has(tile) &&
    (!workingCook || workingCook.id === c.id || distance(s, workingCook, tile) > 1.5) &&
    !Object.entries(plans).some(([id, plan]) => id !== c.id && (plan.path.includes(tile) || plan.waitingFor === tile));
}
/** Bounded BFS for work routes and immediate track evacuation. */
function path(s: TabaoState, c: Cook, goal: number, blocked: Set<number>, automatedRight: boolean, crossing = false, waiting = false): number[] {
  const start = ownTile(s, c), queue = [start], previous = new Map<number, number>([[start, -1]]);
  for (const at of queue) {
    if (at === goal) { const result: number[] = []; let t = at; while (t !== start) { result.unshift(t); t = previous.get(t) ?? start; } return result; }
    for (const next of neighbours(s,at,automatedRight)) if (!previous.has(next) && !blocked.has(next) && (waiting || !trolleyBlocked(s,next)) && (crossing || !trolleyPath(s).includes(next))) { previous.set(next, at); queue.push(next); }
  }
  return !crossing && trolleyPath(s).length ? path(s, c, goal, blocked, automatedRight, true) : crossing && !waiting ? path(s,c,goal,blocked,automatedRight,true,true) : [];
}
/** A person occupies a point, not the whole floor tile. Only blocked station
 * approaches use this bounded tenth-tile search; its route is cached in state. */
function closeApproach(s: TabaoState, c: Cook, tile: number, humans: readonly Cook[]): {x:number;y:number}[] {
  const width=s.level.width*10, height=s.level.height*10;
  const point=(key:number)=>({x:(key%width)/10,y:Math.floor(key/width)/10});
  const clear=(x:number,y:number)=>!trolleyPath(s).includes(Math.floor(y)*s.level.width+Math.floor(x)) && clearOfWalls(s.level,x,y) && humans.every(h=>Math.hypot(h.x-x,h.y-y)>=SOFT_SEPARATION+0.03);
  const segment=(a:{x:number;y:number},b:{x:number;y:number})=>[0.25,0.5,0.75,1].every(t=>clear(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t));
  const previous=new Map<number,number>(), queue:number[]=[];
  for(let y=Math.floor(c.y*10)-1;y<=Math.ceil(c.y*10)+1;y++) for(let x=Math.floor(c.x*10)-1;x<=Math.ceil(c.x*10)+1;x++) {
    const key=y*width+x, p=point(key);
    if(x>=0 && x<width && y>=0 && y<height && Math.hypot(p.x-c.x,p.y-c.y)<=0.5 && segment(c,p)) { previous.set(key,-1); queue.push(key); }
  }
  for(const key of queue) {
    const p=point(key), facing=facingFor(tile%s.level.width+0.5-p.x,Math.floor(tile/s.level.width)+0.5-p.y);
    if(targetTile(s.level,p.x,p.y,facing)===tile) {
      const route:{x:number;y:number}[]=[]; let at=key;
      while(at!==-1) { route.unshift(point(at)); at=previous.get(at) ?? -1; }
      return route;
    }
    for(const delta of [-width,1,width,-1]) {
      const next=key+delta, q=point(next);
      if(next<0 || next>=width*height || Math.abs(q.x-p.x)+Math.abs(q.y-p.y)>0.101 || previous.has(next) || !segment(p,q)) continue;
      previous.set(next,key); queue.push(next);
    }
  }
  return [];
}
/** Predict an ordinary Throw without applying its state; the real step receives only buttons. */
export function previewPass(s: TabaoState, c: Cook, launch: number, facing: Facing) {
  const projected=itemPress({...s,cooks:s.cooks.map(other=>other.id===c.id ? {...c,x:launch%s.level.width+0.5,y:Math.floor(launch/s.level.width)+0.5,facing,...(c.traffic?{traffic:{...c.traffic,aim:facing}}:{})} : other)},c.id,'triangle');
  return projected.inventory.flights.find(i=>i.id===s.inventory.held[c.id]?.id)?.place;
}
function humanCatch(s: TabaoState, inputs: StepInputs, start: {x:number;y:number}, end: {x:number;y:number}): boolean {
  const dx=end.x-start.x, dy=end.y-start.y, length=dx*dx+dy*dy;
  return s.cooks.some(h=>!s.players.find(p=>p.id===h.id)?.bot && (()=>{
    const t=length ? Math.max(0,Math.min(1,((h.x-start.x)*dx+(h.y-start.y)*dy)/length)) : 0;
    const frame=inputs.frames.get(h.id), reach=COOK_RADIUS+0.1+WALK_SPEED*THROW_STEPS/STEPS_PER_SECOND*Math.hypot(frame?.axes[0] ?? 0,frame?.axes[1] ?? 0);
    return Math.hypot(h.x-start.x-dx*t,h.y-start.y-dy*t)<=reach;
  })());
}
function transport(s: TabaoState, c: Cook, station: Station, goal: number, blocked: Set<number>, inputs: StepInputs, automatedRight: boolean): BotTransport | undefined {
  const held=s.inventory.held[c.id];
  if (!held || !(['raw','chopped'].includes(held.kind) || held.kind === 'cooked' && (s.cooks.filter(other => other.kitchen === c.kitchen && s.players.some(p => p.id === other.id && p.bot)).length === 1 || s.botJobs?.[station.tile]?.dish === 'kaya-toast' || s.botJobs?.[station.tile]?.auxiliary)) || ['bin','sink','serving','dish-rack'].includes(station.type)) return undefined;
  const base: BotTransport={item:held.id,kind:held.kind,station:station.type};
  const depths=new Map<number,number>([[goal,0]]), queue=[goal];
  for (const at of queue) for (const next of neighbours(s,at,automatedRight)) if (!depths.has(next) && !blocked.has(next)) { depths.set(next,(depths.get(at) ?? 0)+1); queue.push(next); }
  const own=ownTile(s,c), walking=depths.get(own) ?? Infinity;
  if (walking<6) return base;
  let best=walking-2, result=base;
  for (const launch of [own,...neighbours(s,own,automatedRight)]) {
    if (blocked.has(launch) || trolleyPath(s).includes(launch) || s.cooks.some(other=>other.id!==c.id && distance(s,other,launch)<SOFT_SEPARATION)) continue;
    const x=launch%s.level.width+0.5, y=Math.floor(launch/s.level.width)+0.5;
    const face=facingFor(goal%s.level.width+0.5-x,Math.floor(goal/s.level.width)+0.5-y);
    for (const facing of [face,(face+7)%8,(face+1)%8] as Facing[]) {
      const flight=previewPass(s,c,launch,facing);
      if (flight?.kind!=='flight' || humanCatch(s,inputs,flight.start,flight.end)) continue;
      const remaining=flight.rest.kind==='floor' ? depths.get(flight.rest.tile) : Math.min(...neighbours(s,flight.rest.tile,automatedRight).map(t=>depths.get(t) ?? Infinity))+1;
      const cost=(launch===own ? 0 : 1)+(remaining ?? Infinity)+(flight.duration+(flight.hop?.duration ?? 0))*WALK_SPEED/STEPS_PER_SECOND;
      if (cost<best) { best=cost; result={...base,launch,facing,rest:flight.rest.tile}; }
    }
  }
  return result;
}
function humanAccess(s: TabaoState, kitchen: string | undefined, tile: number, automatedRight: boolean): boolean {
  if (s.versus) {
    if (s.level.twists?.some(t => t.tiles?.includes(tile))) return false;
    if (!kitchenSide(s, kitchen, tile)) return false;
  }
  return neighbours(s,tile,automatedRight).some(at => !s.cooks.some(h => !s.players.find(p => p.id === h.id)?.bot && ownTile(s,h) === at));
}
function recipeAvailable(s: TabaoState, recipe: typeof RECIPES[number]): boolean {
  const containers = recipe.id==='kaya-toast' ? [recipe.container,'cup'] : [recipe.container];
  if (!containers.every(container=>Object.values(s.stations ?? {}).some(t=>t.type==='dish-rack' && t.container===container))) return false;
  return recipe.ingredients.every(p => {
    const crate = (p.ingredient === 'drink' ? s.botCrates?.kopi ?? s.botCrates?.teh : s.botCrates?.[p.ingredient]);
    return (crate !== undefined || !!s.versus && !!s.level.twists?.some(t => t.kind === 'trade-across')) && p.steps.every(step => step === 'mix' || step === 'spread' || Object.values(s.stations ?? {}).some(t => t.type === step && !t.fire));
  });
}
function assignment(s: TabaoState, c: Cook, slot: number, available: ReadonlySet<string>) {
  const counters = Object.values(s.stations ?? {}).filter(t=>t.type==='plating' && (!t.kitchen || t.kitchen===c.kitchen));
  // A lone cook must staff the toast counter as well as its auxiliary cup.
  const crew = s.cooks.filter(other => other.kitchen === c.kitchen && s.players.some(p => p.id === other.id && p.bot));
  const lone = crew.length === 1;
  const toast = lone ? counters.find(t => s.botJobs?.[t.tile]?.dish === 'kaya-toast') : undefined;
  const breadReady = toast?.content?.contents?.some(f => f.ingredient === 'bread' && f.processes?.includes('spread'));
  // TR-005/TR-006: a two-worker toast crew must staff its cup workspace.
  // Both workers choosing slot zero leaves cooked drinks in both hands and
  // nobody free to fetch the cup. The primary worker finishes the bread.
  const duoToast = !s.versus && crew.length === 2 ? counters.find(t => s.botJobs?.[t.tile]?.dish === 'kaya-toast') : undefined;
  const auxiliary = (toast && breadReady && !toast.content?.cup || duoToast && crew[1]?.id === c.id) ? counters.find(t => s.botJobs?.[t.tile]?.auxiliary) : undefined;
  const station = auxiliary ?? toast ?? duoToast ?? counters[slot % Math.max(1,counters.length)];
  const primary = station && s.botJobs?.[station.tile];
  const orders = s.kitchens?.find(k=>k.id===(c.kitchen ?? 'coop'))?.orders ?? [];
  const candidates = counters.length===1 && slot>0 && s.level.allowedDishes?.length!==1
    ? orders.filter(o=>o.id!==primary?.order && o.dish!==primary?.dish && available.has(o.dish) && RECIPES.find(r=>r.id===o.dish)?.ingredients.length===1) : [];
  const secondary = candidates.sort((a,b)=>a.remaining-b.remaining || (RECIPES.find(r=>r.id===b.dish)?.basePoints ?? 0)-(RECIPES.find(r=>r.id===a.dish)?.basePoints ?? 0))[0];
  const batch = counters.length===1 && slot>0 ? orders.find(o=>o.id!==primary?.order && o.dish===primary?.dish) : undefined;
  const order = secondary ?? batch ?? (s.level.allowedDishes?.length===1 ? orders[slot] : orders.find(o=>o.id===primary?.order));
  return { station, preparing:!!secondary, order:order?.id ?? primary?.order, dish:secondary || s.level.allowedDishes?.length===1 ? order?.dish : primary?.dish };
}
/** Compatibility does not confer ownership of a person's container. */
function fits(item: NonNullable<Station['content']>, dish: string): boolean {
  const recipe=RECIPES.find(r=>r.id===dish);
  return !!recipe && containerOf(item)===recipe.container && food(item).every(f=>recipe.ingredients.some(p=>p.ingredient===f.ingredient || p.ingredient==='drink' && (f.ingredient==='kopi' || f.ingredient==='teh')));
}
interface BotTask { throw?: boolean; tile: number; act?: boolean; floor?: boolean; queue?: boolean; order?: number }
function task(s: TabaoState, c: Cook, reserved: Set<number>, orderIndex: number, available: ReadonlySet<string>, automatedRight: boolean): BotTask | undefined {
  const kitchenStations = Object.values(s.stations ?? {}).filter(t => (!t.kitchen || t.kitchen === c.kitchen));
  const stations = kitchenStations.filter(t => !reserved.has(t.tile));
  stations.sort((a,b)=>distance(s,c,a.tile)-distance(s,c,b.tile));
  const find = (type: Station['type'], predicate: (t: Station) => boolean = () => true) => stations.find(t => t.type === type && predicate(t));
  const held = s.inventory.held[c.id];
  const matches = (expected: string, actual: string | undefined) => expected === actual || expected === 'drink' && (actual === 'kopi' || actual === 'teh');
    const pending = s.kitchens?.find(k => k.id === (c.kitchen ?? 'coop'))?.orders ?? [];
  if (s.versus && s.level.twists?.some(t => t.kind === 'trade-across')) {
    const supply = s.botTrade?.[c.kitchen ?? ''];
    const surplus = supply?.ingredient;
    const opposite = (tile: number) => !kitchenSide(s,c.kitchen,tile) && tile % s.level.width !== Math.floor(s.level.width / 2);
    const delivered = items(s).flatMap(i => {
      const there = i.place.kind === 'floor' || i.place.kind === 'counter' ? opposite(i.place.tile)
        : i.place.kind === 'held' ? s.cooks.some(other => other.id === (i.place.kind === 'held' ? i.place.cook : '') && other.kitchen !== c.kitchen)
        : opposite(i.place.rest.tile);
      return there ? food(i) : [];
    }).filter(i => i.ingredient === surplus).length;
    const sending = s.cooks.some(other => other.id !== c.id && other.kitchen === c.kitchen && s.inventory.held[other.id]?.ingredient === surplus && s.inventory.held[other.id]?.kind === 'raw');
    if (surplus && held?.kind === 'raw' && held.ingredient === surplus && delivered < 2) return { tile: supply.tile, throw: true };
    if (!held && surplus && delivered < 2 && !sending) {
      const tile = s.botCrates?.[surplus];
      if (tile !== undefined && !reserved.has(tile)) return { tile };
    }
  }
  const job = assignment(s,c,orderIndex,available);
  const assigned = job.station;
  const recipe = RECIPES.find(r=>r.id===job.dish);
  const plate = assigned && !reserved.has(assigned.tile) ? assigned : undefined;
  const result = (station: Station | undefined, act = false) => station ? { tile: station.tile, act, ...(job.order === undefined ? {} : { order: job.order }), queue: !!held && (station.type==='plating' || station.type==='serving') } : undefined;
  if (held) {
    if (held.kind === 'extinguisher') return result(stations.find(t => t.fire), true) ?? (s.level.extinguisherTile === undefined ? undefined : { tile: s.level.extinguisherTile });
    const bots = s.cooks.filter(other => other.kitchen === c.kitchen && s.players.find(p => p.id === other.id)?.bot);
    if (!containerOf(held) && stations.some(t => t.fire) && s.level.extinguisherTile !== undefined && s.inventory.counters[s.level.extinguisherTile] && bots.every(other => !!s.inventory.held[other.id]) && bots.findLast(other=>{ const item=s.inventory.held[other.id]; return item && !containerOf(item) && item.kind!=='extinguisher'; })?.id === c.id) return result(find('bin'));
    if (held.kind === 'burnt') return result(find('bin'));
    if (held.kind === 'dirty-plate') return result(find('sink', t => !t.content));
    const toast = kitchenStations.find(t => t.type === 'plating' && s.botJobs?.[t.tile]?.dish === 'kaya-toast' && t.content && containerOf(t.content) === 'plate' && !t.content.cup);
    if (containerOf(held) === 'cup' && held.contents?.length && Object.values(s.botJobs ?? {}).some(j => j.dish === 'kaya-toast')) return result(toast);
    const completed=checkRecipe(held);
    if ('dish' in completed) {
      if(s.versus && s.gold?.dish === completed.dish) return { tile: s.level.twists?.find(t => t.kind === 'gold-order')?.tiles?.[0] ?? -1 };
      if(pending.some(o=>o.dish===completed.dish)) return result(kitchenStations.find(t=>t.type==='serving'));
      const shelf=s.level.tiles.flatMap((tile,at)=>tile.kind==='counter' && !s.inventory.counters[at] && !s.inventory.reserved[at] && !reserved.has(at) && humanAccess(s,c.kitchen,at,automatedRight) ? [at] : []).sort((a,b)=>distance(s,c,a)-distance(s,c,b))[0];
      return shelf===undefined ? undefined : {tile:shelf};
    }
    if (containerOf(held)) {
      const destination = toast;
      if (destination && held.contents?.length) return result(destination);
      if (held.contents?.length) {
        const compatible=pending.some(o=>fits(held,o.dish));
        const counter=compatible ? find('plating',t=>!t.content) : undefined;
        if(counter) return result(counter);
        if(s.botBuilt?.includes(held.id) && !compatible) return result(find('bin'));
        const shelf=s.level.tiles.findIndex((tile,at)=>tile.kind==='counter' && !s.inventory.counters[at] && !s.inventory.reserved[at] && humanAccess(s,c.kitchen,at,automatedRight));
        return shelf<0 ? undefined : {tile:shelf};
      }
      const empty = stations.find(t=>t.type==='plating' && !t.content && (s.level.allowedDishes?.length===1 ? recipe?.container : RECIPES.find(r=>r.id===s.botJobs?.[t.tile]?.dish)?.container)===containerOf(held));
      if (empty) return result(empty);
      return result(find('dish-rack', t => t.container === containerOf(held)));
    }
    if (held.ingredient === 'noodles') { const bowl = find('plating', t => !!t.content?.contents?.some(f => f.ingredient === 'laksa-broth') && !t.content.contents.some(f=>f.ingredient==='noodles')); if (bowl) return result(bowl); }
    if (readyForContainer(held) && pending.length && !RECIPES.some(r => pending.some(o => o.dish === r.id) && r.ingredients.some(p => matches(p.ingredient, held.ingredient)))) return result(find('bin'));
    if (readyForContainer(held)) {
      const destination=kitchenStations.find(t => {
      if(t.type!=='plating') return false;
      const r = s.level.allowedDishes?.length === 1 ? recipe : RECIPES.find(r => r.id === s.botJobs?.[t.tile]?.dish);
      return !!t.content && !!r && !(r.id === 'kaya-toast' && (held.ingredient === 'kopi' || held.ingredient === 'teh')) && containerOf(t.content) === r.container && !food(t.content).some(f => food(held).some(h => h.ingredient === f.ingredient)) && food(held).every(f => r.ingredients.some(p => matches(p.ingredient,f.ingredient))) && food(t.content).every(f => r.ingredients.some(p => matches(p.ingredient,f.ingredient)));
      });
      if(destination) return result(destination);
      const needed=!!recipe?.ingredients.some(p=>matches(p.ingredient,held.ingredient)) || Object.values(s.botJobs ?? {}).some(j=>RECIPES.find(r=>r.id===j.dish)?.ingredients.some(p=>matches(p.ingredient,held.ingredient)));
      // TR-053 / D-366: a prepared secondary dish must not occupy a worker
      // while the single counter finishes committed food for another recipe.
      // Unattended rice can continue while the freed carrier helps with chopping;
      // attended wok/grill recipes retain their workers and existing staging.
      const primary = RECIPES.find(r => r.id === s.botJobs?.[assigned?.tile ?? -1]?.dish);
      const waitingForCounter = !s.versus && job.preparing && primary?.ingredients.some(p => p.steps.includes('rice')) && s.tick - (s.botPlans?.[c.id]?.ready?.at ?? s.tick) >= COUNTER_HANDOFF_WAIT && kitchenStations.every(t => t.type !== 'plating' || !!t.content?.contents?.length);
      if(!needed || waitingForCounter) {
        const shelf=s.level.tiles.findIndex((tile,at)=>tile.kind==='counter' && !s.inventory.counters[at] && !s.inventory.reserved[at] && !reserved.has(at) && humanAccess(s,c.kitchen,at,automatedRight));
        if(shelf>=0) return {tile:shelf};
      }
      return undefined;
    }
    if (held.ingredient === 'noodles') { const pot = stations.find(t => t.type === 'pot' && t.content?.ingredient === 'laksa-broth' && t.progress === t.total); if (pot) return result(pot); }
    const processor = stations.find(t => !t.fire && !t.content && accepts(t.type, held) && !['bin', 'serving', 'plating'].includes(t.type));
    if (!processor && s.botPlans?.[c.id]?.serialWork) {
      const shelf = s.level.tiles.findIndex((tile,at) => tile.kind === 'counter' && !s.inventory.counters[at] && !s.inventory.reserved[at] && !reserved.has(at) && humanAccess(s,c.kitchen,at,automatedRight));
      if (shelf >= 0) return { tile: shelf };
    }
    return result(processor);
  }
  if (stations.some(t => t.fire) && s.level.extinguisherTile !== undefined && s.inventory.counters[s.level.extinguisherTile]?.kind === 'extinguisher' && !reserved.has(s.level.extinguisherTile)) return { tile: s.level.extinguisherTile };
  const cupNeeded=kitchenStations.some(t=>t.type==='plating' && s.botJobs?.[t.tile]?.dish==='kaya-toast' && t.content && !t.content.cup);
  const stored=items(s).find(i=>!reserved.has(i.place.kind==='counter' || i.place.kind==='floor' ? i.place.tile : -1) &&
    (i.place.kind==='floor' || i.place.kind==='counter' && s.level.tiles[i.place.tile]?.kind==='counter') && inKitchen(s,c,i.place.tile) &&
    ('dish' in checkRecipe(i,pending.map(o=>o.dish)) || !plate?.content && !!recipe && !!s.botBuilt?.includes(i.id) && !!containerOf(i) && fits(i,recipe.id) || cupNeeded && containerOf(i)==='cup' && !!i.contents?.length && 'dish' in checkRecipe(i)));
  if(stored && (stored.place.kind==='floor' || stored.place.kind==='counter')) return {tile:stored.place.tile,floor:stored.place.kind==='floor'};
  const obsolete = !job.preparing && plate?.content && s.botBuilt?.includes(plate.content.id) && (!recipe || containerOf(plate.content) !== recipe.container || !food(plate.content).every(f => recipe.ingredients.some(p => matches(p.ingredient,f.ingredient)))) ? plate : undefined;
  if (obsolete) return result(obsolete);
  const finished = stations.find(t => {
    if (t.type !== 'plating' || !t.content) return false;
    const completed = checkRecipe(t.content);
    return 'dish' in completed && (!!s.botBuilt?.includes(t.content.id) || pending.some(o => o.id === job.order && o.dish === completed.dish));
  });
  if (finished) return result(finished);
  const cleaning = support(s,c,reserved);
  const cleanStock = kitchenStations.filter(t=>t.type==='dish-rack' && t.container===recipe?.container).reduce((sum,t)=>sum+(t.supply?.length ?? 0),0);
  // One available cook can replenish stock while the others finish the
  // clean container already on their counter instead of joining a wash queue.
  const cleaner = s.cooks.findLast(other => other.kitchen === c.kitchen && s.players.some(p => p.id === other.id && p.bot) && !s.inventory.held[other.id])?.id === c.id;
  const parallelCrew=s.cooks.some(other => other.id !== c.id && other.kitchen === c.kitchen && s.players.some(p => p.id === other.id && p.bot));
  // A sole worker uses existing stock and finishes its plate before washing.
  const sharedWorkspaces=kitchenStations.filter(t => t.type === 'plating').length > 1;
  const replenish=parallelCrew || sharedWorkspaces ? cleanStock <= 1 && (!plate?.content || cleaner) : cleanStock === 0 && !plate?.content;
  if ((s.versus || s.level.allowedDishes?.length !== 1) && cleaning && (replenish || stations.some(t=>t.type==='sink' && t.content))) return cleaning;
  if (!job.preparing && recipe && plate) {
    if (plate.content) {
      if ('dish' in checkRecipe(plate.content)) return result(plate);
      if (assemblyAction(plate.content)) return result(plate, true);
    } else {
      const need=kitchenStations.filter(t=>t.type==='plating' && !t.content && (s.level.allowedDishes?.length===1 ? recipe.container : RECIPES.find(r=>r.id===s.botJobs?.[t.tile]?.dish)?.container)===recipe.container).length;
      const heldCount=items(s).filter(i=>containerOf(i)===recipe.container && i.place.kind==='held' && s.players.some(p=>p.bot && p.id===(i.place.kind==='held' ? i.place.cook : '')) && i.kind!=='dirty-plate' && food(i).length===0).length;
      const incoming=new Set(Object.entries(s.botPlans ?? {}).flatMap(([id,p])=>id!==c.id && !s.inventory.held[id] && p.work!==undefined && s.stations?.[p.work]?.type==='dish-rack' && s.stations[p.work]?.container===recipe.container ? [p.work] : []));
      for(const tile of reserved) if(s.stations?.[tile]?.type==='dish-rack' && s.stations[tile].container===recipe.container) incoming.add(tile);
      const rack=heldCount+incoming.size<need ? find('dish-rack',t=>t.container===recipe.container && !!t.supply?.length) : undefined;
      if(rack) return result(rack);
    }
  }
  const burnt = stations.find(t => t.content?.kind === 'burnt');
  if (burnt) return result(burnt);
  const working = stations.find(t => !t.fire && t.content && !['plating', 'dish-rack', 'return-counter', 'sink'].includes(t.type) &&
    !(automatic(t.type) && t.type !== 'wok' && (t.type !== 'grill' || t.turned || t.progress < t.total / 2) && t.progress < t.total));
  if (working) return result(working, working.progress < working.total);
  if (!recipe || !plate && !job.preparing) return undefined;
  // Only bot-held food and usable stations are committed supply. Loose food is
  // recovered below; a human can hold a portion indefinitely without blocking work.
  const all = items(s).filter(i => !(s.botPlans?.[c.id]?.serialWork && i.place.kind === 'counter' && s.stations?.[i.place.tile]?.type === 'plating' && !s.botJobs?.[i.place.tile]) && (i.place.kind === 'held'
    ? s.cooks.some(other => other.id === (i.place.kind === 'held' ? i.place.cook : '') && other.kitchen === c.kitchen && s.players.some(p => p.id === other.id && p.bot))
    : i.place.kind === 'flight' ? s.players.some(p=>p.bot && p.id===(i.place.kind==='flight' ? i.place.thrower : '')) : i.place.kind === 'counter' && kitchenStations.some(t => t.tile === (i.place.kind === 'counter' ? i.place.tile : -1))));
  const bots=s.cooks.filter(other=>other.kitchen===c.kitchen && s.players.some(p=>p.id===other.id && p.bot)).length;
  const demand=available.size===1 ? Math.max(1,Math.min(pending.filter(o=>o.dish===recipe.id).length,Math.max(1,Math.min(2,s.versus && bots >= VERSUS_PARALLEL_CREW ? 2 : Math.floor(bots/3))))) : 1;
  const loose = items(s).find(i => !containerOf(i) && i.kind !== 'burnt' && recipe.ingredients.some(p => matches(p.ingredient,i.ingredient) && all.flatMap(food).filter(f=>f.kind!=='burnt' && matches(p.ingredient,f.ingredient)).length<demand) &&
    (i.place.kind === 'floor' || (i.place.kind === 'counter' && s.level.tiles[i.place.tile]?.kind === 'counter')) &&
    inKitchen(s,c,i.place.tile) && !reserved.has(i.place.tile) && (i.place.kind === 'floor' ? [i.place.tile] : neighbours(s,i.place.tile,automatedRight)).some(tile => tile === ownTile(s,c) || path(s,c,tile,new Set(),automatedRight).length > 0));
  if (loose && (loose.place.kind === 'floor' || loose.place.kind === 'counter')) return { tile: loose.place.tile, floor: loose.place.kind === 'floor' };
  const toast=Object.values(s.botJobs ?? {}).some(j=>j.dish==='kaya-toast');
  const supplied=all.flatMap(i=>i.place.kind==='held' && 'dish' in checkRecipe(i) && !(toast && containerOf(i)==='cup') ? [] : food(i));
  const count=(p: typeof recipe.ingredients[number])=>supplied.filter(f=>f.kind!=='burnt' && matches(p.ingredient,f.ingredient)).length;
  const ingredient = [...recipe.ingredients].sort((a,b) => count(a)-count(b)).find(p => {
    // The primary toast worker finishes the bread. A lone worker switches
    // to its cup job afterwards; a two-worker crew staffs that job separately.
    if (recipe.id === 'kaya-toast' && p.ingredient === 'drink' && (!s.versus && bots === 2 || !s.cooks.some(other => other.id !== c.id && other.kitchen === c.kitchen && s.players.some(player => player.id === other.id && player.bot)))) return false;
    const tile = (p.ingredient === 'drink' ? s.botCrates?.kopi ?? s.botCrates?.teh : s.botCrates?.[p.ingredient]);
    const ingredientJobs = Object.values(s.botJobs ?? {}).filter(j => RECIPES.find(r=>r.id===j.dish)?.ingredients.some(part=>part.ingredient===p.ingredient));
    let distinctOrders = 0;
    if (!s.versus && bots === 2) for (let i = 0; i < ingredientJobs.length; i++) {
      let seen = false;
      for (let j = 0; j < i; j++) if (ingredientJobs[j]?.order === ingredientJobs[i]?.order) { seen = true; break; }
      if (!seen) distinctOrders++;
    }
    const needed = Math.max(demand, !s.versus && bots === 2 ? distinctOrders : ingredientJobs.length);
    // Broth in flight or still cooking is supply, but cannot accept noodles.
    // It may already have been moved into the bowl by another cook.
    const potReady = p.ingredient !== 'noodles' || kitchenStations.some(t =>
      t.type === 'pot' && t.content?.ingredient === 'laksa-broth' && t.progress === t.total && !t.content.contents?.length ||
      t.type === 'plating' && !!t.content?.contents?.some(f => f.ingredient === 'laksa-broth') && !t.content.contents.some(f => f.ingredient === 'noodles'));
    return potReady && count(p) < needed && tile !== undefined && (s.level.allowedDishes?.length === 1 || !reserved.has(tile));
  });
  if (!ingredient) return job.preparing ? task(s,c,reserved,0,available,automatedRight) : undefined;
  const tile = (ingredient.ingredient === 'drink' ? s.botCrates?.kopi ?? s.botCrates?.teh : s.botCrates?.[ingredient.ingredient]) ?? -1;
  return tile < 0 || reserved.has(tile) ? undefined : { tile };
}
function support(s: TabaoState, c: Cook, reserved: Set<number>): BotTask | undefined {
  const stations = Object.values(s.stations ?? {}).filter(t => !t.fire && !reserved.has(t.tile) && (!t.kitchen || t.kitchen === c.kitchen));
  const held = s.inventory.held[c.id];
  const target = held?.kind === 'dirty-plate' ? stations.find(t => t.type === 'sink' && !t.content)
    : held?.kind === 'burnt' ? stations.find(t => t.type === 'bin')
    : held?.contents?.length ? undefined : held ? stations.find(t => t.type === 'dish-rack' && t.container === containerOf(held))
    : stations.find(t => t.type === 'sink' && t.content) ?? stations.find(t => t.content?.kind === 'burnt') ?? stations.find(t => t.type === 'return-counter' && t.supply?.length);
  return target ? { tile: target.tile, act: target.type === 'sink' && Boolean(target.content) && target.progress < target.total } : undefined;
}
/** TR-006/TR-053: observable supply deadlock, rather than ordinary order waiting. */
export function serialWorkStall(s: TabaoState, c: Cook): boolean {
  const plan = s.botPlans?.[c.id];
  if (!plan || !plan.serialWork && (plan.work !== undefined || plan.path.length || s.tick - (plan.stillAt ?? s.tick) < COUNTER_HANDOFF_WAIT)) return false;
  if (s.versus || !s.players.some(p => p.id === c.id && p.bot) ||
    s.cooks.filter(other => other.kitchen === c.kitchen && s.players.some(p => p.id === other.id && p.bot)).length !== 1 ||
    !s.cooks.some(other => other.kitchen === c.kitchen && s.players.some(p => p.id === other.id && !p.bot))) return false;
  const stations = Object.values(s.stations ?? {}).filter(t => !t.kitchen || t.kitchen === c.kitchen);
  const plates = stations.filter(t => t.type === 'plating');
  const primary = plates.filter(t => s.botJobs?.[t.tile] && !s.botJobs[t.tile]?.auxiliary);
  // Entry needs two open primary jobs and a bot that cannot find work or a
  // route for three seconds. During recovery the removed job stays removed
  // while its conflicting supply remains; movement is expected at that point.
  if (!plan.serialWork && primary.length < 2) return false;
  const held = s.inventory.held[c.id];
  const blocked = (item: NonNullable<typeof held>) => !containerOf(item) &&
    !stations.some(t => !t.fire && !t.content && accepts(t.type, item) && !['bin', 'serving', 'plating'].includes(t.type)) &&
    stations.some(t => t.content && !['plating', 'dish-rack', 'return-counter', 'sink'].includes(t.type) && accepts(t.type, item));
  if (held && blocked(held)) return true;
  if (plan.serialWork && items(s).some(i => i.place.kind === 'counter' && s.level.tiles[i.place.tile]?.kind === 'counter' && inKitchen(s, c, i.place.tile) && blocked(i))) return true;
  if (held && !plan.serialWork) return false;
  // Food committed to one plate counts as supply for another job, but cannot
  // be extracted from that plate by ordinary controls.
  return plates.some(source => source.content && food(source.content).some(portion =>
    primary.some(target => target !== source && RECIPES.find(r => r.id === s.botJobs?.[target.tile]?.dish)?.ingredients.some(part =>
      part.ingredient === portion.ingredient || part.ingredient === 'drink' && (portion.ingredient === 'kopi' || portion.ingredient === 'teh')))));

}
/** Bots issue ordinary sampled controls; all food and scoring transitions remain shared. */
function kitchenBotInputs(state: TabaoState, inputs: StepInputs): { state: TabaoState; inputs: StepInputs } {
  const automatedRight = !!state.versus && !state.players.some(p => p.team === 1 && !p.bot && !p.spectating);
  if (!state.players.some(p => p.bot)) return { state, inputs };
  const built = new Set(state.botBuilt ?? []);
  for (const c of state.cooks) if (state.players.some(p=>p.id===c.id && p.bot)) {
    const held=state.inventory.held[c.id];
    if (held && containerOf(held) && !food(held).length) built.add(held.id);
  }
  const present = new Set(items(state).map(i=>i.id));
  state={...state,botBuilt:[...built].filter(id=>present.has(id))};
  // Record when prepared food becomes available, rather than using its creation
  // ID as a proxy: a later-started drink can be ready before chopped food.
  let readyPlans: Record<string, BotPlan> | undefined;
  for(const c of state.cooks.filter(c => state.players.some(p => p.id === c.id && p.bot))) {
    const held=state.inventory.held[c.id], plan=state.botPlans?.[c.id];
    if (!plan) continue;
    const ready=held && !containerOf(held) && readyForContainer(held)
      ? plan.ready?.item === held.id ? plan.ready : {item:held.id,at:state.tick} : undefined;
    if (ready !== plan.ready) {
      readyPlans ??= {...state.botPlans};
      readyPlans[c.id]={...plan,ready};
    }
  }
  if (readyPlans) state={...state,botPlans:readyPlans};
  const served = { ...state.botServed };
  for (const [id,plan] of Object.entries(state.botPlans ?? {})) if (plan.delivering && !state.inventory.held[id]) served[plan.delivering] = (served[plan.delivering] ?? 0)+1;
  state = { ...state,botServed: served };
  if (!state.botCrates) state = { ...state, botCrates: Object.fromEntries(state.level.tiles.flatMap((tile,index) => tile.kind === 'station' && tile.ingredient ? [[tile.ingredient,index] as const] : [])) };
  const availableRecipes = new Set(RECIPES.filter(r=>recipeAvailable(state,r)).map(r=>r.id));
  if (state.level.allowedDishes?.length !== 1) {
    const jobs: Record<number, { order: number; dish: string; portion?: number; auxiliary?: boolean }> = {};
    const assignedOrders = new Set<number>();
    const owners=new Map(Object.entries(state.botJobs ?? {}).filter(([tile,j])=>!j.auxiliary && (!!state.stations?.[Number(tile)]?.content || j.portion===undefined)).map(([tile,j])=>[j.order,Number(tile)]));
    const toastOwner=Object.entries(state.botJobs ?? {}).find(([tile,j])=>!j.auxiliary && j.dish==='kaya-toast' && (!!state.stations?.[Number(tile)]?.content || j.portion===undefined))?.[0];
    const readyHeld = state.cooks.filter(c => state.players.find(p=>p.id===c.id)?.bot).flatMap(c => { const held = state.inventory.held[c.id]; const checked = held && checkRecipe(held); return checked && 'dish' in checked ? [checked.dish] : []; });
    const workers = new Map<string, number>();
    const assignedKitchens = new Set<string | undefined>();
    const serialHelpers = new Set<string | undefined>();
    if (!state.versus) for (const c of state.cooks) {
      if (state.players.some(p => p.id === c.id && p.bot)) workers.set(c.kitchen ?? '', (workers.get(c.kitchen ?? '') ?? 0) + 1);
    }
    for (const c of state.cooks) {
      const plan = state.botPlans?.[c.id];
      const stalled = !state.versus && workers.get(c.kitchen ?? '') === 1 && serialWorkStall(state, c);
      if (stalled) serialHelpers.add(c.kitchen);
      if (plan && !!plan.serialWork !== stalled) {
        const updated = { ...plan };
        if (stalled) updated.serialWork = true;
        else delete updated.serialWork;
        state = { ...state, botPlans: { ...state.botPlans, [c.id]: updated } };
      }
    }
    for (const station of Object.values(state.stations ?? {}).filter(t => t.type === 'plating')) {
      // TR-005/TR-006: two workers staff one primary recipe. Unstaffed
      // counter jobs inflate ingredient demand and can fill both hands while
      // an attended station waits. Toast's auxiliary cup is assigned below.
      if (!state.versus && (workers.get(station.kitchen ?? 'coop') === 2 || serialHelpers.has(station.kitchen)) && assignedKitchens.has(station.kitchen)) continue;
      const pending = state.kitchens?.find(k => k.id === (station.kitchen ?? 'coop'))?.orders ?? [];
      const available = pending.filter((o,index) => {
        const r = RECIPES.find(r => r.id === o.dish);
        return r && (o.dish!=='kaya-toast' || (!toastOwner || Number(toastOwner)===station.tile) && !Object.values(jobs).some(j=>j.dish==='kaya-toast')) && !assignedOrders.has(o.id) && (!owners.has(o.id) || owners.get(o.id)===station.tile) && pending.slice(0,index).filter(before=>before.dish===o.dish).length >= readyHeld.filter(dish=>dish===o.dish).length && availableRecipes.has(r.id);
      });
      // Serial crews retain the round-one selection: they cannot prepare a
      // replacement recipe while their only worker carries the previous one.
      // Larger crews take urgent new work, with value then coverage breaking ties.
      const serial = state.cooks.filter(c => c.kitchen === (station.kitchen ?? 'coop')).length <= 2;
      if (!serial) available.sort((a,b)=>a.remaining-b.remaining || (RECIPES.find(r=>r.id===b.dish)?.basePoints ?? 0)-(RECIPES.find(r=>r.id===a.dish)?.basePoints ?? 0) || Number(!!served[a.dish])-Number(!!served[b.dish]));
      const content=station.content;
      const matching = content && food(content).length ? available.find(o=>fits(content,o.dish)) : undefined;
      // Finish committed preparation before selecting another urgent order. Switching
      // while ingredients are held strands supply for the previous recipe.
      const recorded = state.botJobs?.[station.tile];
      const previous = recorded?.auxiliary || !station.content && recorded?.portion !== undefined ? undefined : recorded;
      const fresh = available.filter(o => o.remaining >= STEPS_PER_SECOND * (RECIPES.find(r => r.id === o.dish)?.patienceSeconds ?? 60) / 2);
      const menu = state.level.allowedDishes ?? [];
      const preferred = menu.find(dish => !served[dish] && !readyHeld.includes(dish) && !Object.values(jobs).some(j => j.dish === dish) && available.some(o => o.dish === dish)) ?? (menu.includes('kopi-teh') ? 'kopi-teh' : menu[0]);
      if (serial && menu.every(dish => !availableRecipes.has(dish) || !!served[dish] || readyHeld.includes(dish))) fresh.sort((a,b) => {
        const cost = (dish: string) => RECIPES.find(r => r.id === dish)?.ingredients.reduce((sum,p) => sum+p.steps.length+1,0) ?? 100;
        return cost(a.dish)-cost(b.dish);
      });
      const unseen = serial && (!content || !food(content).length) && previous && served[previous.dish] && preferred !== undefined && !served[preferred]
        ? fresh.find(o => o.dish === preferred && (!content || containerOf(content) === RECIPES.find(r => r.id === o.dish)?.container)) : undefined;
      const humanPlate = content && !state.botBuilt?.includes(content.id);
      // An empty bot container is workspace, not committed food. Give prepared
      // recipes the counter before urgent recipes that still need cooking.
      const readyAt=(i: ReturnType<typeof items>[number]) => i.place.kind === 'held' ? state.botPlans?.[i.place.cook]?.ready?.at ?? state.tick : state.tick;
      const ready = items(state).filter(i => !containerOf(i) && readyForContainer(i) && (i.place.kind !== 'held' || state.players.some(p => p.bot && p.id === (i.place.kind === 'held' ? i.place.cook : '')))).sort((a,b) => readyAt(a)-readyAt(b) || a.id-b.id);
      const prepared = !serial && (!content || !!state.botBuilt?.includes(content.id) && !food(content).length) && Object.values(state.stations ?? {}).filter(t => t.type === 'plating' && t.kitchen === station.kitchen).length === 1
        ? ready.flatMap(i => available.filter(o => {
          const r = RECIPES.find(r => r.id === o.dish);
          return r && r.ingredients.some(p => i.ingredient === p.ingredient || p.ingredient === 'drink' && (i.ingredient === 'kopi' || i.ingredient === 'teh')) && r.ingredients.every(p => ready.some(f => f.ingredient === p.ingredient || p.ingredient === 'drink' && (f.ingredient === 'kopi' || f.ingredient === 'teh')));
        }))[0] : undefined;
      const next = (humanPlate ? matching : undefined) ?? prepared ?? unseen ?? available.find(o => o.id === previous?.order) ??
        (previous && !readyHeld.includes(previous.dish) ? available.find(o => o.dish === previous.dish) : undefined) ??
        matching ?? (serial ? fresh.find(o => o.dish === preferred) : undefined) ?? fresh[0] ?? available[0];
      if (next) { jobs[station.tile] = { order: next.id,dish:next.dish,...(station.content ? {portion:station.content.id} : {}) }; assignedOrders.add(next.id); assignedKitchens.add(station.kitchen); }
    }
    const toast = Object.entries(jobs).find(([,j])=>j.dish==='kaya-toast');
    const hasCup = items(state).some(i => containerOf(i) === 'cup' && !!i.contents?.length) || Object.values(state.stations ?? {}).some(t => !!t.content?.cup);
    const toastPlate=toast && state.stations?.[Number(toast[0])]?.content;
    const breadReady=toastPlate?.contents?.some(f => f.ingredient === 'bread' && f.processes?.includes('spread'));
    // Keep the second workspace productive until the toast can accept its cup.
    const toastKitchen=toast ? state.stations?.[Number(toast[0])]?.kitchen : undefined;
    if (toast && !hasCup && (breadReady || state.cooks.filter(c => c.kitchen === toastKitchen && state.players.some(p => p.id === c.id && p.bot)).length > 1)) {
      const other = Object.values(state.stations ?? {}).find(t => t.type==='plating' && t.kitchen === toastKitchen && t.tile !== Number(toast[0]) && (!t.content || !food(t.content).length || containerOf(t.content)==='cup'));
      if (other) jobs[other.tile] = { order:toast[1].order,dish:'kopi-teh',auxiliary:true };
    }
    state = { ...state,botJobs: jobs };
  }
  const parkingTiles = state.botParking ?? state.level.tiles.flatMap((tile, at) => {
    if (tile.kind !== 'floor' || trolleyPath(state).some(t => Math.abs(t % state.level.width - at % state.level.width) <= 1 && Math.abs(Math.floor(t / state.level.width) - Math.floor(at / state.level.width)) <= 1)) return [];
    const near = neighbours(state,at,automatedRight);
    if (near.length < 2) return [];
    const queue = near.slice(0,1), seen = new Set(queue);
    for (const t of queue) for (const next of neighbours(state,t,automatedRight)) if (next !== at && !seen.has(next)) { seen.add(next); queue.push(next); }
    return near.every(t => seen.has(t)) && (state.level.allowedDishes?.length !== 1 || near.length === 4 && near.every(t => neighbours(state,t,automatedRight).length !== 2)) ? [at] : [];
  });
  state = { ...state,botParking: parkingTiles };
  let bridge=state.botBridge;
  const bridgeCook=state.cooks.find(c=>c.id===bridge?.cook);
  if(bridge && (!bridgeCook || !touchesTrack(state,bridgeCook) && (bridge.entered || state.tick>=bridge.until))) bridge=undefined;
  if(bridgeCook && bridge && touchesTrack(state,bridgeCook)) bridge={...bridge,entered:true,until:state.tick+STEPS_PER_SECOND*3};
  if(!bridge) { const crossing=state.cooks.find(c=>touchesTrack(state,c)); if(crossing) bridge={cook:crossing.id,until:state.tick+STEPS_PER_SECOND*3,entered:true}; }
  const frames = new Map(inputs.frames), reserved = new Set<number>();
  let plans: Record<string, BotPlan> = { ...state.botPlans };
  const humans = state.cooks.filter(c => !state.players.find(p => p.id === c.id)?.bot);
  const claimed = new Set<number>();
  const initialTasks = new Map(state.cooks.filter(c=>state.players.find(p=>p.id===c.id)?.bot).map(c => {
    const crew = state.cooks.filter(other => other.kitchen === c.kitchen && state.players.find(p => p.id === other.id)?.bot);
    const count = state.kitchens?.find(k => k.id === (c.kitchen ?? 'coop'))?.orders.length ?? 0;
    // Three bots can staff both recipes; leaving the second slot unstaffed
    // strands urgent orders on multi-dish levels.
    const active = Math.min(count,Math.max(1,Math.min(2,(state.level.allowedDishes?.length !== 1 && crew.length >= 3 || state.versus && crew.length >= VERSUS_PARALLEL_CREW ? 2 : Math.floor(crew.length/3)))));
    const slot = crew.findIndex(other => other.id === c.id) % Math.max(1,active);
    return [c.id,task(state,c,new Set(),slot,availableRecipes,automatedRight)] as const;
  }));
  const workSpaces = new Set([...initialTasks.values()].flatMap(choice => choice ? neighbours(state,choice.tile,automatedRight) : []));
  const cooks = [...state.cooks].sort((a,b) => {
    const rank = (c: Cook) => { const choice = initialTasks.get(c.id); return choice ? distance(state,c,choice.tile) - (state.botPlans?.[c.id]?.work === choice.tile ? 2 : 0) : 1000; };
    return rank(a)-rank(b);
  });
  for (const cook of cooks) {
    if (!state.players.find(p => p.id === cook.id)?.bot) continue;
    // Two dishes can be in preparation together; each order has its own recipe owner.
    const crew = state.cooks.filter(c => c.kitchen === cook.kitchen && state.players.find(p => p.id === c.id)?.bot);
    const orders = state.kitchens?.find(k => k.id === (cook.kitchen ?? 'coop'))?.orders ?? [];
    const active = Math.min(orders.length, Math.max(1, Math.min(2, (state.level.allowedDishes?.length !== 1 && crew.length >= 3 || state.versus && crew.length >= VERSUS_PARALLEL_CREW ? 2 : Math.floor(crew.length / 3)))));
    const index = crew.findIndex(c => c.id === cook.id);
    const orderIndex = index % Math.max(1, active);
    const workingCook = crew[0];
    let choice = task(state, cook, reserved, orderIndex,availableRecipes,automatedRight) ?? support(state, cook, reserved);
    // TR-053: occupied processors and missing containers must not park a
    // carrier indefinitely. Stage food on a counter for the loose-supply
    // recovery path, freeing this worker to finish the blocking work.
    const waitingItem = state.inventory.held[cook.id];
    if (!choice && Object.values(state.stations ?? {}).filter(t => t.type === 'plating' && (!t.kitchen || t.kitchen === cook.kitchen)).length > 1 && waitingItem && waitingItem.kind !== 'dirty-plate' && waitingItem.kind !== 'extinguisher' &&
      state.botPlans?.[cook.id]?.stillHeld === waitingItem.id && state.tick - (state.botPlans[cook.id]?.stillAt ?? state.tick) >= COUNTER_HANDOFF_WAIT) {
      const shelf = state.level.tiles.flatMap((tile, at) => tile.kind === 'counter' && inKitchen(state,cook,at) &&
        !state.inventory.counters[at] && !state.inventory.reserved[at] && !reserved.has(at) && humanAccess(state,cook.kitchen,at,automatedRight) ? [at] : [])
        .sort((a,b) => distance(state,cook,a)-distance(state,cook,b))[0];
      if (shelf !== undefined) choice = { tile: shelf };
    }
    let target = choice?.tile ?? -1;
    const previous = plans[cook.id];
    const heldId = state.inventory.held[cook.id]?.id ?? -1;
    const worked = Object.values(state.stations ?? {}).some(t=>t.workedAt===state.tick-1 && t.worker===state.players.find(p=>p.id===cook.id)?.seat);
    const progress = previous?.stillX === undefined || previous.stillY === undefined || Math.hypot(cook.x-previous.stillX,cook.y-previous.stillY)>0.3 || previous.stillHeld!==heldId || worked;
    const stillAt = progress ? state.tick : previous.stillAt ?? state.tick;
    // A stranded worker can route through parking spaces briefly; their idle
    // occupants then see the route and choose another safe parking tile.
    const blocked = new Set<number>();
    for (const human of humans) {
      blocked.add(ownTile(state, human));
      const frame = inputs.frames.get(human.id);
      if (frame) for (const ahead of [0.6, 1.2, 1.8]) blocked.add(Math.floor(human.y + (frame.axes[1] ?? 0) * ahead) * state.level.width + Math.floor(human.x + (frame.axes[0] ?? 0) * ahead));
    }
    const humanBlocked = new Set(blocked);
    if(bridge && bridge.cook!==cook.id) for(const tile of trolleyPath(state)) blocked.add(tile);
    for (const other of state.cooks) if (other.id !== cook.id && state.players.find(p=>p.id===other.id)?.bot && !plans[other.id]?.path.length && plans[other.id]?.work !== undefined) blocked.add(ownTile(state,other));
    // Reserve work positions, and park idle cooks in open floor rather than passages.
    if (blocked.has(ownTile(state, cook))) target = -1;
    const approaches = target < 0 ? [] : (choice?.floor ? [target] : neighbours(state,target,automatedRight)).filter(t => inKitchen(state,cook,t) && !trolleyPath(state).includes(t) && !humanBlocked.has(t) && (!!choice?.queue || !claimed.has(t)));
    // Walk to a normal neighbouring tile before the fine station approach.
    // This keeps its cached search local instead of searching from across the map.
    if(!approaches.length && choice && !choice.floor && neighbours(state,choice.tile,automatedRight).every(t=>humanBlocked.has(t))) {
      approaches.push(...neighbours(state,choice.tile,automatedRight).flatMap(t=>neighbours(state,t,automatedRight)).filter(t=>!humanBlocked.has(t) && !trolleyPath(state).includes(t) && !claimed.has(t)));
    }
    let goal = approaches.sort((a, b) => distance(state, cook, a) - distance(state, cook, b))[0];
    if (goal === undefined) {
      target = -1;
      const parked = plans[cook.id]?.target;
      if (parked !== undefined && !workSpaces.has(parked) && parking(state, cook, workingCook, parked, blocked, claimed, plans)) goal = parked;
      else goal = parkingTiles
        .filter(tile => !workSpaces.has(tile) && parking(state, cook, workingCook, tile, blocked, claimed, plans))
        .sort((a, b) => distance(state, cook, a) - distance(state, cook, b))[0];
    }
    if(bridge && bridge.cook!==cook.id && besideTrack(state,ownTile(state,cook))) {
      const queue=[ownTile(state,cook)], seen=new Set(queue);
      for(const at of queue) {
        if(parkingTiles.includes(at) && !claimed.has(at) && !workSpaces.has(at)) { goal=at; target=-1; break; }
        for(const next of neighbours(state,at,automatedRight)) if(!seen.has(next) && !blocked.has(next)) { seen.add(next); queue.push(next); }
      }
    }
    const cargo=state.inventory.held[cook.id], work=state.stations?.[choice?.tile ?? -1];
    let pass=previous?.transport;
    if (!cargo || cargo.id!==pass?.item || cargo.kind!==pass.kind || work && work.type!==pass.station) pass=undefined;
    if (!pass && cargo && work && goal!==undefined && target>=0) pass=transport(state,cook,work,goal,humanBlocked,inputs,automatedRight);
    if (pass?.launch!==undefined && pass.facing!==undefined) { goal=pass.launch; target=-1; }
    let yieldUntil = previous?.yieldUntil ?? 0, yieldGoal = previous?.yieldGoal;
    let yieldRoute: number[] | undefined;
    const conflict = state.tick-stillAt>=30 ? state.cooks.find(other => other.id !== cook.id && state.players.find(p => p.id === other.id)?.bot &&
      (state.players.find(p => p.id === other.id)?.seat ?? 9) < (state.players.find(p => p.id === cook.id)?.seat ?? 0) &&
      Math.hypot(other.x-cook.x,other.y-cook.y) < 0.8 && Math.hypot(other.vx,other.vy) > 0.5 && Math.hypot(cook.vx,cook.vy) > 0.5) : undefined;
    const blockedFor = Object.entries(plans).some(([id,p])=>id!==cook.id && p.waitingFor===ownTile(state,cook)) ? (previous?.blockedFor ?? 0)+1 : 0;
    const conflictAt = conflict ? state.tick : previous?.conflictAt ?? 0;
    let congested = conflict ? (previous?.congested ?? 0)+1 : state.tick-conflictAt > 60 ? 0 : previous?.congested ?? 0;
    if ((blockedFor >= 240 || conflict && congested >= 120 || state.tick-stillAt >= 240 && (choice || ownTile(state,cook) !== previous?.target || !parkingTiles.includes(ownTile(state,cook)) || Object.values(plans).some(p=>p.waitingFor===ownTile(state,cook)))) && yieldUntil <= state.tick) {
      congested = 0;
      const obstruction = conflict ?? state.cooks.find(other => other.id !== cook.id && Math.hypot(other.x-cook.x,other.y-cook.y)<0.9);
      const start = ownTile(state,cook);
      const reachable = new Set([start]), queue = [...reachable], parents = new Map<number,number>([[start,-1]]), depths = new Map<number,number>([[start,0]]);
      for (const at of queue) for (const next of neighbours(state,at,automatedRight)) if (!reachable.has(next) && !blocked.has(next) && (at !== start || !obstruction || (next % state.level.width+0.5-cook.x)*(cook.x-obstruction.x)+(Math.floor(next/state.level.width)+0.5-cook.y)*(cook.y-obstruction.y)>0)) { reachable.add(next); parents.set(next,at); depths.set(next,(depths.get(at) ?? 0)+1); queue.push(next); }
      yieldGoal = parkingTiles.filter(t => reachable.has(t) && !workSpaces.has(t)).filter(t => !blocked.has(t) && !claimed.has(t) && (!conflict || distance(state,conflict,t)>1.5) && distance(state,cook,t)>1)
        .sort((a,b) => (depths.get(a) ?? 0)-(depths.get(b) ?? 0) || distance(state,cook,a)-distance(state,cook,b))[0];
      if (yieldGoal !== undefined) {
        yieldRoute = []; let at = yieldGoal;
        while (at !== start) { yieldRoute.unshift(at); at = parents.get(at) ?? start; }
      }
      yieldUntil = state.tick+(yieldGoal === undefined ? 60 : 120);
    }
    if (yieldUntil > state.tick && yieldGoal !== undefined && !trolleyPath(state).includes(yieldGoal) && !humanBlocked.has(yieldGoal)) { goal = yieldGoal; target = -1; }
    const occupied=new Set(state.cooks.filter(other=>other.id!==cook.id).map(other=>ownTile(state,other)));
    const exitIndex=previous?.path.findIndex(tile=>!trolleyPath(state).includes(tile)) ?? -1;
    const crossing=!!previous && exitIndex>=0 && (trolleyPath(state).includes(ownTile(state,cook)) || previous.path.slice(0,exitIndex+1).some(t=>trolleyPath(state).includes(t))) &&
      !previous.path.slice(0,exitIndex+1).some(tile=>tile!==ownTile(state,cook) && (humanBlocked.has(tile) || occupied.has(tile) || trolleyBlocked(state,tile)));
    let exitRoute: number[] | undefined;
    // Clear the track before reconsidering work or yielding.
    if (trolleyPath(state).includes(ownTile(state, cook)) && crossing) {
      const exit = previous.path.findIndex(tile => !trolleyPath(state).includes(tile));
      if (exit >= 0) { exitRoute = previous.path.slice(0,exit+1); goal = exitRoute.at(-1); target = -1; }
    }
    if (trolleyPath(state).includes(ownTile(state, cook)) && !exitRoute) {
      // Work reservations must not strand a cook on the track. Cook collision
      // still applies; choose the shortest exit instead of completing a long crossing.
      const exitBlocked = new Set([...humanBlocked,...occupied,...trolleyPath(state).filter(tile => trolleyBlocked(state,tile))]);
      const queue = [ownTile(state, cook)], previous = new Map<number, number>([[queue[0] ?? -1, -1]]);
      for (const at of queue) {
        if (!trolleyPath(state).includes(at)) {
          const route: number[] = []; let tile = at;
          while (previous.get(tile) !== -1) { route.unshift(tile); tile = previous.get(tile) ?? -1; }
          goal = at; target = -1; exitRoute = route; break;
        }
        for (const next of neighbours(state,at,automatedRight)) if (!previous.has(next) && !exitBlocked.has(next)) { previous.set(next, at); queue.push(next); }
      }
    }
    if (!trolleyPath(state).includes(ownTile(state, cook)) && trolleyPath(state).some(tile =>
      cook.x + COOK_RADIUS > tile % state.level.width && cook.x - COOK_RADIUS < tile % state.level.width + 1 &&
      cook.y + COOK_RADIUS > Math.floor(tile / state.level.width) && cook.y - COOK_RADIUS < Math.floor(tile / state.level.width) + 1)) {
      goal = crossing ? previous.target : ownTile(state, cook); target = -1;
    }
    let x = 0, y = 0, mask = 0;
    if (goal !== undefined) {
      claimed.add(goal); if (target >= 0) reserved.add(target);
      let plan = plans[cook.id];
      const stagnant = plan?.x !== undefined && plan.y !== undefined && (state.level.allowedDishes?.length === 1 ? plan.x === cook.x && plan.y === cook.y : Math.hypot(plan.x-cook.x,plan.y-cook.y) < 0.3) && ownTile(state,cook) !== goal;
      const stalled = stagnant ? (plan?.stalled ?? 0) + 1 : 0;
      if (plan?.target !== goal || stalled > 0 && stalled % 60 === 0 || plan.path.some(t => blocked.has(t)) || plan.waitingFor !== undefined && !blocked.has(plan.waitingFor) && !trolleyBlocked(state,plan.waitingFor) || state.trolley && previous?.trolleyAt!==state.trolley.tile && (plan.waitingFor!==undefined || !plan.path.length && ownTile(state,cook)!==goal)) {
        const route = path(state,cook,goal,blocked,automatedRight);
        plan = { target:goal,path:route.length || ownTile(state,cook)===goal ? route : path(state,cook,goal,humanBlocked,automatedRight) };
      }
      if (yieldRoute && yieldUntil > state.tick) plan = { target: goal,path: yieldRoute };
      if (exitRoute) plan = { target: goal, path: exitRoute };
      let route = plan.path;
      const entrance=route.findIndex(t=>trolleyPath(state).includes(t));
      const leave=entrance<0 ? -1 : route.findIndex((t,i)=>i>entrance && !trolleyPath(state).includes(t));
      if(!bridge && entrance>=0 && leave>=0 && distance(state,cook,route[entrance] ?? ownTile(state,cook))<1.6 && !route.slice(entrance,leave+1).some(t=>humanBlocked.has(t) || trolleyBlocked(state,t))) bridge={cook:cook.id,until:state.tick+STEPS_PER_SECOND*3};
      const danger = route.findIndex(tile => blocked.has(tile) || tile !== ownTile(state,cook) && trolleyBlocked(state,tile));
      const waitingFor = danger >= 0 ? route[danger] : ownTile(state,cook)===goal ? undefined : plan.waitingFor;
      if (danger >= 0) {
        let entry = danger;
        while (entry > 0 && (trolleyPath(state).includes(route[entry-1] ?? -1) || bridge && bridge.cook!==cook.id && besideTrack(state,route[entry-1] ?? -1))) entry--;
        route = route.slice(0,entry);
      }
      const own=ownTile(state,cook), entered=route.indexOf(own);
      if (entered>0) route=route.slice(entered);
      let centering=plan.centering;
      if (centering!==own || distance(state,cook,own)<0.06 || exitRoute) centering=undefined;
      if (route[0]===own) {
        if (distance(state,cook,own)>=0.06 && !exitRoute) centering=own;
        route=route.slice(1);
      }
      plans[cook.id] = { ...plan, waitingFor, centering, work: target >= 0 ? target : undefined, stillAt, stillX: progress ? cook.x : previous.stillX, stillY: progress ? cook.y : previous.stillY, stillHeld: heldId, path: route, x: stagnant && state.level.allowedDishes?.length !== 1 ? previous?.x ?? cook.x : cook.x, y: stagnant && state.level.allowedDishes?.length !== 1 ? previous?.y ?? cook.y : cook.y, stalled: state.level.allowedDishes?.length === 1 && stalled >= 60 ? 0 : stalled };
      const next = centering ?? route[0] ?? own;
      const dx = next % state.level.width + 0.5 - cook.x, dy = Math.floor(next / state.level.width) + 0.5 - cook.y;
      if (Math.hypot(dx, dy) > 0.04) {
        const scale = Math.min(20,1/Math.hypot(dx,dy)); x=dx*scale; y=dy*scale;
        // Short crews can use a one-tile dash on the final straight section.
        // Crowded crews retain the longer approach and wider human buffer.
        const shortCrew = state.level.allowedDishes?.length !== 1 && crew.length <= 3;
        const a=route[0], b=route[1], end=route[2];
        const straight=a!==undefined && b!==undefined && (shortCrew || end!==undefined && b-a===end-b) &&
          (Math.abs(b-a)===1 ? Math.abs(dy)<0.03 && Math.sign(dx)===Math.sign(b-a) : Math.abs(dx)<0.03 && Math.sign(dy)===Math.sign(b-a));
        if (straight && state.tick >= (cook.dashReadyAt ?? 0) && ![ownTile(state,cook),...route.slice(0,3)].some(t=>trolleyPath(state).includes(t)) &&
          state.cooks.every(other=>{
            if(other.id===cook.id) return true;
            const ox=other.x-cook.x, oy=other.y-cook.y;
            if(humans.some(h=>h.id===other.id)) {
              if(!shortCrew) return Math.hypot(ox,oy)>DASH_DISTANCE+SOFT_SEPARATION+1.8;
              // Check the whole dash segment, including a moving person's reach.
              const length=Math.hypot(dx,dy), along=Math.max(0,Math.min(DASH_DISTANCE,(ox*dx+oy*dy)/length));
              const frame=inputs.frames.get(other.id), reach=1.8*Math.hypot(frame?.axes[0] ?? 0,frame?.axes[1] ?? 0);
              return Math.hypot(ox-dx/length*along,oy-dy/length*along)>SOFT_SEPARATION+reach;
            }
            const length=Math.hypot(dx,dy), along=(ox*dx+oy*dy)/length;
            return along<=0 || along>DASH_DISTANCE+SOFT_SEPARATION || Math.abs(ox*dy-oy*dx)/length>SOFT_SEPARATION;
          })) {
          mask=1<<BUTTON.FACE_LEFT;
        }
      }
      else if (target >= 0 && ownTile(state, cook) === goal) {
        if (choice?.floor && cook.targetTile === null) mask = 1 << BUTTON.FACE_BOTTOM;
        else if (choice?.floor) {
          const face = neighbours(state,target,automatedRight)[0];
          if (face !== undefined) { x = (face % state.level.width + 0.5 - cook.x)*0.2; y = (Math.floor(face/state.level.width)+0.5-cook.y)*0.2; }
        }
        else if (cook.targetTile === target) mask = 1 << (choice?.throw ? BUTTON.FACE_TOP : choice?.act ? BUTTON.FACE_RIGHT : BUTTON.FACE_BOTTOM);
        else { x = (target % state.level.width + 0.5 - cook.x) * 0.2; y = (Math.floor(target / state.level.width) + 0.5 - cook.y) * 0.2; }
      }
    } else if (state.trolley) {
      // A worker with no available goal must not retain an obsolete crossing.
      plans = Object.fromEntries(Object.entries(plans).filter(([id]) => id !== cook.id));
    }
    if (pass?.launch!==undefined && pass.facing!==undefined && goal===pass.launch && yieldUntil<=state.tick && distance(state,cook,pass.launch)<0.06) {
      x=0; y=0; mask=0;
      if (cook.facing!==pass.facing) { x=FACING_X[pass.facing]*0.2; y=FACING_Y[pass.facing]*0.2; }
      else {
        const projected=itemPress(state,cook.id,'triangle'), flight=projected.inventory.flights.find(i=>i.id===cargo?.id)?.place;
        if (flight?.kind==='flight' && flight.rest.tile===pass.rest && !humanCatch(state,inputs,flight.start,flight.end)) mask=1<<BUTTON.FACE_TOP;
        else if (cargo && work) pass={item:cargo.id,kind:cargo.kind,station:work.type};
      }
    }
    if(choice && !choice.floor && yieldUntil<=state.tick && pass?.launch===undefined && (distance(state,cook,choice.tile)<2.5 || previous?.approach?.tile === choice.tile && previous.approach.points[0] && Math.hypot(previous.approach.points[0].x-cook.x,previous.approach.points[0].y-cook.y)<0.3) && !touchesTrack(state,cook) && neighbours(state,choice.tile,automatedRight).every(t=>humanBlocked.has(t))) {
      const key=humans.map(h=>`${h.id}:${String(h.x)}:${String(h.y)}`).join('|');
      const old=previous?.approach;
      let points=old?.tile!==choice.tile || old.humans!==key || old.points[0] && Math.hypot(old.points[0].x-cook.x,old.points[0].y-cook.y)>0.3 || !old.points.length && cook.targetTile!==choice.tile && state.tick%60===0
        ? closeApproach(state,cook,choice.tile,humans) : [...old.points];
      while(points[0] && Math.hypot(points[0].x-cook.x,points[0].y-cook.y)<0.006) points=points.slice(1);
      const next=points[0]; x=0; y=0; mask=0;
      if(next) { const dx=next.x-cook.x,dy=next.y-cook.y,scale=Math.min(20,1/Math.hypot(dx,dy)); x=dx*scale; y=dy*scale; }
      else if(cook.targetTile===choice.tile) mask=1<<(choice.act ? BUTTON.FACE_RIGHT : BUTTON.FACE_BOTTOM);
      else { x=(choice.tile%state.level.width+0.5-cook.x)*0.2; y=(Math.floor(choice.tile/state.level.width)+0.5-cook.y)*0.2; }
      target=choice.tile; reserved.add(target);
      const route=[...new Set(points.map(p=>Math.floor(p.y)*state.level.width+Math.floor(p.x)))];
      plans[cook.id]={...plans[cook.id],target:route.at(-1) ?? ownTile(state,cook),path:route,work:target,approach:{tile:choice.tile,humans:key,points}};
    } else if(plans[cook.id] && previous?.approach) plans[cook.id]={...plans[cook.id],approach:previous.approach} as BotPlan;
    const carrying = state.inventory.held[cook.id]?.id ?? -1;
    // Release after a successful transfer before issuing the next Pick-up edge
    // (adding the last ingredient and lifting its dish share a station).
    if (mask === 1 << BUTTON.FACE_BOTTOM && previous?.pressed === mask && previous.carrying !== carrying) mask = 0;
    const delivery = state.inventory.held[cook.id];
    const delivered = delivery && checkRecipe(delivery);
    const delivering = mask === 1 << BUTTON.FACE_BOTTOM && state.stations?.[target]?.type === 'serving' && delivered && 'dish' in delivered ? delivered.dish : undefined;
    if (plans[cook.id]) plans[cook.id] = { ...plans[cook.id], ready:state.botPlans?.[cook.id]?.ready, trolleyAt:state.trolley?.tile, transport:pass, blockedFor, delivering, carrying, pressed: mask, recipeOwner: index < active, conflictAt, congested, yieldUntil, ...(yieldGoal === undefined ? {} : { yieldGoal }), order: choice?.order ?? assignment(state,cook,orderIndex,availableRecipes).order } as BotPlan;
    if (plans[cook.id] && previous?.serialWork) (plans[cook.id] as { serialWork?: boolean }).serialWork = true;
    // Yield before soft contact; the fine approach supplies the clear side.
    const safe=(axisX:number,axisY:number)=>{
      const dx=axisX*WALK_SPEED/STEPS_PER_SECOND,dy=axisY*WALK_SPEED/STEPS_PER_SECOND,length=dx*dx+dy*dy;
      return humans.every(h=>{
        const t=length ? Math.max(0,Math.min(1,((h.x-cook.x)*dx+(h.y-cook.y)*dy)/length)) : 0;
        return Math.hypot(h.x-cook.x-dx*t,h.y-cook.y-dy*t)>=Math.min(SOFT_SEPARATION,Math.hypot(h.x-cook.x,h.y-cook.y))-1e-12;
      });
    };
    if((x || y) && !safe(x,y)) { x=0; y=0; mask &= ~(1<<BUTTON.FACE_LEFT); }
    // Human approaches and trolley queues may need a clear tangent. Elsewhere
    // it fights route centring; ordinary path recovery must retain control.
    if(state.tick-stillAt>120 && Math.hypot(x,y)>0.5 && (trolleyPath(state).length > 0 || humans.some(h=>Math.hypot(h.x-cook.x,h.y-cook.y)<1.5))) {
      const clear=(axisX:number,axisY:number)=>safe(axisX,axisY) && clearOfWalls(state.level,cook.x+axisX*WALK_SPEED/STEPS_PER_SECOND,cook.y+axisY*WALK_SPEED/STEPS_PER_SECOND) && state.cooks.every(other=>{
        if(other.id===cook.id) return true;
        const dx=axisX*WALK_SPEED/STEPS_PER_SECOND,dy=axisY*WALK_SPEED/STEPS_PER_SECOND,length=dx*dx+dy*dy;
        const t=length ? Math.max(0,Math.min(1,((other.x-cook.x)*dx+(other.y-cook.y)*dy)/length)) : 0;
        return Math.hypot(other.x-cook.x-dx*t,other.y-cook.y-dy*t)>=Math.min(COOK_RADIUS*2,Math.hypot(other.x-cook.x,other.y-cook.y))-1e-12;
      });
      if(!clear(x,y)) {
        const tangent=FACING_X.map((axisX,i)=>({x:axisX,y:FACING_Y[i] ?? 0})).filter(d=>clear(d.x,d.y))
          .sort((a,b)=>(b.x*x+b.y*y)-(a.x*x+a.y*y))[0];
        if(tangent) { x=tangent.x; y=tangent.y; mask &= ~(1<<BUTTON.FACE_LEFT); }
      }
    }
    const nearbyIdle=humans.filter(h=>{
      const frame=inputs.frames.get(h.id);
      return Math.hypot(frame?.axes[0] ?? 0,frame?.axes[1] ?? 0)===0 && Math.hypot(h.x-cook.x,h.y-cook.y)<1 && Math.hypot(h.x-cook.x,h.y-cook.y)>=SOFT_SEPARATION-1e-9;
    });
    if((x || y) && nearbyIdle.length) {
      const previewFrames=new Map(frames);
      previewFrames.set(cook.id,{axes:[x,y,0,0],held:mask,pressed:mask & ~(previous?.pressed ?? 0),released:0,age:0,seq:state.tick});
      const moved=previewBotTraffic(state.level,state.cooks,{...inputs,frames:previewFrames},state.tick);
      if(nearbyIdle.some(h=>{const next=moved.find(c=>c.id===h.id);return next && Math.hypot(next.x-h.x,next.y-h.y)>1e-9;})) {x=0;y=0;mask &= ~(1<<BUTTON.FACE_LEFT);}
    }
    frames.set(cook.id, { axes: [x,y,0,0], held: mask, pressed: mask & ~(state.botPlans?.[cook.id]?.pressed ?? 0), released: 0, age: 0, seq: state.tick });
  }
  // Reuse unchanged plans, including paths and transport previews rebuilt above.
  for (const [id, plan] of Object.entries(plans)) {
    const previous=state.botPlans?.[id];
    if (previous && Object.keys(plan).every(key => {
      const field=key as keyof BotPlan, value=plan[field], before=previous[field];
      if (value === before) return true;
      if (field === 'path') return plan.path.length === previous.path.length && plan.path.every((tile,i)=>tile===previous.path[i]);
      if (field === 'transport') return !!plan.transport && !!previous.transport && Object.keys(plan.transport).length === Object.keys(previous.transport).length && Object.keys(plan.transport).every(k=>plan.transport?.[k as keyof BotTransport]===previous.transport?.[k as keyof BotTransport]);
      return false;
    }) && Object.keys(previous).every(key => key in plan)) plans[id]=previous;
  }
  const sharedPlans=state.botPlans && Object.keys(plans).length === Object.keys(state.botPlans).length && Object.entries(plans).every(([id,plan])=>plan===state.botPlans?.[id]) ? state.botPlans : plans;
  return { state: { ...state, botPlans: sharedPlans, botBridge:bridge, botParking: parkingTiles }, inputs: { ...inputs, frames } };
}

/** Keep crate lookup, committed supply and recipe ownership inside each kitchen. */
function chooseBotInputs(state: TabaoState, inputs: StepInputs): { state: TabaoState; inputs: StepInputs } {
  if (!state.players.some(p => p.bot)) return { state, inputs };
  if (!state.versus) return kitchenBotInputs(state, inputs);
  const automatedRight = !state.players.some(p => p.team === 1 && !p.bot && !p.spectating);
  let next = state, driven = inputs;
  for (const kitchen of state.level.kitchenIds ?? []) {
    if (!state.cooks.some(c => c.kitchen === kitchen && state.players.some(p => p.id === c.id && p.bot))) continue;
    const local = (tile: number) => kitchenSide(state,kitchen,tile);
    let crates = next.botKitchenCrates?.[kitchen];
    if (!crates) {
      const pantry = state.level.twists?.find(t => t.kind === 'shared-pantry');
      const lookup: Record<string,number> = Object.fromEntries(state.level.tiles.flatMap((tile, index) => local(index) && tile.kind === 'station' && tile.ingredient ? [[tile.ingredient, index]] : []));
      if (pantry?.ingredient && pantry.tiles?.[0] !== undefined) lookup[pantry.ingredient] = pantry.tiles[0];
      crates = lookup;
      const trade = state.level.twists?.find(t => t.kind === 'trade-across');
      const ingredient = trade && Object.keys(lookup).find(ingredient =>
        state.level.tiles.some((tile, at) => tile.kind === 'station' && tile.ingredient === ingredient && local(at)) &&
        !state.level.tiles.some((tile, at) => tile.kind === 'station' && tile.ingredient === ingredient && !local(at)));
      const tile = trade?.tiles?.filter(tile => neighbours(state,tile,automatedRight).some(local)).sort((a,b) =>
        Math.abs(Math.floor(a/state.level.width)+0.5-state.level.height/2)-Math.abs(Math.floor(b/state.level.width)+0.5-state.level.height/2))[0];
      next = { ...next, botKitchenCrates: { ...next.botKitchenCrates, [kitchen]: crates },
        ...(ingredient && tile !== undefined ? { botTrade: { ...next.botTrade, [kitchen]: { ingredient, tile } } } : {}) };
    }
    const otherBots = next.cooks.some(c => c.kitchen !== kitchen && next.players.some(p => p.id === c.id && p.bot));
    const scoped = { ...next, players: otherBots ? next.players.map(p => ({ ...p, bot: !!p.bot && next.cooks.some(c => c.id === p.id && c.kitchen === kitchen) })) : next.players,
      stations: Object.fromEntries(Object.entries(next.stations ?? {}).filter(([,t]) => t.kitchen === kitchen)), botCrates: crates,
      botJobs: Object.fromEntries(Object.entries(next.botJobs ?? {}).filter(([tile]) => local(Number(tile)))) };
    const result = kitchenBotInputs(scoped, driven);
    next = { ...next, botPlans: result.state.botPlans ?? {}, botParking: result.state.botParking ?? [], botBuilt: result.state.botBuilt ?? [], botServed: result.state.botServed ?? {}, botBridge: result.state.botBridge,
      botJobs: { ...Object.fromEntries(Object.entries(next.botJobs ?? {}).filter(([tile]) => !local(Number(tile)))), ...result.state.botJobs } };
    driven = result.inputs;
  }
  return { state: next, inputs: driven };
}

/** TR-053 / D-498: route planning reads stick intent, while the published cook
 * velocity and facing describe real movement. The planner chooses bot sticks;
 * authoritative movement applies them without moving against those sticks. */
export function botInputs(state: TabaoState, inputs: StepInputs): { state: TabaoState; inputs: StepInputs } {
  if (!state.players.some(p => p.bot)) return chooseBotInputs(state, inputs);
  const intent = { ...state, cooks: state.cooks.map(cook => ({ ...cook,
    vx: (cook.traffic?.intentX ?? cook.traffic?.x ?? 0) * WALK_SPEED,
    vy: (cook.traffic?.intentY ?? cook.traffic?.y ?? 0) * WALK_SPEED,
    facing: cook.traffic?.aim ?? cook.facing,
  })) };
  const driven = chooseBotInputs(intent, inputs);
  const steered = steerBots(driven.state, driven.inputs);
  return { state: { ...steered.state, cooks: steered.state.cooks.map((cook, i) => {
    const physical = state.cooks[i]; if (!physical) throw Error('Missing physical cook');
    return state.players.find(p => p.id === cook.id)?.bot && cook.traffic ? { ...physical, traffic: cook.traffic } : physical;
  }) }, inputs: steered.inputs };
}
