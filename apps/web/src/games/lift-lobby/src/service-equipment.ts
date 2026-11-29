import { onRoofFlight, roofFlight, roofControl } from './stairs';
import { pointInside } from './geometry';
import type { Arena, Load } from './rules';
import type { Point, Stage } from './stages';

// The rollers run through the open studio/gallery door toward the skybridge.
export const printBelt = { x:-3, y:-9.95, w:8.0, h:1.30, tag:'print-dispatch' };
export const printControl = { x:-2.95, y:-8.28 };
export const drainControl = { x:9.90, y:9.15 };

export function equipmentActive(arena: Arena, tick: number): boolean {
  return tick < (arena.equipmentUntil ?? 0);
}

function rooftopControl(stage:Stage,mover:Point & {z?:number}) {
  const roof=roofFlight(stage);
  if(!roof) return;
  const pad=roofControl(roof);
  if(Math.abs((mover.z??0)-pad.z)<.16 && Math.hypot(mover.x-pad.x,mover.y-pad.y)<.90) return roof;
  return undefined;
}

export function equipmentHint(stage: Stage, mover: Point, arena: Arena, tick: number) {
  const roof=rooftopControl(stage,mover);
  if(roof) return tick < (arena.forceReliefUntil??0) ? roof.stamp+' · hazard paused' : 'Use to '+roof.task;
  if(onRoofFlight(mover,stage)) return 'Climb to level 3 · pause the hazard for 20s';
  const control=stage.id===5 ? printControl : stage.id===7 ? drainControl : undefined;
  if (!control || Math.hypot(mover.x-control.x,mover.y-control.y)>1.15) return;
  if (stage.id===5) return equipmentActive(arena,tick) ? 'Dispatch rollers running' : 'Use to send parcels on the rollers';
  return equipmentActive(arena,tick) ? 'Apron drained · cross now' : 'Use to drain the wet apron';
}

export function runEquipment(stage: Stage, mover: Point, arena: Arena, tick: number) {
  const roof=rooftopControl(stage,mover);
  if(roof) {
    arena.skillStamp=roof.stamp;
    if(tick >= (arena.forceReliefUntil??0)) arena.forceReliefUntil=tick+20*60;
    return true;
  }
  if ((stage.id!==5 && stage.id!==7) || !equipmentHint(stage,mover,arena,tick)) return false;
  if (!equipmentActive(arena,tick)) arena.equipmentUntil=tick+(stage.id===5 ? 8 : 12)*60;
  return true;
}

export function dispatching(item: Load, stage: Stage, arena: Arena, tick: number) {
  return stage.id===5 && equipmentActive(arena,tick) && (item.kind==='box' || item.kind==='crate') &&
    !item.delivered && !item.holders.length && !item.lowering && item.z<.08 && !item.vz && pointInside(item,printBelt);
}
