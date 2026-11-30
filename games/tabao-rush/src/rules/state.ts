import type { LevelSelection } from '../level-select';
import type { BotPlan } from './bots';
import type { Tutorial } from './tutorial';
import type { CookPick } from './cook-picker';
import type { Kitchen, OrderEvent } from './orders';
import type { ColourToken, PlayerInfo } from '@kaki/platform';
import type { Rejection, ServiceEvent } from './recipes';
import type { RngState } from '@kaki/sim-core';

/** Tile units; positive y is down the screen. All tuning is provisional for T-01. */
export const WALK_SPEED = 3;
/** Provisional dash tuning: one tile, at most once per second. */
export const DASH_DISTANCE = 1;
export const DASH_COOLDOWN = 60;
export const STICK_DEAD_ZONE = 0.12;
export const COOK_RADIUS = 0.2;
export const ALLOWED_OVERLAP = 0.04;
export const MIN_SEPARATION = COOK_RADIUS * 2 - ALLOWED_OVERLAP;
export const SOFT_SEPARATION = 0.46;
export const SOFT_PUSH = 0.008;
export const STATION_REACH = 0.85;

export type Tile =
  | { readonly kind: 'floor' }
  | { readonly kind: 'wall' }
  | { readonly kind: 'counter'; readonly label?: string }
  | { readonly kind: 'station'; readonly stationId: string; readonly ingredient?: string; /** Display-only full-width tutorial plaque; guarded by ring clearance. */ readonly isolatedCrateLabel?: boolean; readonly kitchen?: string; readonly container?: Container; readonly stationType?: StationType; readonly stock?: number; readonly facing?: Facing };

export interface Level {
  /** Optional clearance beside neighbouring tutorial labels (TR-055). */
  readonly labelInset?: number;
  readonly insetCrateLabels?: boolean;
  readonly venue?: 'kopitiam' | 'hawker centre' | 'pasar malam' | 'zi char';
  readonly id: string;
  readonly name?: string;
  /** Authored twists; the trolley path is shared by rules and rendering. */
  readonly twists?: readonly { readonly kind: string; readonly ingredient?: string; readonly tiles?: readonly number[]; readonly path?: readonly number[] }[];
  readonly kitchenIds?: readonly string[];
  /** T-06 level hooks; omitted means first introduced dish and the default round. */
  readonly allowedDishes?: readonly string[];
  readonly roundSeconds?: number;
  readonly soloThresholds?: readonly [number, number, number];
  readonly width: number;
  readonly height: number;
  /** Row-major static data. Station behaviour belongs to T-03. */
  readonly tiles: readonly Tile[];
  readonly firesEnabled?: boolean;
  readonly extinguisherTile?: number;
  readonly fireNeighbours?: Readonly<Record<number, readonly number[]>>;
  readonly spawns: readonly { readonly x: number; readonly y: number; readonly kitchen?: string; readonly facing?: Facing }[];
}

/** Clockwise, starting east. Facing retains an 8-degree margin beyond sector edges (D-072). */
export type Facing = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Private, serialisable movement intent and contact history (TR-020/TR-022).
 * Actual velocity/facing are published; stick aim remains authoritative only. */
export interface Traffic {
  /** Last held step ended clearly shorter than its attempted walk displacement. */
  readonly lastStepBlocked?: boolean;
  readonly blocked: number;
  readonly x: number;
  readonly y: number;
  readonly aim?: Facing;
  readonly intentX?: number;
  readonly intentY?: number;
}

export interface Cook {
  /** Private deterministic movement history; omitted from publicView. */
  readonly traffic?: Traffic;
  readonly dashReadyAt?: number;
  readonly kitchen?: string;
  readonly id: string;
  readonly x: number;
  readonly y: number;
  /** Actual displacement velocity in tiles/second, including collision slides. */
  readonly vx: number;
  readonly vy: number;
  readonly facing: Facing;
  /** Row-major faced counter/station tile, or null. The highlight and later act share this. */
  readonly targetTile: number | null;
}

export interface Participant {
  readonly bot?: boolean;
  /** Original bot badge number when a phone has claimed its simulation seat. */
  readonly botSeat?: number;
  readonly team?: NonNullable<PlayerInfo['team']>;
  readonly id: string;
  readonly seat: number;
  readonly name: string;
  readonly colour: ColourToken;
  readonly joinedMidGame: boolean;
  /** Mid-round joiners spectate; there is only one scaffold round. */
  readonly spectating: boolean;
}

export interface Point { readonly x: number; readonly y: number }
export type ItemLocation =
  | { readonly kind: 'held'; readonly cook: string }
  | { readonly kind: 'counter'; readonly tile: number }
  | { readonly kind: 'floor'; readonly tile: number }
  | { readonly kind: 'flight'; readonly start: Point; readonly end: Point;
      readonly rest: { readonly kind: 'counter' | 'floor'; readonly tile: number };
      readonly hop?: { readonly start: Point; readonly end: Point; readonly duration: number };
      readonly startStep: number; readonly duration: number; readonly thrower: string };

/** Processing replaces kind in place, preserving identity and ingredient; carrying relocates. */
export type Process = StationType | 'mix' | 'spread';
export type Container = 'plate' | 'bowl' | 'cup';
export interface Food {
  readonly id: number;
  readonly ingredient?: string;
  readonly kind: Item['kind'];
  readonly processes?: readonly Process[];
}

export interface Item {
  readonly id: number;
  readonly kind: 'raw' | 'chopped' | 'cooked' | 'burnt' | 'dirty-plate' | 'plate' | 'dish' | 'extinguisher';
  readonly ingredient?: string;
  /** Ordered completed processes; omitted on older/fixture items means no recorded steps. */
  readonly processes?: readonly Process[];
  readonly container?: Container;
  readonly cup?: Item;
  readonly contents?: readonly Food[];
  readonly place: ItemLocation;
}

export interface TabaoState {
  readonly versus?: boolean;
  readonly pantry?: { readonly ingredient: number; readonly plates: number; readonly refillAt: number; readonly plateRefillAt: number };
  readonly gold?: { readonly dish: string | null; readonly nextAt: number };
  readonly saboEvents?: readonly { readonly step: number; readonly sink: number; readonly tile: number; readonly type: 'launched' | 'landed' }[];
  readonly sabo?: readonly { readonly item: Item; readonly sink: number; readonly start: Point; readonly end: Point; readonly startStep: number; readonly due: number }[];
  readonly trolley?: { readonly index: number; readonly tile: number; readonly direction?: 1 | -1; readonly blockedSince?: number };
  readonly stationHints?: boolean;
  readonly roundLevelId?: string | undefined;
  readonly teamSize?: number;
  readonly botTrade?: Readonly<Record<string, { readonly ingredient: string; readonly tile: number }>>;
  readonly botKitchenCrates?: Readonly<Record<string, Readonly<Record<string, number>>>>;
  readonly botCrates?: Readonly<Record<string, number>>;
  readonly botBridge?: { readonly cook: string; readonly until: number; readonly entered?: boolean } | undefined;
  readonly botBuilt?: readonly number[];
  readonly botServed?: Readonly<Record<string, number>>;
  readonly botJobs?: Readonly<Record<number, { readonly order: number; readonly dish: string; readonly portion?: number; readonly auxiliary?: boolean }>>;
  readonly botParking?: readonly number[];
  readonly botPlans?: Readonly<Record<string, BotPlan>>;
  readonly phase?: 'pick' | 'tutorial' | 'play' | 'level-select' | 'level-back';
  readonly selection?: LevelSelection;
  readonly progress?: Readonly<Record<string, number>>;
  readonly tutorial?: Tutorial;
  readonly picks?: readonly CookPick[];
  readonly pickRevision?: number;
  readonly festivalUnlocked?: boolean;
  readonly pickLeader?: string | null;
  readonly pickSteps?: number;
  readonly kitchens?: readonly Kitchen[];
  readonly orderEvents?: readonly OrderEvent[];
  readonly returns?: readonly { readonly due: number; readonly tile: number; readonly item: Item }[];
  readonly serviceEvents?: readonly ServiceEvent[];
  readonly fireSpreadClock?: number;
  readonly stations?: Readonly<Record<number, Station>>;
  readonly inventory: Inventory;
  /** Monotonic issuance count (crates plus initial equipment) and next item identity. */
  readonly nextItemId: number;
  readonly rng: RngState;
  readonly level: Level;
  readonly players: readonly Participant[];
  readonly cooks: readonly Cook[];
  readonly tick: number;
  /** Fixed round endpoint, in simulation steps. */
  readonly endTick: number;
}

export function participant(player: PlayerInfo, tick: number): Participant {
  return {
    ...(player.team === undefined ? {} : { team: player.team }),
    id: player.id,
    seat: player.seat,
    name: player.name,
    colour: player.colour,
    joinedMidGame: tick > 0,
    spectating: tick > 0,
  };
}

/** Location indexes are authoritative; flattening is only for publication and inspection. */
export interface Inventory {
  readonly held: Readonly<Record<string, Item | undefined>>;
  readonly counters: Readonly<Record<number, Item | undefined>>;
  readonly floor: Readonly<Record<number, readonly Item[] | undefined>>;
  readonly flights: readonly Item[];
  readonly floorCount: number;
  readonly reserved: Readonly<Record<number, number | undefined>>;
}

export function items(state: TabaoState): readonly Item[] {
  const all: Item[] = [];
  const { held, counters, floor, flights } = state.inventory;
  for (const item of Object.values(held)) if (item) all.push(item);
  for (const item of Object.values(counters)) if (item) all.push(item);
  for (const pile of Object.values(floor)) if (pile) for (const item of pile) all.push(item);
  for (const item of flights) all.push(item);
  if (state.returns) for (const entry of state.returns) all.push(entry.item);
  if (state.sabo) for (const entry of state.sabo) all.push(entry.item);
  if (state.stations) for (const station of Object.values(state.stations)) {
    if (station.content) all.push(station.content);
    if (station.supply) for (const item of station.supply) all.push(item);
  }
  return all.sort((a, b) => a.id - b.id);
}

export function inventory(entries: readonly Item[] = []): Inventory {
  const held: Record<string, Item> = {};
  const counters: Record<number, Item> = {};
  const floor: Record<number, Item[]> = {};
  const flights: Item[] = [];
  let floorCount = 0;
  const reserved: Record<number, number> = {};
  for (const item of entries) {
    const place = item.place;
    if (place.kind === 'held') held[place.cook] = item;
    else if (place.kind === 'counter') counters[place.tile] = item;
    else if (place.kind === 'floor') { (floor[place.tile] ??= []).push(item); floorCount++; }
    else { flights.push(item); reserved[place.rest.tile] = (reserved[place.rest.tile] ?? 0) + 1; }
  }
  return { held, counters, floor, flights, floorCount, reserved };
}

export type StationType = 'chop' | 'wok' | 'pot' | 'grill' | 'rice' | 'drinks' | 'plating' | 'sink' | 'bin' | 'serving' | 'dish-rack' | 'return-counter';
export interface Station {
  readonly kitchen?: string;
  readonly container?: Container;
  readonly supply?: readonly Item[];
  readonly rejection?: { readonly reason: Rejection; readonly until: number };
  readonly tile: number;
  readonly id: string;
  readonly type: StationType;
  readonly neighbours: readonly number[];
  readonly content: Item | null;
  readonly progress: number;
  readonly total: number;
  readonly doneAge: number;
  readonly burntAge: number;
  readonly warning: boolean;
  readonly fire: boolean;
  readonly fireAge: number;
  readonly extinguish: number;
  readonly workedAt: number;
  readonly worker?: number | null;
  readonly turned: boolean;
}
