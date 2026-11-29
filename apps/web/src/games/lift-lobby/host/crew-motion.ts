import type { Mover } from '../src/types';

/** Old replays contain seats only. The seat badge always remains independent. */
export function crewIndex(mover: Pick<Mover,'seat'> & {characterIndex?:number}): number {
  const index=mover.characterIndex??mover.seat-1;
  return Number.isInteger(index) && index>=0 && index<8 ? index : 0;
}

type Hand = readonly [forward:number,side:number,height:number];
interface Pose { ready:readonly [Hand,Hand]; cheers:readonly [Hand,Hand]; beats:number }
// Coordinates use the actor's forward and side axes in metres above the floor.
// Ready poses reference the modelled work gear; cheers have an individual cadence.
const poses:readonly Pose[]=[
  {ready:[[.16,.13,.95],[.18,.12,.92]],cheers:[[.22,.074,1.18],[.22,.074,1.18]],beats:2}, // otter rubs palms and claps
  {ready:[[.08,.31,.76],[.18,.16,1.18]],cheers:[[.07,.61,1.26],[.07,.61,1.26]],beats:1}, // hornbill checks radio, spreads wings
  {ready:[[.19,.12,.75],[.20,.15,.79]],cheers:[[.23,.11,1.04],[.14,.34,1.37]],beats:1}, // pangolin checks tape, raises a fist
  {ready:[[.08,.30,.70],[.18,.21,1.38]],cheers:[[.12,.33,.88],[.12,.38,1.41]],beats:3}, // cat washes cheek and waves
  {ready:[[.17,.18,.90],[.21,.13,.83]],cheers:[[.23,.23,1.35],[.11,.43,.86]],beats:2}, // macaque opens satchel and pumps an arm
  {ready:[[.13,.22,.75],[.13,.22,.75]],cheers:[[.03,.42,1.22],[.03,.42,1.22]],beats:2}, // boar hooks belt and flexes elbows
  {ready:[[.24,.12,.94],[.19,.13,.96]],cheers:[[.23,.42,1.27],[.16,.25,.96]],beats:3}, // myna checks tally and conducts
  {ready:[[.10,.23,.71],[.19,.10,1.06]],cheers:[[.15,.11,1.05],[.26,.28,1.45]],beats:1}, // monitor checks sling and points ahead
];

export function crewGesture(index:number, side:number, age:number, celebrating:boolean) {
  const pose=poses[index]??poses[0];
  if(!pose) throw new Error('Missing Shift House crew poses');
  const duration=celebrating?33:52;
  const phase=Math.max(0,Math.min(1,age/duration));
  const envelope=Math.min(1,phase*5,(1-phase)*5);
  const pulse=(1-Math.cos(Math.PI*2*phase*(celebrating?pose.beats:1)))/2;
  const hand=(celebrating?pose.cheers:pose.ready)[side<0?0:1];
  return {forward:hand[0],side:hand[1]*side,height:hand[2],weight:envelope*(.58+.42*pulse)};
}
