import { describe, expect, it } from 'vitest';
import { tabaoRush, createRound } from '../src/rules/game';
import { TEAM_THEMES } from '../../../packages/ui/src/colour';
import { VersusModel, orderX, versusResultsModel } from './versus-model';
import { colourFor, tintFor, ViewModel } from './view-model';
import { sameDrawing } from './view-key';
import { saboPose, type View } from './model';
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
    expect(model.clock).toEqual({x:960,y:923,count:1});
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
  it('keeps kitchen order when the right team wins and exposes raw points and stars',()=>{
    const v=view();const standings=[{team:1,place:1,score:150,extras:{rawPoints:300,stars:2,cooks:2}},{team:0,place:2,score:100,extras:{rawPoints:100,stars:1,cooks:1}}];
    const result=versusResultsModel({...v,standings});expect(result.headline).toBe('Blue team wins!');
    expect(result.teams[1]).toMatchObject({score:150,raw:300,stars:2});
    expect(versusResultsModel(v).headline).toBe('Draw');
    expect(sameDrawing(v,{...v,standings})).toBe(false);
  });
  it('keeps pantry stock dirty only on changes and evaluates sabo arcs and reduced motion endpoints',()=>{
    const v=view(),model=new VersusModel();const stocked={...v,pantry:{ingredient:2,plates:1,refillAt:720}};
    model.update(stocked);expect(model.pieces.slice(0,2).map(p=>p.stock)).toEqual([2,1]);
    model.update(stocked);expect(model.pieces.slice(0,model.count).every(p=>!p.dirty)).toBe(true);
    const flight={item:{id:999,kind:'dirty-plate' as const,place:{kind:'counter' as const,tile:66}},sink:80,start:{x:6,y:4},end:{x:10,y:5},startStep:100,due:123};
    const out={x:0,y:0,height:0,release:0};
    expect(saboPose(flight,111.5,false,out)).toMatchObject({x:8,y:4.5,height:120});
    expect(saboPose(flight,101,true,out)).toMatchObject({x:10,y:5,height:0});
    expect(saboPose(flight,150,false,out)).toMatchObject({x:10,y:5,height:0});
  });
  it('preserves co-op score aggregation and order positions',()=>{
    const v=tabaoRush.publicView(tabaoRush.init(808,[{id:'a',name:'A',seat:1,colour:'seat-3'}],{}, {data:{},saved:null,teams:false})) as View;
    const model=new VersusModel();model.update(v);expect(model.visible).toBe(false);
    const coop=new ViewModel();coop.update(v);expect(coop.score).toBe(v.kitchens[0]?.score);
    expect(orderX(false,0,5)).toBe(55+5*191);
  });
});
