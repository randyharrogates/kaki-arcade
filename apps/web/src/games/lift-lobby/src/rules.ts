import { CREW, makePick, selectCrew } from './crew';
import type { CrewPick } from './crew';
import { carryMode, eventsOf, gripPoint, impactPoint, signal } from './feedback';
import type { GripEnd, LiftEvent } from './feedback';
import { BUTTON } from '@kaki/platform';
import type { PlayerInfo, StepInputs } from '@kaki/platform';
import { bodyOf, distanceToBody, inside, overlaps, pointInside } from './geometry';
import type { Body } from './geometry';
import { FURNITURE, getStage } from './stages';
import type { Kind, Point, Rect, Stage } from './stages';
export type Medal = 'gold' | 'silver' | 'bronze';
export interface LiftSettings {
  stage: number;
}
export interface Mover extends PlayerInfo, Point {
  characterIndex?: number;
  controlRevision?: number;
  angle: number;
  holding: number | null;
  connected: boolean;
  joinedMidGame: boolean;
  hint: string;
  hintRevision: number;
}
export interface Load extends Body {
  id: number;
  kind: Kind;
  z: number;
  delivered: boolean;
  holders: string[];
  vx: number;
  vy: number;
  vz: number;
}
export interface Arena {
  events: LiftEvent[];
  team: 0 | 1;
  movers: Mover[];
  items: Load[];
  delivered: number;
  total: number;
  score: number;
  folded: boolean;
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
  return value !== null && typeof value === 'object' && !Array.isArray(value) && Object.entries(value as Record<string, unknown>).every(([key, best]) => /^[1-8]:(coop|versus):[1-8]$/.test(key) && best !== null && typeof best === 'object'
    && 'ticks' in best && typeof best.ticks === 'number' && Number.isInteger(best.ticks) && best.ticks > 0
    && 'medal' in best && ['gold', 'silver', 'bronze'].includes(String(best.medal))
    && 'challenge' in best && typeof best.challenge === 'boolean');
}
const FIELD: Rect = { x: 0, y: 0, w: 20, h: 14, tag: 'field' };
const RADIUS = .27;
const WALK = 4.5 / 60;
const still: Point = { x: 0, y: 0 };
const fixedWalls = new WeakMap<Stage, Body[]>();
function walls(stage: Stage) {
  let result = fixedWalls.get(stage);
  if (!result) {
    result = stage.walls.map(bodyOf);
    fixedWalls.set(stage, result);
  }
  return result;
}
function clear(body: Body, stage: Stage, arena: Arena, except = -1) {
  if (!inside(body, FIELD) || walls(stage).some(wall => overlaps(body, wall)))
    return false;
  if (!arena.folded && stage.fold && overlaps(body, bodyOf(stage.fold)))
    return false;
  return !arena.items.some(item => item.id !== except && !item.delivered && overlaps(body, item));
}
function person(p: Point): Body { return { ...p, w: RADIUS * 2, h: RADIUS * 2, angle: 0 }; }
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
function makeArena(team: 0 | 1, players: readonly PlayerInfo[], stage: Stage, crewScale: number, spawnOffset: number): Arena {
  const items = stage.items.slice(0, Math.min(8, 3 + Math.floor(crewScale / 2) + (stage.id >= 5 ? 1 : 0))).map((load, id) => {
    const { w, h } = FURNITURE[load.kind];
    return { ...load, id, w, h, z: 0, vx: 0, vy: 0, vz: 0, delivered: false, holders: [] };
  });
  return { team, events: [], movers: players.map((p, i) => makeMover(p, stage, i+spawnOffset, false)), items, delivered: 0, total: items.length, score: 0, folded: false, medal: null, challengeMet: true, finishTick: null, startingCrew: players.length, bestTicks: null, impacts: 0, lastImpactTick: -12 };
}
export function initLift(players: readonly PlayerInfo[], settings: LiftSettings, teams: boolean, previous: unknown, seed = 0): LiftState {
  const stage = getStage(settings.stage);
  const sides = [players.filter(p => p.team === 0), players.filter(p => p.team === 1)];
  const versus = teams && sides.every(side => side.length > 0);
  const offset = (seed >>> 0) % stage.spawns.length;
  const arenas = versus ? ([0, 1] as const).map(team => makeArena(team, sides[team] ?? [], stage, Math.max(...sides.map(s => s.length)), offset))
    : [makeArena(0, players, stage, players.length, offset)];
  const mode = versus ? 'versus' : 'coop';
  const record = validCrewSave(previous) ? previous.records : validLiftRecord(previous) ? previous : {};
  for (const arena of arenas) arena.bestTicks = record[[stage.id,mode,arena.startingCrew].join(':')]?.ticks ?? null;
  return { stage: stage.id, mode, remaining: stage.seconds, tick: 0, arenas, over: false, previous: record };
}
function detach(mover: Mover, arena: Arena) {
  if (mover.holding === null)
    return;
  const item = arena.items[mover.holding];
  if (item)
    item.holders = item.holders.filter(id => id !== mover.id);
  mover.holding = null;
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
  if (item.holders.length || item.z > 0 || item.delivered)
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
    if (stage.id === 4 && item.kind === 'chiller' && arena.items.some(i => i.kind === 'crate' && !i.delivered))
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
    if (item.delivered || item.z > 1.4 || (stage.id === 6 && item.kind === 'piano' && arena.items.some(i => i.kind === 'table' && !i.delivered)))
      continue;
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
  const handle=gripPoint(item,mover);
  detach(mover,arena);
  if ((supported==='carried' || supported==='dolly') && (carryMode(arena,item)==='floor' || carryMode(arena,item)==='waiting')) {
    signal(arena,tick,'land',item,mover.id,item.id);
  }
  signal(arena,tick,'release',handle,mover.id,item.id,handle.end);
}
function act(mover: Mover, arena: Arena, stage: Stage, pressed: number, tick: number) {
  const item = mover.holding === null ? undefined : arena.items[mover.holding];
  if (pressed & (1 << BUTTON.FACE_BOTTOM)) {
    if (item) {
      releaseGrip(mover,item,arena,tick);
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
        const next = transport(item, stage, arena, item.id, mover.id, tick);
        if (next) {
          item.x = next.x;
          item.y = next.y;
          item.vx = 0;
          item.vy = 0;
        }
      }
      deliverOrTransfer(item, stage, arena, tick);
    }
    else {
      const target = nearest(mover, arena, stage);
      const touched=target ?? arena.items.find(i=>!i.delivered && distanceToBody(mover,i)<1.02);
      const handle=touched ? gripPoint(touched,mover) : {...mover,end:0 as const};
      signal(arena,tick,'reach',handle,mover.id,touched?.id??null,handle.end);
      if (!target) signal(arena,tick,'miss',handle,mover.id,touched?.id??null,handle.end);
      if (target) {
        signal(arena,tick,target.z>0 ? 'catch' : 'grip',handle,mover.id,target.id,handle.end,undefined,target.z>0 ? target.z : undefined);
        mover.holding = target.id;
        target.holders.push(mover.id);
        if (carryMode(arena,target)!=='waiting') signal(arena,tick,'lift',target,mover.id,target.id,handle.end);
        target.z = 0;
        target.vx = 0;
        target.vy = 0;
        target.vz = 0;
      }
    }
    return;
  }
  if (pressed & (1 << BUTTON.FACE_TOP) && item && !FURNITURE[item.kind].heavy) {
    const handle=gripPoint(item,mover);
    signal(arena,tick,'release',handle,mover.id,item.id,handle.end);
    detach(mover, arena);
    item.vx = Math.cos(mover.angle) * .16;
    item.vy = Math.sin(mover.angle) * .16;
    item.vz = .14;
    item.z = .05;
    signal(arena,tick,'throw',item,mover.id,item.id);
    if (stage.id === 3)
      arena.challengeMet = false;
    return;
  }
  if (pressed & (1 << BUTTON.FACE_RIGHT) && !item) {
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
// A catch can place a mover partly inside a load's footprint. After release, allow an
// outward step through that existing overlap while keeping walls and other loads solid.
function walkClear(from: Point, to: Point, stage: Stage, arena: Arena) {
  const next = person(to);
  if (!inside(next,FIELD) || walls(stage).some(w=>overlaps(next,w))
    || stage.fold && !arena.folded && overlaps(next,bodyOf(stage.fold))) return false;
  const prior=person(from);
  return arena.items.every(item=>{
    if (item.delivered || !overlaps(next,item)) return true;
    if (!overlaps(prior,item)) return false;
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
function impact(arena: Arena, tick: number, item: Load, contact: Point & {end: GripEnd}) {
  const last=eventsOf(arena).findLast(e=>e.kind==='impact' && e.item===item.id);
  if (!last || tick-last.tick>=12) signal(arena,tick,'impact',contact,null,item.id,contact.end);
  if (tick - arena.lastImpactTick >= 12) {
    arena.impacts++;
    arena.lastImpactTick = tick;
  }
}
function blocker(body: Body, stage: Stage, arena: Arena, except: number) {
  return walls(stage).find(w=>overlaps(body,w))
    ?? (stage.fold && !arena.folded && overlaps(body,bodyOf(stage.fold)) ? bodyOf(stage.fold) : undefined)
    ?? arena.items.find(i=>i.id!==except && !i.delivered && overlaps(body,i));
}
function moveHeld(item: Load, arena: Arena, stage: Stage, inputs: StepInputs, tick: number) {
  const holders = arena.movers.filter(m => m.holding === item.id);
  const connected = arena.movers.filter(m => m.connected).length;
  if (!holders.length || (FURNITURE[item.kind].heavy && holders.length < 2 && connected > 1)) {
    item.vx=0;
    item.vy=0;
    return;
  }
  let x = 0, y = 0, spin = 0;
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
    if (buttons & (1 << BUTTON.FACE_RIGHT))
      spin += .032;
    if (buttons & (1 << BUTTON.FACE_LEFT))
      spin -= .032;
  }
  const speed = (FURNITURE[item.kind].heavy ? (holders.length === 1 ? .52 : .80) : .90) * WALK / holders.length;
  const dx = x * speed, dy = y * speed;
  spin = Math.max(-.055, Math.min(.055, spin));
  let contact: (Point & {end: GripEnd}) | undefined;
  const attempt = (tx: number, ty: number, rotation: number): boolean => {
    if (!tx && !ty && !rotation)
      return true;
    const next = { ...item, x: item.x + tx, y: item.y + ty, angle: item.angle + rotation };
    if (!clear(next, stage, arena, item.id)) {
      contact ??= impactPoint(next,blocker(next,stage,arena,item.id));
      return false;
    }
    const c = Math.cos(rotation), s = Math.sin(rotation);
    const positions = holders.map(m => ({ x: next.x + (m.x - item.x) * c - (m.y - item.y) * s, y: next.y + (m.x - item.x) * s + (m.y - item.y) * c }));
    const blocked = positions.find(p=>!clear(person(p),stage,arena,item.id));
    if (blocked) {
      contact ??= impactPoint(next,undefined,blocked);
      return false;
    }
    holders.forEach((m, i) => { const p = positions[i]; if (p) {
      m.x = p.x;
      m.y = p.y;
    } });
    item.x = next.x;
    item.y = next.y;
    item.angle = next.angle;
    return true;
  };
  item.vx = 0;
  item.vy = 0;
  if (!attempt(dx, dy, spin)) {
    impact(arena,tick,item,contact ?? {...item,end:0});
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
  if (item.vx || item.vy || item.z) {
    const next = { ...item, x: item.x + item.vx, y: item.y + item.vy };
    if (clear(next, stage, arena, item.id)) {
      item.x = next.x;
      item.y = next.y;
    }
    else {
      impact(arena,tick,item,impactPoint(next,blocker(next,stage,arena,item.id)));
      item.vx = 0;
      item.vy = 0;
    }
    if (item.z > 0) {
      item.vz -= .009;
      item.z = Math.max(0, item.z + item.vz);
      if (!item.z) signal(arena,tick,'land',item,null,item.id);
    }
    if (!item.z) {
      const drag = stage.wet && pointInside(item, stage.wet) && FURNITURE[item.kind].rolls ? .985 : .85;
      item.vx *= drag;
      item.vy *= drag;
      if (Math.hypot(item.vx, item.vy) < .003) {
        item.vx = 0;
        item.vy = 0;
      }
    }
  }
  deliverOrTransfer(item, stage, arena, tick);
}
function stepArena(old: Arena, stage: Stage, inputs: StepInputs, tick: number): Arena {
  if (old.finishTick !== null)
    return old;
  const hasInput = old.movers.some(mover => {
    if (mover.connected === inputs.disconnected.includes(mover.id))
      return true;
    const frame = inputs.frames.get(mover.id);
    return frame && mover.connected && (frame.pressed || frame.held || axis(inputs, mover) !== still);
  });
  if (tick > 1 && !hasInput && !old.items.some(item => item.z || item.vx || item.vy))
    return old;
  const arena = { ...old, movers: old.movers.map(m => ({ ...m })), items: old.items.map(i => ({ ...i, holders: [...i.holders] })) };
  for (const mover of arena.movers) {
    mover.connected = !inputs.disconnected.includes(mover.id);
    if (!mover.connected) {
      if (mover.holding !== null) {
        const item = arena.items[mover.holding];
        if (item) {
          const prior=old.items[item.id];
          releaseGrip(mover,item,arena,tick,prior ? carryMode(old,prior) : carryMode(arena,item));
          item.vx = 0;
          item.vy = 0;
        }
      }
      continue;
    }
    const pressed = inputs.frames.get(mover.id)?.pressed ?? 0;
    if (pressed)
      act(mover, arena, stage, pressed, tick);
    freeWalk(mover, axis(inputs, mover), arena, stage);
  }
  for (const item of arena.items) {
    if (item.delivered)
      continue;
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
    if (stage.wet && FURNITURE[item.kind].rolls && pointInside(item, stage.wet))
      arena.challengeMet = false;
  }
  for (const mover of arena.movers) {
    const held = mover.holding === null ? undefined : arena.items[mover.holding];
    let hint: string;
    if (held) {
      if (FURNITURE[held.kind].heavy && held.holders.length < 2 && arena.movers.filter(m => m.connected).length > 1) {
        hint = 'Partner grips the opposite end';
      }
      else if (inside(held, stage.truck))
        hint = 'Drop to deliver';
      else if (stage.lift && inside(held, stage.lift.entry))
        hint = 'Drop to send down the lift';
      else
        hint = FURNITURE[held.kind].heavy ? 'Move together · hold turn to pivot' : 'Carry to lorry · throw or drop';
    }
    else if (liftPair(stage, mover))
      hint = 'Use lift to change landing';
    else if (stage.fold && !arena.folded && distanceToBody(mover, bodyOf(stage.fold)) < 1.2)
      hint = 'Use to fold the stall';
    else {
      const near = nearest(mover, arena, stage);
      hint = near ? 'Grip ' + FURNITURE[near.kind].name : 'Grip a load · deliver to the lorry';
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
  const stage = getStage(state.stage), tick = state.tick + 1;
  const arenas = state.arenas.map(a => stepArena(a, stage, inputs, tick));
  const remaining = Math.max(0, stage.seconds - Math.floor(tick / 60));
  // Give both teams the full finishing tick. Teams crossing together share first place.
  const over = remaining === 0 || arenas.some(a => a.finishTick !== null);
  return { ...state, tick, remaining, arenas, over };
}
export function leaveLift(state: LiftState, id: string): LiftState {
  return {...state,...(state.crew ? {crew:state.crew.filter(p=>p.id!==id)} : {}),arenas:state.arenas.map(old=>{
    const leaving=old.movers.find(m=>m.id===id);
    if (!leaving) return old;
    const arena={...old,movers:old.movers.filter(m=>m.id!==id),items:[...old.items]};
    if (leaving.holding!==null) {
      const original=old.items[leaving.holding];
      if (original) {
        const item={...original,holders:[...original.holders],vx:0,vy:0};
        arena.items[item.id]=item;
        releaseGrip({...leaving},item,arena,state.tick,carryMode(old,original));
      }
    }
    return arena;
  })};
}
export function joinLift(state: LiftState, player: PlayerInfo): LiftState {
  if (state.arenas.some(a => a.movers.some(m => m.id === player.id)))
    return state;
  const mover = makeMover(player, getStage(state.stage), state.arenas.find(a=>state.mode==='coop' || a.team===(player.team ?? 0))?.movers.length ?? 0, state.tick > 0);
  const taken = state.arenas.flatMap(a=>a.movers.map(m=>m.characterIndex ?? m.seat-1));
  mover.characterIndex = taken.includes(player.seat-1) ? CREW.findIndex((_,i)=>!taken.includes(i)) : player.seat-1;
  return { ...state, ...(state.crew ? {crew:[...state.crew,makePick(mover)].sort((a,b)=>a.seat-b.seat)} : {}),
    arenas: state.arenas.map(a => (state.mode === 'coop' || a.team === (player.team ?? 0)) ? { ...a, movers: [...a.movers, mover] } : a) };
}
export function liftProgress(state: LiftState): LiftRecord {
  let record = state.previous;
  for (const a of state.arenas) {
    if (a.finishTick === null || !a.medal)
      continue;
    const key = [state.stage, state.mode, a.startingCrew].join(':'), old = record[key];
    const best = old && old.ticks <= a.finishTick ? old : { ticks: a.finishTick, medal: a.medal, challenge: false };
    const challenge = (old?.challenge ?? false) || a.challengeMet;
    if (best !== old || best.challenge !== challenge)
      record = { ...record, [key]: { ...best, challenge } };
  }
  return record;
}
