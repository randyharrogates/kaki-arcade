import { describe, expect, it } from 'vitest';
import { districtFor } from './districts';
import { bodyOf, inside, overlaps, pointInside } from './geometry';
import { STAGES, type Point } from './stages';
import { insideStage, intersects, obstacles } from './volume';

const body=(p:Point,width:number)=>({...p,w:width,h:width,angle:0});
const key=(p:Point)=>String(p.x)+','+String(p.y);
const snap=(p:Point)=>({x:Math.round(p.x*2)/2,y:Math.round(p.y*2)/2});

describe.each(STAGES)('district route for job $id',stage=>{
  const district=districtFor(stage);
  const floor=stage.rooms.at(-1);
  if(!floor)throw Error('Missing loading floor');
  const solids=obstacles(stage);
  const clear=(p:Point,width:number)=>{
    const load=body(p,width);
    return insideStage(load,stage) && !solids.some(wall=>intersects(load,wall));
  };

  it('connects the actual spawn and all three stations with mover clearance',()=>{
    const start=stage.spawns[0];
    if(!start)throw Error('Missing crew spawn');
    const queue=[snap(start)],visited=new Set<string>();
    const destinations=[district.control,district.work,district.exit];
    const targets=new Set(destinations.map(p=>key(snap(p))));
    const wings=new Set(district.rooms);
    for(let index=0;index<queue.length && (targets.size || wings.size);index++){
      const p=queue[index];
      if(!p || visited.has(key(p)))continue;
      visited.add(key(p));
      // The adventure must be reachable through the main loading floor; no
      // shortcut across exterior scenery or the secret rooms is permitted.
      if(!(pointInside(p,floor)||district.rooms.some(r=>pointInside(p,r))) || !clear(p,.54))continue;
      targets.delete(key(p));
      for(const room of wings) if(inside(body(p,.54),room)) wings.delete(room);
      for(const [dx,dy] of [[.5,0],[-.5,0],[0,.5],[0,-.5]] as const) queue.push({x:p.x+dx,y:p.y+dy});
      if(stage.lift && inside(body(p,.54),stage.lift.entry)) {
        const {entry,exit}=stage.lift;
        queue.push(snap({x:p.x+exit.x-entry.x,y:p.y+exit.y-entry.y}));
      }
    }
    expect([...targets]).toEqual([]);
    expect([...wings].map(r=>r.name)).toEqual([]);
  });
  it('adds substantial floor and leaves the entire moving freight run clear',()=>{
    const area=district.rooms.reduce((sum,r)=>sum+r.w*r.h,0);
    const existingArea=stage.rooms.filter(r=>!district.rooms.includes(r)).reduce((sum,r)=>sum+r.w*r.h,0);
    expect(area).toBeGreaterThan(existingArea*.5);
    for(const r of district.rooms) {
      expect(stage.rooms.some(other=>other!==r && overlaps(bodyOf(r),bodyOf(other)))).toBe(false);
      expect(r.x>=stage.field.x && r.y>=stage.field.y && r.x+r.w<=stage.field.x+stage.field.w && r.y+r.h<=stage.field.y+stage.field.h).toBe(true);
    }
    for(let step=0;step<=100;step++){
      const t=step/100;
      const p={x:district.work.x+(district.exit.x-district.work.x)*t,y:district.work.y+(district.exit.y-district.work.y)*t};
      expect(clear(p,.9)).toBe(true);
    }
  });
});
