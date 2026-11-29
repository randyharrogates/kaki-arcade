import { advanceDistrict, districtHint, districtRunning, matDropHint, useDistrict, type DistrictMachine } from './district-machines';
import {advanceStock,startStock,stockHint,type StockHoist} from './stock-hoist';
import { atBalconyMouth, balconyHandoff, onReceivingMat } from './balcony';
import { fallHazard, stepFalls, type Fall } from './falls';
import { skillDelivery, skillHint } from './skill-deliveries';
import { secretAction, secretDoor } from './secret-rooms';
import { venueForce, venueForceMuted, exposedToForce, forcePhase, forceSpeed } from './venue-forces';
import { moverHazardMessage } from './hazard-feedback';
import { nextTraffic, trafficSolids, type TrafficTiming } from './traffic';
import { openWing, tablesCleared, wingHint, wingLatch } from './wedding-wing';
import { dispatching, equipmentActive, equipmentHint, runEquipment } from './service-equipment';
import { onGallery, upperStorey } from './upper-storey';
import { crossesStairEdge, stairHeight } from './stairs';
import { advanceTutorial, resolveTutorial, tutorialSeat, type TutorialSeat } from './tutorial';
import { CREW, makePick, selectCrew } from './crew';
import type { CrewPick } from './crew';
import { carryMode, eventsOf, gripPoint, gripPoint3D, impactPoint, signal } from './feedback';
import type { GripEnd, LiftEvent } from './feedback';
import { BUTTON } from '@kaki/platform';
import type { PlayerInfo, StepInputs, TeamId } from '@kaki/platform';
import { bodyOf, distanceToBody, inside, overlaps, pointInside } from './geometry';
import type { Body } from './geometry';
import { collisionParts, descentContact, floorHeight, galleryCeiling, gallerySlab, insideField, insideStage, intersects, nearestSurface, obstacles, offPlanContact, verticalSpan } from './volume';
import type { Solid } from './volume';
import { cargoName } from './venue-cargo';
import { FURNITURE, getStage } from './stages';
import type { Kind, Point, Stage } from './stages';
export type Medal = 'gold' | 'silver' | 'bronze';
export interface LiftSettings {
  stage: number;
}
export interface Mover extends PlayerInfo, Point {
  z?: number;
  fall?: Fall;
  characterIndex?: number;
  controlRevision?: number;
  vault?: { from: number; to: number; start: number };
  angle: number;
  holding: number | null;
  connected: boolean;
  rejoinedAt?: number;
  joinedMidGame: boolean;
  hint: string;
  hintRevision: number;
}
export interface Load extends Body {
  fall?: Fall;
  signature?:boolean;
  usedLift?:boolean;
  thrown?:boolean;
  balconySender?:string;
  pass?:{from:string; tick:number};
  relayCaught?:boolean;
  clearedStall?:boolean;
  id: number;
  snag?: {x:number; y:number; z:number; end:GripEnd; tick:number; dx:number; dy:number; spin:number; retreat?:'left'|'right'|'up'|'down'|'drop'};
  lowering?: {remaining:number; releasing:string[]};
  pitch?: number;
  roll?: number;
  kind: Kind;
  z: number;
  delivered: boolean;
  holders: string[];
  vx: number;
  vy: number;
  vz: number;
}
export interface Arena {
  districtMachine?:DistrictMachine;
  stockHoist?:StockHoist;
  glassBrokenAt?:number;
  secretOpenedAt?:number;
  secretFound?:boolean;
  skillStamp?:string;
  forceReliefUntil?:number;
  relayStampTick?:number;
  traffic?: (TrafficTiming | null)[];
  trafficTick?: number;
  equipmentUntil?: number;
  events: LiftEvent[];
  team: TeamId;
  movers: Mover[];
  items: Load[];
  delivered: number;
  total: number;
  score: number;
  folded: boolean;
  wingOpenedAt?: number;
  medal: Medal | null;
  challengeMet: boolean;
  finishTick: number | null;
  startingCrew: number;
  bestTicks: number | null;
  impacts: number;
  lastImpactTick: number;
}
export interface LiftView {
  crew?: CrewPick[];
  tutorial?: TutorialSeat[];
  stage: number;
  mode: 'coop' | 'versus';
  remaining: number;
  tick: number;
  arenas: Arena[];
  over: boolean;
}
export interface Best extends Record<string, string | number | boolean> {
  ticks: number;
  medal: Medal;
  challenge: boolean;
}
export type LiftRecord = Record<string, Best>;
export interface LiftState extends LiftView {
  courseVersion?:2|3|4|5|6|7|8|9;
  previous: LiftRecord;
}
export interface CrewSave { records: LiftRecord; characters: number[] }
export function validCrewSave(value: unknown): value is CrewSave {
  return !!value && typeof value === 'object' && 'records' in value && validLiftRecord(value.records)
    && 'characters' in value && Array.isArray(value.characters) && value.characters.length === CREW.length
    && value.characters.every((i: unknown) => typeof i === 'number' && Number.isInteger(i) && i >= -1 && i < CREW.length);
}
export const emptyLiftRecord = (): LiftRecord => ({});
export function validLiftRecord(value: unknown): value is LiftRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value) && Object.entries(value as Record<string, unknown>).every(([key, best]) => /^(?:v[23456789]:)?(?:[1-9]|10):(?:(?:coop|versus):[1-8]|versus[34]:[1-8](?::[1-8])?)$/.test(key) && best !== null && typeof best === 'object'
    && 'ticks' in best && typeof best.ticks === 'number' && Number.isInteger(best.ticks) && best.ticks > 0
    && 'medal' in best && ['gold', 'silver', 'bronze'].includes(String(best.medal))
    && 'challenge' in best && typeof best.challenge === 'boolean');
}
function courseKey(stage:number,mode:LiftView['mode'],crew:number,version:1|2|3|4|5|6|7|8|9,arenas:readonly Arena[]) {
  const prefix=version===1?'':'v'+String(version)+':';
  if (mode==='versus' && arenas.length>2) {
    const manifestCrew=Math.max(...arenas.map(a=>a.startingCrew));
    return prefix+[stage,mode+String(arenas.length),crew,manifestCrew].join(':');
  }
  return prefix+[stage,mode,crew].join(':');
}
const RADIUS = .27;
const WALK = 4.5 / 60;
const still: Point = { x: 0, y: 0 };
function blocker(body: Solid, stage: Stage, arena: Arena, except: number) {
  return offPlanContact(body,stage) ?? galleryCeiling(body,stage) ?? obstacles(stage).find(w=>intersects(body,w))
    ?? (stage.breakawayPane && arena.glassBrokenAt===undefined && intersects(body,stage.breakawayPane) ? stage.breakawayPane : undefined)
    ?? trafficSolids(stage,arena).find(w=>intersects(body,w))
    ?? (stage.fold && !arena.folded && intersects(body,{...bodyOf(stage.fold),height:.96}) ? bodyOf(stage.fold) : undefined)
    ?? arena.items.find(i=>i.id!==except && !i.delivered && !i.fall && intersects(body,i));
}
function clear(body: Solid, stage: Stage, arena: Arena, except = -1) {
  return insideField(body,stage.field) && !blocker(body,stage,arena,except);
}
function person(p: Point & {z?:number}): Solid { return { ...p, w: RADIUS * 2, h: RADIUS * 2, angle: 0 }; }
// Find the highest surface below a footprint. A downward sweep cannot skip a shelf or another load.
function support(item:Load,stage:Stage,arena:Arena) {
  const bottom=verticalSpan(item).lo;
  const hole=fallHazard(stage);
  const floor=hole && pointInside(item,hole.rect) ? -hole.depth : floorHeight(item,stage);
  let travel=Math.max(0,bottom-floor);
  let surface: Solid | undefined;
  const moving=collisionParts(item);
  const consider=(solid:Solid)=>{
    if(!item.pitch&&!item.roll&&!solid.pitch&&!solid.roll&&!overlaps(item,solid)) return;
    for(const part of collisionParts(solid)) for(const body of moving) {
      const gap=descentContact(body,part,travel);
      if(gap!==undefined && gap<=travel) {travel=gap;surface=part;}
    }
  };
  for(const fixed of obstacles(stage)) consider(fixed);
  const deck=gallerySlab(stage);
  if(deck) consider(deck);
  if(stage.breakawayPane && arena.glassBrokenAt===undefined) consider(stage.breakawayPane);
  for(const cart of trafficSolids(stage,arena)) consider(cart);
  if(stage.fold&&!arena.folded) consider({...bodyOf(stage.fold),height:.96});
  for(const other of arena.items) if(other.id!==item.id&&!other.delivered&&!other.fall) consider(other);
  return {top:Math.max(floor,bottom-travel),surface};
}
function lowerToSupport(item:Load,stage:Stage,arena:Arena) {
  const bottom=verticalSpan(item).lo, top=support(item,stage,arena).top;
  item.z+=top-bottom;
  item.vz=0;
  if(!item.pitch&&!item.roll) return;
  // Keep the last supported orientation if uprighting the mesh would cross a jamb.
  // At each intermediate orientation keep its lowest corner equally high.
  const pitch=item.pitch??0,roll=item.roll??0;
  const steps=Math.ceil(Math.max(Math.abs(pitch),Math.abs(roll))/.05);
  let currentTop=top;
  for(let i=1;i<=steps;i++){
    const candidate={...item,pitch:pitch*(1-i/steps),roll:roll*(1-i/steps)};
    candidate.z+=currentTop-verticalSpan(candidate).lo;
    if(!clear(candidate,stage,arena,item.id)) break;
    const nextTop=support(candidate,stage,arena).top;
    item.z=candidate.z+nextTop-currentTop;
    item.pitch=candidate.pitch;item.roll=candidate.roll;
    currentTop=nextTop;
  }
}
function axis(inputs: StepInputs, mover: Mover): Point {
  if (!mover.connected)
    return still;
  const axes = inputs.frames.get(mover.id)?.axes;
  const x = axes?.[0] ?? 0, y = axes?.[1] ?? 0;
  const length = Math.hypot(x, y);
  return length < .14 ? still : { x: x / Math.max(1, length), y: y / Math.max(1, length) };
}
function makeMover(player: PlayerInfo, stage: Stage, index: number, joinedMidGame: boolean): Mover {
  return { ...player, ...(stage.spawns[index % stage.spawns.length] ?? { x: 1, y: 7 }), angle: 0, holding: null, connected: true, hint: "Grip a load · deliver to the lorry", hintRevision: 0, joinedMidGame };
}
function makeArena(team: TeamId, players: readonly PlayerInfo[], stage: Stage, crewScale: number, spawnOffset: number): Arena {
  const gallery=upperStorey(stage);
  const items = stage.items.slice(0, Math.min(8, 3 + Math.floor(crewScale / 2) + (stage.id >= 5 ? 1 : 0))).concat(stage.wingCargo).map((load, id) => {
    const { w, h } = FURNITURE[load.kind];
    return { ...load, id, w, h, z: gallery && onGallery(load,gallery.room) ? gallery.rise : stairHeight(load,stage), vx: 0, vy: 0, vz: 0, delivered: false, holders: [] };
  });
  return { team, events: [], movers: players.map((p, i) => makeMover(p, stage, i+spawnOffset, false)), items, delivered: 0, total: items.length, score: 0, folded: false, medal: null, challengeMet: true, finishTick: null, startingCrew: players.length, bestTicks: null, impacts: 0, lastImpactTick: -12 };
}
export function initLift(players: readonly PlayerInfo[], settings: LiftSettings, teams: boolean, previous: unknown, seed = 0): LiftState {
  const stage = getStage(settings.stage);
  const sides = ([0,1,2,3] as const).map(team=>({team,roster:players.filter(p=>p.team===team)}))
    .filter(side=>side.roster.length>0);
  const versus = teams && sides.length>=2 && players.every(p=>p.team!==undefined);
  const offset = (seed >>> 0) % stage.spawns.length;
  const largestCrew = Math.max(0,...sides.map(side=>side.roster.length));
  const arenas = versus ? sides.map(side=>makeArena(side.team,side.roster,stage,largestCrew,offset))
    : [makeArena(0, players, stage, players.length, offset)];
  const mode = versus ? 'versus' : 'coop';
  const record = validCrewSave(previous) ? previous.records : validLiftRecord(previous) ? previous : {};
  const courseVersion = [2,6,10].includes(stage.id) ? 9 : 8;
  for (const arena of arenas) {
    arena.bestTicks = record[courseKey(stage.id,mode,arena.startingCrew,courseVersion,arenas)]?.ticks ?? null;
  }
  return { courseVersion, stage: stage.id, mode, remaining: stage.seconds, tick: 0, arenas, over: false, previous: record };
}
function detach(mover: Mover, arena: Arena) {
  if (mover.holding === null)
    return;
  const item = arena.items[mover.holding];
  if (item)
    item.holders = item.holders.filter(id => id !== mover.id);
  mover.holding = null;
}
function secretHint(stage:Stage,arena:Arena,mover:Mover) {
  const passage=secretDoor(stage);
  if(!passage) return;
  switch(secretAction(passage,mover,arena.secretFound===true)) {
    case 'enter': return arena.secretOpenedAt===undefined ? 'Use to inspect the unusual door' : 'Use to enter '+passage.title;
    case 'collect': return 'Use to recover the '+passage.prize;
    case 'exit': return 'Use to return to the moving job';
    case undefined: break;
  }
  if(pointInside(mover,passage.room)) return arena.secretFound ? 'Recovered the '+passage.prize+' · return through the doorway' : 'Explore '+passage.title;
  return undefined;
}
function liftPair(stage: Stage, p: Point) {
  if (!stage.lift)
    return null;
  const { entry, exit } = stage.lift;
  if (pointInside(p, entry))
    return [entry, exit] as const;
  if (pointInside(p, exit))
    return [exit, entry] as const;
  return null;
}
function transport(body: Body, stage: Stage, arena: Arena, except: number, mover: string, tick: number) {
  const pair = liftPair(stage, body);
  if (!pair || !inside(body, pair[0])) return;
  const next = { ...body, x: body.x + pair[1].x-pair[0].x, y: body.y + pair[1].y-pair[0].y };
  const clearExit = clear(next,stage,arena,except);
  signal(arena,tick,clearExit ? 'transfer' : 'blocked',body,mover,except<0 ? null : except,0,next);
  return clearExit ? next : undefined;
}
/** Last eligible elapsed tick for each timed medal (60 ticks per second). */
export function medalTimes(stage: Stage, crew: number) {
  const allowance = stage.seconds * 60 * Math.max(.60, 1 - (crew - 1) * .045);
  const lastTick = (ratio: number) => {
    // Use the scoring comparison at the integer boundary, including floating point rounding.
    const upper = Math.ceil(allowance * ratio);
    return upper / allowance <= ratio ? upper : upper - 1;
  };
  return {gold:lastTick(.48),silver:lastTick(.75)};
}
function setMedal(tick: number, stage: Stage, arena: Arena): Medal {
  const limits=medalTimes(stage,arena.startingCrew);
  return tick<=limits.gold ? 'gold' : tick<=limits.silver ? 'silver' : 'bronze';
}
function deliverOrTransfer(item: Load, stage: Stage, arena: Arena, tick: number) {
  if (item.holders.length || item.z > floorHeight(item,stage)+.0001 || item.delivered)
    return;
  if (inside(item, stage.truck)) {
    item.delivered = true;
    item.vx = 0;
    item.vy = 0;
    arena.delivered++;
    signal(arena,tick,'delivery',item,null,item.id);
    if (stage.id===6 && item.kind==='table' && !arena.items.some(i=>i.kind==='table' && !i.delivered)) {
      const piano=arena.items.find(i=>i.kind==='piano');
      if(piano) signal(arena,tick,'unlock',piano,null,piano.id);
    }
    arena.score += 100;
    if (item.relayCaught && arena.relayStampTick === undefined) arena.relayStampTick = tick;
    const stamp=skillDelivery(stage,item);
    if(stamp) arena.skillStamp=stamp;
    if(stage.id===3 && !item.usedLift) arena.challengeMet=false;
    if (stage.id === 4 && item.kind === 'chiller' && arena.items.some(i => i.kind === 'crate' && !i.signature && !i.delivered))
      arena.challengeMet = false;
    if (stage.id === 8 && item.kind === 'sofa' && arena.delivered < arena.total)
      arena.challengeMet = false;
    if (arena.delivered === arena.total) {
      arena.finishTick = tick;
      arena.medal = setMedal(tick, stage, arena);
      arena.score += Math.max(0, stage.seconds * 60 - tick); // Completion beats partial loads; a tick resolves close finishes.
    }
  }
}
function nearest(mover: Mover, arena: Arena, stage: Stage): Load | undefined {
  let best: Load | undefined, distance = 1.02;
  for (const item of arena.items) {
    if (item.delivered || item.lowering || item.fall || item.id===arena.districtMachine?.freight || (arena.stockHoist?.item===item.id && !arena.stockHoist.returning)) continue;
    const handleHeight = gripPoint3D(item,mover).z - (mover.z ?? 0);
    if (handleHeight < -.35 || handleHeight > 1.80 || (stage.id === 6 && item.kind === 'piano' && !tablesCleared(arena)))
      continue;
    // Empty the top of a stack before lifting its base through the upper load.
    if (arena.items.some(other=>other.id!==item.id && !other.delivered && !other.fall && !other.holders.length && other.z>.001 &&
      collisionParts(item).some(part=>collisionParts(other).some(body=>descentContact(body,part,0)!==undefined)))) continue;
    const heavy = FURNITURE[item.kind].heavy;
    if (item.holders.length >= (heavy ? 2 : 1))
      continue;
    if (heavy) {
      const handle=gripPoint(item,mover);
      if (Math.hypot(mover.x-handle.x,mover.y-handle.y)>1) continue;
      const partner=arena.movers.find(m=>m.id===item.holders[0]);
      if (partner && gripPoint(item,partner).end===handle.end) continue;
    }
    const d = distanceToBody(mover, item);
    if (d < distance) {
      distance = d;
      best = item;
    }
  }
  return best;
}
function releaseGrip(mover: Mover, item: Load, arena: Arena, tick: number, supported=carryMode(arena,item)) {
  const handle=gripPoint3D(item,mover);
  delete item.snag;
  detach(mover,arena);
  if ((supported==='carried' || supported==='dolly') && (carryMode(arena,item)==='floor' || carryMode(arena,item)==='waiting')) {
    signal(arena,tick,'land',item,mover.id,item.id,0,undefined,verticalSpan(item).lo);
  }
  signal(arena,tick,'release',handle,mover.id,item.id,handle.end,undefined,handle.z);
}
function finishPlacement(item:Load,releasing:string[],arena:Arena,stage:Stage,tick:number) {
  lowerToSupport(item,stage,arena);
  for(const id of releasing) {
    const mover=arena.movers.find(m=>m.id===id && m.holding===item.id);
    if(mover) releaseGrip(mover,item,arena,tick);
  }
  if (!item.holders.length && FURNITURE[item.kind].rolls) {
    item.vx *= .70;
    item.vy *= .70;
  }
  else {
    item.vx = 0;
    item.vy = 0;
  }
  const pair = liftPair(stage, item);
  if (!item.holders.length && pair && pair[0] === stage.lift?.entry) {
    const next = transport(item, stage, arena, item.id, releasing[0]??'', tick);
    if (next) {
      if(stage.id===3) item.usedLift=true;
      item.x = next.x;
      item.y = next.y;
      item.z=floorHeight(item,stage);
      item.vx = 0;
      item.vy = 0;
    }
  }
  deliverOrTransfer(item, stage, arena, tick);
}
function lowerHeld(item:Load,arena:Arena,stage:Stage,tick:number) {
  const lowering=item.lowering;
  if(!lowering) return;
  if(lowering.remaining<=1) {
    delete item.lowering;
    finishPlacement(item,lowering.releasing,arena,stage,tick);
    return;
  }
  const bottom=verticalSpan(item).lo;
  const top=support(item,stage,arena).top;
  item.z+=(top-bottom)/lowering.remaining;
  item.lowering={...lowering,remaining:lowering.remaining-1};
}
function act(mover: Mover, arena: Arena, stage: Stage, pressed: number, tick: number) {
  const item = mover.holding === null ? undefined : arena.items[mover.holding];
  if (pressed & (1 << BUTTON.FACE_BOTTOM)) {
    if (item) {
      if (item.lowering) {
        if(!item.lowering.releasing.includes(mover.id))
          item.lowering={...item.lowering,releasing:[...item.lowering.releasing,mover.id]};
      } else if(verticalSpan(item).lo-support(item,stage,arena).top>.08) {
        item.lowering={remaining:7,releasing:[mover.id]};
        if(!FURNITURE[item.kind].rolls) {item.vx=0;item.vy=0;}
      } else finishPlacement(item,[mover.id],arena,stage,tick);
    }
    else {
      const target = nearest(mover, arena, stage);
      const touched=target ?? arena.items.find(i=>!i.delivered && !i.fall && distanceToBody(mover,i)<1.02);
      const handle=touched ? gripPoint(touched,mover) : {...mover,end:0 as const};
      signal(arena,tick,'reach',handle,mover.id,touched?.id??null,handle.end);
      if (!target) signal(arena,tick,'miss',handle,mover.id,touched?.id??null,handle.end);
      if (target) {
        const airborne=target.vz!==0 || verticalSpan(target).lo>support(target,stage,arena).top+.001;
        signal(arena,tick,airborne ? 'catch' : 'grip',handle,mover.id,target.id,handle.end,undefined,airborne ? target.z : undefined,
          airborne ? {incoming:{x:target.vx,y:target.vy}} : {});
        mover.holding = target.id;
        target.holders.push(mover.id);
        if (airborne && target.pass && target.pass.from !== mover.id && target.pass.tick < tick) target.relayCaught = true;
        delete target.balconySender;
        delete target.pass;
        delete target.thrown;
        if (carryMode(arena,target)!=='waiting') signal(arena,tick,'lift',target,mover.id,target.id,handle.end);
        target.vx = 0;
        target.vy = 0;
        target.vz = 0;
      }
    }
    return;
  }
  if (pressed & (1 << BUTTON.FACE_TOP) && item && !item.lowering && !FURNITURE[item.kind].heavy) {
    const handle=gripPoint3D(item,mover);
    signal(arena,tick,'release',handle,mover.id,item.id,handle.end,undefined,handle.z);
    detach(mover, arena);
    item.vx = Math.cos(mover.angle) * .16;
    item.vy = Math.sin(mover.angle) * .16;
    item.vz = .14;
    const pass=balconyHandoff(stage.id,mover,item);
    if(pass) Object.assign(item,pass,{balconySender:mover.id});
    if (arena.relayStampTick === undefined && arena.movers.some(m => m.id !== mover.id && m.connected)) {
      item.pass = {from:mover.id,tick};
    }
    if(stage.id===1 || stage.id===4 || stage.breakawayPane) item.thrown=true;
    item.z = Math.max(item.z,(mover.z??0)+.51);
    signal(arena,tick,'throw',item,mover.id,item.id);
    if (stage.id === 3)
      arena.challengeMet = false;
    return;
  }
  if (pressed & (1 << BUTTON.FACE_RIGHT) && !item) {
    if(useDistrict(stage,arena,mover,tick))return;
    const passage=secretDoor(stage);
    const action=passage && secretAction(passage,mover,arena.secretFound===true);
    if(passage && action) {
      if(action==='collect') {
        arena.secretFound=true;
        signal(arena,tick,'unlock',mover,mover.id);
      } else {
        const dest=action==='enter' ? passage.exit : passage.approach;
        if(clear(person(dest),stage,arena,-1)) {
          arena.secretOpenedAt??=tick;
          signal(arena,tick,'transfer',mover,mover.id,null,0,dest);
          mover.x=dest.x;mover.y=dest.y;mover.z=0;
        }
      }
      return;
    }
    if (arena.glassBrokenAt!==undefined && atWindow(stage,mover) && stage.breakawayPane) {
      const side=mover.x<stage.breakawayPane.x ? -1 : 1;
      const target=stage.breakawayPane.x-side*.88;
      if(clear(person({x:target,y:mover.y}),stage,arena)) {
        mover.vault={from:mover.x,to:target,start:tick};
        mover.angle=side<0 ? 0 : Math.PI;
      }
      return;
    }
    if (openWing(stage,arena,mover,tick)) {
      signal(arena,tick,'fold',wingLatch,mover.id);
      return;
    }
    if (startStock(stage.id,arena,mover,tick) || runEquipment(stage,mover,arena,tick)) return;
    if (!arena.folded && stage.fold && distanceToBody(mover, bodyOf(stage.fold)) < 1.2) {
      arena.folded = true;
      signal(arena,tick,'fold',bodyOf(stage.fold),mover.id);
    }
    const next = transport(person(mover), stage, arena, -1, mover.id, tick);
    if (next) {
      mover.x = next.x;
      mover.y = next.y;
    }
  }
}
function atWindow(stage:Stage,p:Point) {
  const pane=stage.breakawayPane;
  return pane && Math.abs(p.x-pane.x)<1.05 && Math.abs(p.y-pane.y)<pane.h/2-.32;
}
// A catch can place a mover partly inside a load's footprint. After release, allow an
// outward step through that existing overlap while keeping walls and other loads solid.
function walkClear(from: Point & {z?:number}, to: Point, stage: Stage, arena: Arena, movingLoad?:number) {
  if (crossesStairEdge(from,to,stage)) return false;
  const next = person({...to,z:floorHeight(to,stage,from.z??0)});
  if (!insideStage(next,stage) || stage.breakawayPane && arena.glassBrokenAt===undefined && intersects(next,stage.breakawayPane) || obstacles(stage).some(w=>intersects(next,w)) || trafficSolids(stage,arena).some(w=>intersects(next,w))
    || stage.fold && !arena.folded && overlaps(next,bodyOf(stage.fold))) return false;
  const prior=person({...from,z:floorHeight(from,stage)});
  return arena.items.every(item=>{
    if (item.id===movingLoad || item.delivered || item.fall || !intersects(next,item)) return true;
    if (!intersects(prior,item)) return false;
    const local = (p: Point) => {
      const dx=p.x-item.x,dy=p.y-item.y,c=Math.cos(item.angle),s=Math.sin(item.angle);
      const extent=RADIUS*(Math.abs(c)+Math.abs(s));
      return Math.min(item.w/2+extent-Math.abs(dx*c+dy*s),item.h/2+extent-Math.abs(dy*c-dx*s),
        item.w/2*Math.abs(c)+item.h/2*Math.abs(s)+RADIUS-Math.abs(dx),
        item.w/2*Math.abs(s)+item.h/2*Math.abs(c)+RADIUS-Math.abs(dy));
    };
    return local(to)<=local(from) && Math.hypot(to.x-item.x,to.y-item.y)>Math.hypot(from.x-item.x,from.y-item.y);
  });
}
function freeWalk(m: Mover, direction: Point, arena: Arena, stage: Stage) {
  if (direction === still || m.holding !== null)
    return;
  m.angle = Math.atan2(direction.y, direction.x);
  const x = m.x + direction.x * WALK, y = m.y + direction.y * WALK;
  if (walkClear(m,{ x, y: m.y },stage,arena))
    m.x = x;
  if (walkClear(m,{ x: m.x, y },stage,arena))
    m.y = y;
}
function impact(arena: Arena, tick: number, item: Load, contact: Point & {end: GripEnd}, probe?:{dx:number;dy:number;spin:number}) {
  const last=eventsOf(arena).findLast(e=>e.kind==='impact' && e.item===item.id);
  const carried=!!probe && FURNITURE[item.kind].heavy;
  const first=carried && !item.snag;
  if(carried) item.snag={...contact,z:item.z+.48,tick:item.snag?.tick??tick,...probe};
  if (first || !last || tick-last.tick>=12) signal(arena,tick,'impact',contact,null,item.id,contact.end,
    undefined,item.z+.48,carried ? {snag:first} : {});
  if (tick - arena.lastImpactTick >= 12) {
    arena.impacts++;
    arena.lastImpactTick = tick;
  }
}
function moveHeld(item: Load, arena: Arena, stage: Stage, inputs: StepInputs, tick: number) {
  const holders = arena.movers.filter(m => m.holding === item.id);
  const connected = arena.movers.filter(m => m.connected).length;
  if (!holders.length || (FURNITURE[item.kind].heavy && holders.length < 2 && connected > 1)) {
    lowerToSupport(item,stage,arena);
    item.vx=0;
    item.vy=0;
    return;
  }
  let x = 0, y = 0, spin = 0, raised = 0, raisedEnds = 0;
  let planted: Mover | undefined;
  for (const mover of holders) {
    const v = axis(inputs, mover), rx = mover.x - item.x, ry = mover.y - item.y;
    x += v.x;
    y += v.y;
    if (v !== still)
      mover.angle = Math.atan2(v.y, v.x);
    if (holders.length === 2)
      spin += (rx * v.y - ry * v.x) / Math.max(.8, rx * rx + ry * ry) * .035;
    const frame = inputs.frames.get(mover.id);
    const buttons = (frame?.held ?? 0) | (frame?.pressed ?? 0);
    if (FURNITURE[item.kind].heavy && buttons & (1 << BUTTON.FACE_TOP)) {
      raised++;raisedEnds+=gripPoint(item,mover).end;
    }
    if (v === still && !(buttons & ((1 << BUTTON.FACE_RIGHT) | (1 << BUTTON.FACE_LEFT))))
      planted = mover;
    if (buttons & (1 << BUTTON.FACE_RIGHT))
      spin += .032;
    if (buttons & (1 << BUTTON.FACE_LEFT))
      spin -= .032;
  }
  // A dolly keeps a solo job finishable. A coordinated pair covers the same route
  // at more than twice its speed, including when carrying the larger venue loads.
  const heavySpeed = holders.length === 1 ? 1.56 / 60 : 3.6 / 60;
  const speed = (FURNITURE[item.kind].heavy ? heavySpeed : .90 * WALK) / holders.length;
  const dx = x * speed, dy = y * speed;
  spin = Math.max(-.055, Math.min(.055, spin));
  // A carrier raises their own end. Raising both keeps the load level.
  const targetPitch=-raisedEnds*Math.min(.34,.44/item.w);
  const nextPitch=(item.pitch??0)+Math.max(-.025,Math.min(.025,targetPitch-(item.pitch??0)));
  const liftHeight=FURNITURE[item.kind].heavy ? .27 : .51;
  const targetZ=floorHeight(item,stage)+liftHeight+raised*.13;
  const roll=item.roll??0;
  const pose={...item,pitch:nextPitch,roll:roll+Math.max(-.04,Math.min(.04,-roll)),z:item.z+Math.max(-.07,Math.min(.07,targetZ-item.z))};
  if(clear(pose,stage,arena,item.id)) {item.pitch=pose.pitch;item.roll=pose.roll;item.z=pose.z;}
  let contact: (Point & {end: GripEnd}) | undefined;
  const carriersAt=(next:Point,rotation:number)=>{
    const c=Math.cos(rotation),s=Math.sin(rotation);
    return holders.map(m=>({x:next.x+(m.x-item.x)*c-(m.y-item.y)*s,y:next.y+(m.x-item.x)*s+(m.y-item.y)*c}));
  };
  const contactAt=(next:Load,positions:Point[])=>{
    if(crossesStairEdge(item,next,stage)) return impactPoint(next,undefined,next,stage.field);
    if(!clear(next,stage,arena,item.id)) return impactPoint(next,blocker(next,stage,arena,item.id),undefined,stage.field);
    for(const [index,point] of positions.entries()) {
      const mover=holders[index];
      if(mover && crossesStairEdge(mover,point,stage)) return impactPoint(next,undefined,point,stage.field);
      const body=person({...point,z:floorHeight(point,stage,mover?.z??0)});
      if(!clear(body,stage,arena,item.id)) {
        const wall=blocker(body,stage,arena,item.id);
        const edge=wall ? nearestSurface(wall,{...point,z:body.z??0}) : point;
        return impactPoint(next,undefined,edge,stage.field);
      }
    }
    return undefined;
  };
  // Probe the very same failed move. A stationary sofa stays braced at its jamb;
  // removing a stall, retreating or pivoting free ends the episode.
  const priorSnag=item.snag;
  if(priorSnag) {
    const next={...item,x:item.x+priorSnag.dx,y:item.y+priorSnag.dy,angle:item.angle+priorSnag.spin};
    next.z+=floorHeight(next,stage)-floorHeight(item,stage);
    if(!contactAt(next,carriersAt(next,priorSnag.spin)))delete item.snag;
  }
  const attempt = (tx: number, ty: number, rotation: number): boolean => {
    if (!tx && !ty && !rotation)
      return true;
    const next = { ...item, x: item.x + tx, y: item.y + ty, angle: item.angle + rotation };
    next.z+=floorHeight(next,stage)-floorHeight(item,stage);
    const positions=carriersAt(next,rotation);
    const obstruction=contactAt(next,positions);
    if(obstruction) {contact??=obstruction;return false;}
    holders.forEach((m, i) => { const p = positions[i]; if (p) {
      m.x = p.x;
      m.y = p.y;
      m.z=floorHeight(m,stage);
    } });
    item.x = next.x;
    item.y = next.y;
    item.z = next.z;
    item.angle = next.angle;
    return true;
  };
  item.vx = 0;
  item.vy = 0;
  if (item.snag && holders.length === 2 && planted && spin && !dx && !dy) {
    // With both sticks centred, one carrier can plant their feet while the
    // other swings the opposite handle. Test the whole rigid move together.
    const rx = item.x - planted.x, ry = item.y - planted.y;
    const c = Math.cos(spin), s = Math.sin(spin);
    const swingX = rx * (c - 1) - ry * s;
    const swingY = rx * s + ry * (c - 1);
    if (attempt(swingX, swingY, spin)) {
      item.vx = swingX;
      item.vy = swingY;
      if (item.snag.retreat) {
        item.snag = {...item.snag};
        delete item.snag.retreat;
      }
    } else if (!item.snag.retreat) {
      // Test the same full-load collision boundaries before suggesting a stick direction.
      const awayX = item.x - item.snag.x, awayY = item.y - item.snag.y;
      const directions: {key:'left'|'right'|'up'|'down'; x:number; y:number}[] = [
        {key:'left', x:-1, y:0}, {key:'right', x:1, y:0},
        {key:'up', x:0, y:-1}, {key:'down', x:0, y:1},
      ];
      directions.sort((a,b)=>(b.x-a.x)*awayX+(b.y-a.y)*awayY);
      const snag = item.snag;
      const exit = directions.find(dir => {
        for (let step = 1; step <= 5; step++) {
          const next = {...item, x:item.x+dir.x*heavySpeed*step, y:item.y+dir.y*heavySpeed*step};
          next.z += floorHeight(next,stage)-floorHeight(item,stage);
          if (contactAt(next,carriersAt(next,0))) return false;
          if (step === 5) {
            const retry = {...next, x:next.x+snag.dx, y:next.y+snag.dy, angle:next.angle+snag.spin};
            retry.z += floorHeight(retry,stage)-floorHeight(next,stage);
            if (contactAt(retry,carriersAt(retry,snag.spin))) return false;
          }
        }
        return true;
      });
      item.snag = {...item.snag, retreat:exit?.key ?? 'drop'};
    }
    return;
  }
  if (!attempt(dx, dy, spin)) {
    impact(arena,tick,item,contact ?? {...item,end:0},{dx,dy,spin});
    if (attempt(dx, 0, 0))
      item.vx = dx;
    if (attempt(0, dy, 0))
      item.vy = dy;
    attempt(0, 0, spin);
    if ((stage.id === 1 && item.kind === 'sofa') || (stage.id === 2 && item.kind === 'table') || (stage.id === 5 && item.kind === 'cabinet') || (stage.id === 6 && item.kind === 'piano') || (stage.id === 8 && item.kind === 'sofa'))
      arena.challengeMet = false;
  }
  else {
    item.vx = dx;
    item.vy = dy;
  }

}
function loose(item: Load, arena: Arena, stage: Stage, tick: number) {
  if (dispatching(item,stage,arena,tick)) { item.vx=.105; item.vy=0; }
  if (item.vx || item.vy || item.vz || item.z) {
    const bottom=verticalSpan(item).lo;
    const resting=support(item,stage,arena);
    const airborne=item.vz!==0 || bottom>resting.top+.0001;
    if((item.pitch || item.roll) && !airborne) lowerToSupport(item,stage,arena);
    const next = { ...item, x: item.x + item.vx, y: item.y + item.vy };
    if (stage.breakawayPane && arena.glassBrokenAt===undefined && airborne && item.thrown &&
        !FURNITURE[item.kind].heavy && blocker(next,stage,arena,item.id)===stage.breakawayPane) {
      arena.glassBrokenAt=tick;
      signal(arena,tick,'shatter',stage.breakawayPane,null,item.id);
    }
    if (airborne) {
      // Spin is physical while airborne. Preserve bottom clearance as the box rotates.
      const tilt={...next,roll:(next.roll??0)+.025,pitch:(next.pitch??0)-.018};
      tilt.z+=bottom-verticalSpan(tilt).lo;
      if(clear(tilt,stage,arena,item.id)) {next.pitch=tilt.pitch;next.roll=tilt.roll;next.z=tilt.z;}
    }
    if (verticalSpan(next).lo + .16 >= stairHeight(next,stage) && clear(next, stage, arena, item.id)) {
      if(stage.id===4 && item.thrown && airborne && !arena.folded && stage.fold) {
        const line=stage.fold.x+stage.fold.w/2;
        if(item.x<line && next.x>=line && next.y>=stage.fold.y && next.y<=stage.fold.y+stage.fold.h)
          item.clearedStall=true;
      }
      item.x=next.x;item.y=next.y;item.z=next.z;
      item.pitch=next.pitch??0;item.roll=next.roll??0;
    } else {
      const obstacle=blocker(next,stage,arena,item.id);
      const point=obstacle ? nearestSurface(obstacle,{...next,z:next.z+.3}) : undefined;
      impact(arena,tick,item,impactPoint(next,obstacle,point,stage.field));
      item.vx=0;item.vy=0;
    }
    const before=verticalSpan(item),base=support(item,stage,arena);
    if (airborne || before.lo>base.top+.0001) {
      item.vz-=.009;
      const rising={...item,z:item.z+item.vz};
      if (item.vz<=0 && before.lo+item.vz<=base.top+.0001) {
        delete item.balconySender;
        delete item.pass;
        const fallSpeed=-item.vz;
        if(stage.breakawayPane) delete item.thrown;
        lowerToSupport(item,stage,arena);
        if(!FURNITURE[item.kind].rolls) { item.vx*=.22;item.vy*=.22; }
        signal(arena,tick,'land',item,null,item.id,0,undefined,verticalSpan(item).lo,{fallSpeed});
      } else if (item.vz>0 && !clear(rising,stage,arena,item.id)) item.vz=0;
      else item.z+=item.vz;
    } else item.z+=base.top-before.lo;
    if (!item.vz) {
      // An off-centre load slides off a narrow edge under its own weight.
      if(base.surface && (distanceToBody(item,base.surface)>.01)) {
        const dx=item.x-base.surface.x,dy=item.y-base.surface.y,d=Math.hypot(dx,dy);
        item.vx=d>.01 ? dx/d*.05 : .05;item.vy=d>.01 ? dy/d*.05 : 0;
      } else {
        const drag = stage.wet && !equipmentActive(arena,tick) && pointInside(item, stage.wet) && FURNITURE[item.kind].rolls ? .985 : .85;
        item.vx*=drag;item.vy*=drag;
        if(Math.hypot(item.vx,item.vy)<.003) {item.vx=0;item.vy=0;}
      }
    }
  }
  deliverOrTransfer(item, stage, arena, tick);
}
/** Move a loose load or an entire carrying group as one rigid body. A wall, stair side
 * or parked load stops the shove. Falls resolve after the final supported position. */
function applyVenueForce(arena:Arena,stage:Stage,tick:number) {
  const site=venueForce(stage);
  for(const load of arena.items) {
    if(load.delivered || load.fall || load.lowering) continue;
    const holders=arena.movers.filter(m=>m.holding===load.id);
    const step=Math.max(forceSpeed(site,tick,load),...holders.map(m=>forceSpeed(site,tick,m)));
    if(!step) continue;
    const shift={x:site.dx*step,y:site.dy*step};
    const move=(p:Point & {z?:number})=>({...p,x:p.x+shift.x,y:p.y+shift.y});
    const next={...load,...move(load)};
    next.z=load.z+floorHeight(next,stage,load.z)-floorHeight(load,stage);
    if(crossesStairEdge(load,next,stage) || !clear(next,stage,arena,load.id)) continue;
    if(holders.some(m=>crossesStairEdge(m,move(m),stage) || !clear(person(move(m)),stage,arena,load.id))) continue;
    load.x=next.x;load.y=next.y;load.z=next.z;
    for(const mover of holders) {
      const to=move(mover);
      mover.z=floorHeight(to,stage,mover.z);
      mover.x=to.x;mover.y=to.y;
    }
  }
  for(const mover of arena.movers) {
    if(mover.fall || mover.vault || mover.holding!==null || !mover.connected) continue;
    const step=forceSpeed(site,tick,mover);
    if(!step) continue;
    const to={x:mover.x+site.dx*step,y:mover.y+site.dy*step};
    if(walkClear(mover,to,stage,arena)) {
      mover.z=floorHeight(to,stage,mover.z);
      mover.x=to.x;mover.y=to.y;
    }
  }
}

function stepArena(old: Arena, stage: Stage, inputs: StepInputs, tick: number): Arena {
  if (old.finishTick !== null)
    return old;
  const traffic=nextTraffic(old,stage,tick);
  const trafficFrame={...old,...(traffic ? {traffic} : {}),trafficTick:tick};
  const hasInput = old.movers.some(mover => {
    if (mover.fall || mover.vault || mover.connected === inputs.disconnected.includes(mover.id))
      return true;
    const frame = inputs.frames.get(mover.id);
    return frame && mover.connected && (frame.pressed || frame.held || axis(inputs, mover) !== still);
  });
  const site=venueForce(stage);
  const inForceLane=old.movers.some(m=>m.connected && exposedToForce(site,m)) || old.items.some(i=>!i.delivered && exposedToForce(site,i));
  if (tick > 1 && !districtRunning(stage,old,tick) && !old.stockHoist && !inForceLane && tick !== old.forceReliefUntil && tick !== old.equipmentUntil && !hasInput && !old.items.some(item => {
    if(item.delivered) return false;
    if(item.fall || item.lowering || item.vx || item.vy || item.vz || item.pitch || item.roll || dispatching(item,stage,old,tick)) return true;
    const mode=carryMode(old,item);
    if(mode==='dolly'||mode==='carried') {
      const target=floorHeight(item,stage)+(FURNITURE[item.kind].heavy ? .27 : .51);
      return Math.abs(item.z-target)>.0001;
    }
    return item.z!==0 && Math.abs(item.z-support(item,stage,trafficFrame).top)>.0001;
  }))
    return traffic===old.traffic ? old : trafficFrame;
  const arena = { ...trafficFrame, movers: old.movers.map(m => ({ ...m })), items: old.items.map(i => ({ ...i, holders: [...i.holders] })) };
  for (const mover of arena.movers) {
    const connected=!inputs.disconnected.includes(mover.id);
    if(connected && !mover.connected) {mover.rejoinedAt=tick;mover.hintRevision++;}
    mover.connected=connected;
    if (mover.fall) continue;
    if (!mover.connected) {
      if(mover.vault) { delete mover.vault; mover.z=floorHeight(mover,stage); }
      if (mover.holding !== null) {
        const item = arena.items[mover.holding];
        if (item) {
          const prior=old.items[item.id];
          delete item.lowering;
          lowerToSupport(item,stage,arena);
          releaseGrip(mover,item,arena,tick,prior ? carryMode(old,prior) : carryMode(arena,item));
          item.vx = 0;
          item.vy = 0;
        }
      }
      continue;
    }
    const control=inputs.frames.get(mover.id);
    let pressed = control?.pressed ?? 0;
    if(!pressed && mover.holding===null && onReceivingMat(mover,stage.id) && ((control?.held??0)&(1<<BUTTON.FACE_BOTTOM))) {
      const parcel=nearest(mover,arena,stage);
      if(parcel?.balconySender && parcel.balconySender!==mover.id && parcel.vz<0)
        pressed=1<<BUTTON.FACE_BOTTOM;
    }
    if (pressed && !mover.vault)
      act(mover, arena, stage, pressed, tick);
    if(mover.vault) {
      const fraction=Math.min(1,(tick-mover.vault.start+1)/12);
      const to={x:mover.vault.from+(mover.vault.to-mover.vault.from)*fraction,y:mover.y};
      if(walkClear(mover,to,stage,arena)) {
        mover.x=to.x;
        mover.z=floorHeight(to,stage)+2.4*fraction*(1-fraction);
        if(fraction===1) delete mover.vault;
      } else {delete mover.vault; mover.z=floorHeight(mover,stage);}
      continue;
    }
    freeWalk(mover, axis(inputs, mover), arena, stage);
    mover.z=floorHeight(mover,stage);
  }
  advanceDistrict(stage,arena,tick,(rider,to,freight)=>walkClear(rider,to,stage,arena,freight),(candidate,riders)=>
    clear(candidate,stage,arena,candidate.id) && !arena.movers.some(m=>!m.fall && intersects(candidate,person(riders?.get(m.id)??m))));
  advanceStock(arena,tick,candidate=>clear(candidate,stage,arena,candidate.id) && !arena.movers.some(m=>intersects(candidate,person(m))));
  for (const item of arena.items) {
    if (item.delivered || item.fall || item.id===arena.districtMachine?.freight || (arena.stockHoist?.item===item.id && !arena.stockHoist.returning))
      continue;
    if(item.lowering) {delete item.snag;lowerHeld(item,arena,stage,tick);continue;}
    if (item.holders.length) {
      const prior=old.items[item.id];
      if (prior?.holders.length) {
        const was=carryMode(old,prior), now=carryMode(arena,item);
        if (was==='waiting' && now==='dolly') signal(arena,tick,'lift',item,item.holders[0]??null,item.id);
        if (was==='dolly' && now==='waiting') signal(arena,tick,'land',item,item.holders[0]??null,item.id);
      }
      moveHeld(item, arena, stage, inputs, tick);
    }
    else
      loose(item, arena, stage, tick);
    if (stage.wet && !equipmentActive(arena,tick) && FURNITURE[item.kind].rolls && pointInside(item, stage.wet))
      arena.challengeMet = false;
  }
  if(!venueForceMuted(arena,tick) && forcePhase(site,tick).state==='active') applyVenueForce(arena,stage,tick);
  stepFalls(old,arena,stage,tick,(body,except)=>clear(body,stage,arena,except));
  if ((stage.id===9 || stage.id===10) && arena.challengeMet && arena.delivered>old.delivered) {
    const signature=arena.items.find(load=>load.signature);
    if (signature?.delivered && !old.items[signature.id]?.delivered) {
      // A prerequisite must already be aboard at the beginning of this tick.
      arena.challengeMet=stage.id===9
        ? old.items.every(load=>load.kind!=='chiller' || load.delivered)
        : old.delivered===old.total-1;
    }
  }
  const gallery=upperStorey(stage);
  const relayAvailable = arena.relayStampTick === undefined && arena.movers.filter(m => m.connected).length > 1;
  for (const mover of arena.movers) {
    const held = mover.holding === null ? undefined : arena.items[mover.holding];
    let hint: string;
    const stock=stockHint(stage.id,arena,mover,held);
    const actionHint=held ? undefined : (districtHint(stage,arena,mover,tick) ?? secretHint(stage,arena,mover) ?? wingHint(stage,arena,mover) ?? equipmentHint(stage,mover,arena,tick));
    const danger=moverHazardMessage(stage,mover,tick,arena);
    if (mover.fall) hint = 'Returning to the safe edge';
    else if (danger) hint=danger;
    else if (stock) hint=stock;
    else if (held) {
      if (FURNITURE[held.kind].heavy && held.holders.length < 2 && arena.movers.filter(m => m.connected).length > 1) {
        hint = 'Partner grips the opposite end';
      }
      else if (held.snag && held.holders.length === 2 && !held.lowering) {
        if (held.snag.retreat) {
          hint = held.snag.retreat === 'drop' ? 'Wedged · drop and reposition' : 'Both move stick '+held.snag.retreat+' to back out';
        } else {
          const plantedEnd = held.snag.end || -1;
          hint = gripPoint(held,mover).end === plantedEnd
            ? 'Wedged · stay still while your partner turns'
            : 'Wedged · centre stick and turn around your partner';
        }
      }
      else if (inside(held, stage.truck))
        hint = 'Drop to deliver';
      else if (held.relayCaught && arena.relayStampTick === undefined)
        hint = 'Relay catch! Deliver this load for a stamp';
      else if (atBalconyMouth(mover,stage.id) && (held.kind==='crate' || held.kind==='box'))
        hint = 'Throw to the receiving mat below';
      else if (held.signature && gallery && onGallery(held,gallery.room) && (mover.z??0)>=gallery.rise-.05)
        hint = 'Carry downstairs or throw from the arrowed edge';
      else if (stage.lift && inside(held, stage.lift.entry))
        hint = 'Drop to send down the lift';
      else {
        const stageHint = matDropHint(stage,arena,held) ?? (arena.skillStamp ? undefined : skillHint(stage.id,held.kind));
        if (stageHint) hint = stageHint;
        else if (FURNITURE[held.kind].heavy) hint = 'Turn to pivot · hold Throw / lift to tilt';
        else hint = relayAvailable ? 'Relay stamp: toss to a teammate, catch and deliver' : 'Carry to lorry · throw or drop';
      }
    }
    else if (atWindow(stage,mover)) hint = arena.glassBrokenAt===undefined ? 'Throw light cargo through the striped glass' : 'Use to vault the open window';
    else if (actionHint)
      hint = actionHint;
    else if (liftPair(stage, mover))
      hint = 'Use lift to change landing';
    else if (stage.fold && !arena.folded && distanceToBody(mover, bodyOf(stage.fold)) < 1.2)
      hint = 'Use to fold the stall';
    else {
      const near = nearest(mover, arena, stage);
      if (near?.pass && near.pass.from !== mover.id) hint = 'Grip to catch the pass';
      else if (near) hint = 'Grip ' + cargoName(near,stage.id);
      else if (onReceivingMat(mover,stage.id))
        hint = 'Receiving mat · hold Grip for the balcony pass';
      else hint = relayAvailable && !arena.delivered ? 'Relay stamp: toss, team catch, deliver' : 'Grip a load · deliver to the lorry';
    }
    if (hint !== mover.hint) {
      mover.hint = hint;
      mover.hintRevision++;
    }
  }
  return arena;
}
export function advanceLift(state: LiftState, inputs: StepInputs): LiftState {
  if (state.over)
    return state;
  if (state.crew) return selectCrew(state,state.crew,inputs);
  if (state.tutorial) return advanceTutorial(state,state.tutorial,inputs);
  const stage = getStage(state.stage), tick = state.tick + 1;
  const arenas = state.arenas.map(a => stepArena(a, stage, inputs, tick));
  const remaining = Math.max(0, stage.seconds - Math.floor(tick / 60));
  // Give every team the full finishing tick. Teams crossing together share first place.
  const over = remaining === 0 || arenas.some(a => a.finishTick !== null);
  return { ...state, tick, remaining, arenas, over };
}
export function leaveLift(state: LiftState, id: string): LiftState {
  const next={...state,...(state.crew ? {crew:state.crew.filter(p=>p.id!==id)} : {}),arenas:state.arenas.map(old=>{
    const leaving=old.movers.find(m=>m.id===id);
    if (!leaving) return old;
    const arena={...old,trafficTick:state.tick,movers:old.movers.filter(m=>m.id!==id),items:[...old.items]};
    if (leaving.holding!==null) {
      const original=old.items[leaving.holding];
      if (original) {
        const item={...original,holders:[...original.holders],vx:0,vy:0};
        arena.items[item.id]=item;
        delete item.lowering;
        lowerToSupport(item,getStage(state.stage),arena);
        releaseGrip({...leaving},item,arena,state.tick,carryMode(old,original));
      }
    }
    return arena;
  })};
  return state.tutorial ? resolveTutorial(next,state.tutorial.filter(r=>r.id!==id)) : next;
}
export function joinLift(state: LiftState, player: PlayerInfo): LiftState {
  if (state.arenas.some(a => a.movers.some(m => m.id === player.id)))
    return state;
  const destination=state.arenas.find(a=>state.mode==='coop' || a.team===(player.team??0));
  if (!destination) return state;
  const mover = makeMover(player, getStage(state.stage), destination.movers.length, state.tick > 0);
  const taken = state.arenas.flatMap(a=>a.movers.map(m=>m.characterIndex ?? m.seat-1));
  mover.characterIndex = taken.includes(player.seat-1) ? CREW.findIndex((_,i)=>!taken.includes(i)) : player.seat-1;
  return { ...state, ...(state.crew ? {crew:[...state.crew,makePick(mover)].sort((a,b)=>a.seat-b.seat)} : {}),
    ...(state.tutorial ? {tutorial:[...state.tutorial,tutorialSeat(player.id,player.seat,true)].sort((a,b)=>a.seat-b.seat)} : {}),
    arenas: state.arenas.map(a => a===destination ? { ...a, movers: [...a.movers, mover] } : a) };
}
export function liftProgress(state: LiftState): LiftRecord {
  let record = state.previous;
  for (const a of state.arenas) {
    if (a.finishTick === null || !a.medal)
      continue;
    const key = courseKey(state.stage,state.mode,a.startingCrew,state.courseVersion??1,state.arenas), old = record[key];
    const best = old && old.ticks <= a.finishTick ? old : { ticks: a.finishTick, medal: a.medal, challenge: false };
    const challenge = (old?.challenge ?? false) || a.challengeMet;
    if (best !== old || best.challenge !== challenge)
      record = { ...record, [key]: { ...best, challenge } };
  }
  return record;
}
