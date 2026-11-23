import { PULSE_SCALE } from '../../../packages/ui/src/motion-tokens';
import { TILE, DEPTH } from './model';
import { VERSUS_PLAQUE_Y } from './panels';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tabaoRush, createRound } from '../src/rules/game';
import { TEAM_THEMES } from '../../../packages/ui/src/colour';
import { WALL_Z, GOLD_BOX, POP_BOXES, VersusModel, orderX, hudPlacement, hatchPosition, kitchenTop, versusProjectY, VERSUS_CLOCK_WIDTH } from './versus-model';
import { colourFor, tintFor, ViewModel } from './view-model';
import { sameDrawing } from './view-key';
import { saboPose, transportTick, type View } from './model';
function view(arena='arena-1'):View {
  const players=[{id:'a',name:'A',seat:1,colour:'seat-3' as const,team:0 as const},{id:'b',name:'B',seat:2,colour:'seat-4' as const,team:1 as const}];
  const game=createRound({versus:true,levelId:arena});
  return game.publicView(game.init(808,players,{}, {data:{},saved:null,teams:true})) as View;
}
describe('versus TV (TR-052, TR-061, PLAT-025)',()=>{
  it('draws two kitchens, both order rows and corner scores with one central clock',()=>{
    const v=view(),model=new VersusModel();model.update(v);
    expect(model.teams.map(t=>t.kitchen)).toEqual(v.level.kitchenIds);
    expect(model.teams.map(t=>t.orders)).toEqual([1,1]);
    expect(model.teams.map(t=>[t.x,t.y])).toEqual([[55,55],[1488,55]]);
    expect(orderX(true,0,4)+144).toBeLessThan(871);
    expect(orderX(true,1,0)).toBeGreaterThan(1049);
    expect(orderX(true,1,4)+144).toBe(1865);
  });
  it('uses shared team names and colours for cooks, markers, trim and scores',()=>{
    const v=view(),model=new VersusModel();model.update(v);
    for(const [i,theme] of [TEAM_THEMES.red,TEAM_THEMES.blue].entries()){
      expect(model.teams[i]).toMatchObject({name:theme.label,colour:theme.colour});
      expect(colourFor(v,i)).toBe(theme.colour);expect(tintFor(colourFor(v,i))).toBe(Number.parseInt(theme.colour.slice(1),16));
    }
  });
  it.each([['arena-1',['shared-pantry','gold-order']],['arena-2',['trade-across']],['arena-3',['sabo','shared-pantry']]])('exposes the authored centre pieces for %s',(arena,kinds)=>{
    const model=new VersusModel();model.update(view(arena));
    expect([...new Set(model.pieces.slice(0,model.count).map(p=>p.kind))]).toEqual(kinds);
    expect(model.pieces.slice(0,model.count).every(p=>p.tile>=0)).toBe(true);
  });
  it('keeps kitchen order and raw points when ranking changes, and detects a same-tick team change',()=>{
    const v=view();const standings=[{team:1,place:1,score:150,extras:{rawPoints:300,stars:2,cooks:2}},{team:0,place:2,score:100,extras:{rawPoints:100,stars:1,cooks:1}}];
    const result=new VersusModel();result.update({...v,standings});
    expect(result.teams[1]).toMatchObject({score:150,raw:300,stars:2});
    expect(result.teams[0]?.kitchen).toBe(v.level.kitchenIds?.[0]);
    expect(sameDrawing(v,{...v})).toBe(true);
    const players=v.players.map(p=>({...p,team:p.team===0?1 as const:0 as const}));
    expect(sameDrawing(v,{...v,players})).toBe(false);
  });
  it('keeps pantry stock dirty only on changes and evaluates sabo arcs with the same published motion under reduced motion',()=>{
    const v=view(),model=new VersusModel();const stocked={...v,pantry:{ingredient:2,plates:1,refillAt:720}};
    model.update(stocked);expect(model.pieces.slice(0,2).map(p=>p.stock)).toEqual([2,1]);
    model.update(stocked);expect(model.pieces.slice(0,model.count).every(p=>!p.dirty)).toBe(true);
    const flight={item:{id:999,kind:'dirty-plate' as const,place:{kind:'counter' as const,tile:66}},sink:80,start:{x:6,y:4},end:{x:10,y:5},startStep:100,due:123};
    const out={x:0,y:0,height:0,release:0};
    expect(saboPose(flight,111.5,out)).toMatchObject({x:8,y:4.5,height:120});
    expect(saboPose(flight,transportTick(101,8,true),out)).toMatchObject({x:6+4/23,y:4+1/23});
    expect(saboPose(flight,150,out)).toMatchObject({x:10,y:5,height:0});
  });
  it('preserves co-op score aggregation and order positions',()=>{
    const v=tabaoRush.publicView(tabaoRush.init(808,[{id:'a',name:'A',seat:1,colour:'seat-3'}],{}, {data:{},saved:null,teams:false})) as View;
    const model=new VersusModel();model.update(v);expect(model.visible).toBe(false);
    const coop=new ViewModel();coop.update(v);expect(coop.score).toBe(v.kitchens[0]?.score);
    expect(orderX(false,0,5)).toBe(55+5*191);
  });
});

it.each(['arena-1','arena-2','arena-3'])('clears score chips and maps visible outer trim for %s',arena=>{
  const v=view(arena),height=v.level.height,model=new VersusModel();model.update(v);
  const frames=JSON.parse(readFileSync(new URL('../../../assets/src/tabao-rush/stations/ingredient-crate/frames.json',import.meta.url),'utf8')) as {anchor:[number,number]}[];
  expect(versusProjectY(0.5,height)-(frames[0]?.anchor[1] ?? Infinity)).toBeGreaterThan(144);
  expect(versusProjectY(0,height,WALL_Z)).toBeGreaterThan(144);
  expect(kitchenTop(height)).toBeGreaterThanOrEqual(55+89+(89*(PULSE_SCALE-1)/2)+13);
  expect(GOLD_BOX.x+GOLD_BOX.width/2).toBe(960);
  expect(POP_BOXES[0].x+POP_BOXES[1].x+POP_BOXES[0].width).toBe(1920);
  expect(VERSUS_PLAQUE_Y+55).toBeLessThanOrEqual(TILE*DEPTH);
  expect(GOLD_BOX.y+GOLD_BOX.height).toBeLessThan(kitchenTop(height));
  for(const box of POP_BOXES){expect(box.y+box.height).toBeLessThan(kitchenTop(height));expect(box.x).toBeGreaterThanOrEqual(453);expect(box.x+box.width).toBeLessThanOrEqual(1467);}
  for(const row of model.teams){
    expect(row.height).toBe(89);
    const out=model.trims[row.team];if(!out)throw new Error('Missing kitchen trim');
    expect(out).toEqual({x:row.team===0?60:1020,y:versusProjectY(height,height),width:840,height:13,colour:row.colour,depth:30001});
    expect(out.y+13).toBe(873);expect(881-out.y-out.height).toBe(8);expect(Number.isInteger(out.y)).toBe(true);
    expect(row.colour).toBe(TEAM_THEMES[row.team===0?'red':'blue'].colour);
  }
  for(const piece of model.pieces.slice(0,model.count)){
    expect(piece.depth).toBeCloseTo(versusProjectY(Math.floor(piece.tile/v.level.width)+1,v.level.height)*10+0.25);
    const plaque={x:piece.x,y:piece.y+VERSUS_PLAQUE_Y,width:TILE,height:55};
    const contentsBottom=piece.y+35,contentsGap=13;
    expect(plaque.y-contentsBottom).toBeGreaterThanOrEqual(contentsGap);
    expect(plaque.y+plaque.height).toBeLessThanOrEqual(piece.y+TILE*DEPTH);

  }
});
it('places the actual HUD boxes with 21 px clock gaps, hides co-op parts, preserves co-op layout and separates queue hatches',()=>{
  const widths=[224,178,233],box={x:0,y:0,width:0,height:0,visible:true};
  hudPlacement(true,0,widths,box);expect(box).toEqual({x:848,y:923,width:VERSUS_CLOCK_WIDTH,height:102,visible:true});
  expect(box.x-(orderX(true,0,4)+144)).toBe(21);
  expect(orderX(true,1,0)-(box.x+box.width)).toBe(21);
  for(const i of [1,2])expect(hudPlacement(true,i,widths,box).visible).toBe(false);
  for(const i of [0,1,2]){
    hudPlacement(false,i,widths,box);
    expect(box).toEqual({x:1865-widths.slice(i).reduce((a,b)=>a+b,0)-(2-i)*13,y:923,width:widths[i],height:102,visible:true});
  }
  const v=view(),left=hatchPosition(v,v.kitchens[0]?.id ?? '',{x:0,y:0}),right=hatchPosition(v,v.kitchens[1]?.id ?? '',{x:0,y:0});
  expect(left.x).toBeLessThan(960);expect(right.x).toBeGreaterThan(960);expect(left.y).toBe(right.y);
});
it('keeps pantry identity when twist tiles move',()=>{
  const v=view(),model=new VersusModel();
  const twists=(v.level.twists ?? []).map(t=>t.kind==='shared-pantry'?{...t,tiles:[37,22]}:t);
  model.update({...v,level:{...v.level,twists}});
  expect(model.pieces.slice(0,2).map(p=>[p.tile,p.index])).toEqual([[37,0],[22,1]]);
});
