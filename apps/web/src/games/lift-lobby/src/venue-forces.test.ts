import { BUTTON,createTick,type PlayerInfo } from '@kaki/platform/kit';
import { expect,it } from 'vitest';
import { roofControl,roofFlight } from './stairs';
import { receivingMat } from './balcony';
import { floorHeight,intersects,obstacles } from './volume';
import { initLift,advanceLift } from './rules';
import { getStage,STAGES } from './stages';
import { exposedToForce,forcePhase,forceSpeed,venueForce } from './venue-forces';

const roster:PlayerInfo[]=Array.from({length:8},(_,i)=>({
  id:'p'+String(i+1),seat:i+1,name:'Mover '+String(i+1),team:([0,0,1,1,2,2,3,3] as const)[i]??0,colour:'seat-1',
}));
const idle=createTick();
it.each(STAGES)('$name has a warned, avoidable, working force with a quiet interval',stage=>{
  const site=venueForce(stage),start=site.warning-site.offset;
  const at={x:site.x+site.dx*.18,y:site.y+site.dy*.18,z:0};
  const outside={x:at.x-site.dy*(site.width/2+.12),y:at.y+site.dx*(site.width/2+.12)};
  expect(exposedToForce(site,at)).toBe(true);
  expect(exposedToForce(site,{...at,z:2.4})).toBe(false);
  expect(exposedToForce(site,outside)).toBe(false);
  expect(forcePhase(site,start-1).state).toBe('warning');
  expect(forceSpeed(site,start-1,at)).toBe(0);
  expect(forceSpeed(site,start,at)).toBeGreaterThan(0);
  expect(forceSpeed(site,start,outside)).toBe(0);
  expect(forcePhase(site,start+site.active).state).toBe('idle');
  let game=initLift(roster,{stage:stage.id},true,{});
  const active=game.arenas[0]?.movers[0];
  const other=game.arenas[1]?.movers[0];
  if(!active || !other)throw Error('Missing racers');
  Object.assign(active,at);Object.assign(other,outside);
  game.tick=start-1;
  game=advanceLift(game,idle);
  const mover=game.arenas[0]?.movers[0];
  if(!mover)throw Error('Missing mover');
  expect((mover.x-at.x)*site.dx+(mover.y-at.y)*site.dy).toBeGreaterThan(.01);
  expect(game.arenas[1]?.movers[0]).toMatchObject(outside);
});

it.each([2,5,7,8,9])('a complete idle-controller cycle pushes an exposed mover off the edge on job %i',stage=>{
  const site=venueForce(getStage(stage));
  let game=initLift(roster.slice(0,1),{stage},false,{});
  const mover=game.arenas[0]?.movers[0];
  if(!mover)throw Error('Missing mover');
  Object.assign(mover,{x:site.x+.20*site.dx,y:site.y+.20*site.dy,z:0});
  let fell=false,recovered=false;
  for(let tick=0;tick<site.period;tick++) {
    game=advanceLift(game,idle);
    const m=game.arenas[0]?.movers[0];
    if(m?.fall && (m.z??0)<-.2) fell=true;
    if(fell && m && !m.fall && (m.z??0)>=0) recovered=true;
  }
  expect({fell,recovered}).toEqual({fell:true,recovered:true});
});

it('the scenery head physically slides a two-grip load and both carriers into a drop while three rival crews keep playing',()=>{
  const stage=8;
  let game=initLift(roster,{stage},true,{});
  const arena=game.arenas[0],left=arena?.movers[0],right=arena?.movers[1];
  const load=arena?.items.find(i=>i.kind==='sofa');
  if(!arena||!load||!left||!right)throw Error('Missing furniture and carriers');
  Object.assign(load,{x:-2.48,y:9.5,angle:Math.PI/2,z:0});
  Object.assign(left,{x:load.x,y:load.y-load.w/2-.28,z:0});
  Object.assign(right,{x:load.x,y:load.y+load.w/2+.28,z:0});
  game=advanceLift(game,createTick({frames:new Map([left.id,right.id].map(id=>[id,{seq:0,axes:[0,0,0,0],pressed:1<<BUTTON.FACE_BOTTOM,held:0,released:0,age:0}]))}));
  expect(game.arenas[0]?.items[load.id]?.holders).toHaveLength(2);
  let shoved=false,fell=false;
  for(let n=0;n<155;n++) {
    game=advanceLift(game,idle);
    const a=game.arenas[0],item=a?.items[load.id];
    if(item && item.x<load.x-.15 && item.holders.length===2 && a.movers.every(m=>m.x<load.x-.15)) shoved=true;
    if(item?.fall && !item.holders.length && a?.movers.every(m=>m.holding===null)) fell=true;
  }
  expect({shoved,fell}).toEqual({shoved:true,fell:true});
  for(const a of game.arenas.slice(1)) expect(a.movers.every(m=>!m.fall && m.holding===null)).toBe(true);
});

it('roof service pauses forces in its own race arena and restores them at expiry',()=>{
  const stage=2,site=venueForce(getStage(stage));
  let game=initLift(roster,{stage},true,{});
  const point={x:site.x+.2*site.dx,y:site.y+.2*site.dy,z:0};
  const stop=site.warning-site.offset+2;
  const first=game.arenas[0],second=game.arenas[1];
  if(!first?.movers[0]||!second?.movers[0]) throw Error('Missing two competitors');
  first.forceReliefUntil=stop;
  Object.assign(first.movers[0],point);Object.assign(second.movers[0],point);
  game.tick=stop-2;
  game=advanceLift(game,idle);
  expect(game.arenas[0]?.movers[0]).toMatchObject(point);
  expect(game.arenas[1]?.movers[0]?.y).toBeLessThan(point.y);
  game=advanceLift(game,idle);
  expect(game.arenas[0]?.movers[0]?.y).toBeLessThan(point.y);
});

it('an idle mover at the roof switch gets the use hint again exactly when the relief expires',()=>{
  const stage=getStage(2),floor=roofFlight(stage);
  let game=initLift(roster.slice(0,1),{stage:2},false,{});
  const arena=game.arenas[0],mover=arena?.movers[0];
  if(!floor || !arena || !mover)throw Error('Missing roof switch');
  Object.assign(mover,roofControl(floor));
  game=advanceLift(game,createTick({frames:new Map([[mover.id,{seq:0,axes:[0,0,0,0],pressed:1<<BUTTON.FACE_RIGHT,held:0,released:0,age:0}]])}));
  const expiry=game.arenas[0]?.forceReliefUntil;
  if(expiry===undefined)throw Error('Roof switch did not activate');
  expect(game.arenas[0]?.movers[0]?.hint).toContain('hazard paused');
  game.tick=expiry-2;
  game=advanceLift(game,idle);
  expect(game.arenas[0]?.movers[0]?.hint).toContain('hazard paused');
  game=advanceLift(game,idle);
  expect(game.arenas[0]?.movers[0]?.hint).toBe('Use to '+floor.task);
});

it('keeps the service-yard spray on clear ground beside the washer stair and receiving mat',()=>{
  const job=getStage(10),wash=venueForce(job);
  const lane={x:wash.x+wash.dx*wash.length/2,y:wash.y+wash.dy*wash.length/2,
    angle:Math.atan2(wash.dy,wash.dx),w:wash.length,h:wash.width,z:0};
  expect(obstacles(job).some(body=>intersects(lane,body))).toBe(false);
  for(const along of [0,.5,1]) for(const side of [-.5,0,.5]) {
    expect(floorHeight({x:wash.x+wash.dx*along*wash.length-wash.dy*side*wash.width,
      y:wash.y+wash.dy*along*wash.length+wash.dx*side*wash.width},job)).toBe(0);
  }
  expect(exposedToForce(wash,receivingMat)).toBe(false);
});
