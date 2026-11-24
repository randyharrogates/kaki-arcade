/* eslint-disable @typescript-eslint/no-empty-function -- Instrumented Node renderer stubs. */
import { expect, it, vi, afterEach } from 'vitest';
import { Container } from 'pixi.js';
import { createTargetHighlights, targetRect, TARGET_PAD } from './target-highlight';
import { TILE, DEPTH, projectX, projectY, type View } from './model';
import { COUNTER_FRONT_HEIGHT, counterDepth, cookDepth, plaqueDepth } from './cook-drawing';
import { versusProjectY } from './versus-model';
import { LEVELS } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { VERSUS_PLAQUE_Y } from './panels';
import { labelOrigin } from './text';
import { tvType } from '../../../packages/ui/src/type';
import { space } from '../../../packages/ui/src/scale';
import { PLAYER_COLOURS } from '../../../packages/ui/src/colour';
import { required } from '../src/levels/journey.fixture';
import { EMPTY_SETUP } from '../../../packages/platform/src/game/settings';
import { tabaoRush } from '../src/rules/playing.fixture';
const metrics=vi.hoisted(()=>({writes:0}));
vi.mock('pixi.js',()=>{
  class Point{x=0;y=0;set(x:number,y=x){this.x=x;this.y=y;metrics.writes+=Number.isFinite(x+y)?1:0;}}
  class Container{addChild(){} }
  class Sprite{
    position=new Point();pivot=new Point();scale=new Point();
    private values:Record<string,unknown>={visible:false,alpha:1,zIndex:0,tint:'',texture:null};
    get visible(){return this.values.visible;}set visible(v:unknown){this.values.visible=v;metrics.writes++;}
    get alpha(){return this.values.alpha;}set alpha(v:unknown){this.values.alpha=v;metrics.writes++;}
    get zIndex(){return this.values.zIndex;}set zIndex(v:unknown){this.values.zIndex=v;metrics.writes++;}
    get tint(){return this.values.tint;}set tint(v:unknown){this.values.tint=v;metrics.writes++;}
    get texture(){return this.values.texture;}set texture(v:unknown){this.values.texture=v;metrics.writes++;}
    constructor(texture:unknown){this.texture=texture;}
  }
  class Texture{source={update(){metrics.writes++;}};static from(){return new Texture();}destroy(){} }
  return {Container,Sprite,Texture};
});
afterEach(()=>vi.unstubAllGlobals());
function setup(){
  const ctx={beginPath(){},roundRect(){metrics.writes++;},stroke(){},strokeStyle:'',lineWidth:0};
  vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>ctx})});
  const state=tabaoRush.init(1,[{id:'a',name:'A',seat:1,colour:'seat-1'},{id:'b',name:'B',seat:2,colour:'seat-2'}],{},EMPTY_SETUP);
  const view=tabaoRush.publicView(state) as View;
  const tile=view.level.tiles.findIndex(t=>t.kind==='station');
  return {view:{...view,cooks:view.cooks.map(c=>({...c,targetTile:tile})),tick:0},tile,highlights:createTargetHighlights(new Container())};
}
it('places the outline around the whole projected footprint in either camera; outward lanes stack inside the face (TR-021)',()=>{
  for(const versus of [false,true]){
    const rect=targetRect(12,11,6,0,versus),outer=targetRect(12,11,6,7,versus);
    expect(rect.x).toBe(projectX(1,11)-8);
    expect(rect.y).toBeCloseTo((versus?versusProjectY:projectY)(1,6)-COUNTER_FRONT_HEIGHT+space[5]/2);
    expect(rect.height).toBeCloseTo(COUNTER_FRONT_HEIGHT+108+8-2.5);expect(rect.width).toBe(136);expect(rect.radius).toBe(8);
    expect(outer.x).toBe(rect.x-35);expect(outer.y).toBe(rect.y+35);
    expect(outer.width).toBe(rect.width+70);expect(outer.height).toBe(rect.height);expect(outer.radius).toBe(43);
    expect(TARGET_PAD).toBeGreaterThanOrEqual(40);expect(TILE*DEPTH).toBe(103.92);
  }
});
it('assigns inner lanes by seat, uses seat colours even in versus and pools only eight sprites (TR-021, PERF-023)',()=>{
  const {view,highlights}=setup();highlights.update({...view,versus:true,cooks:[required(view.cooks[1]),required(view.cooks[0])] },true);
  expect(highlights.sprites).toHaveLength(8);expect(highlights.textures).toHaveLength(8);
  expect(highlights.observations[0]).toMatchObject({visible:true,lane:1,colour:PLAYER_COLOURS[1].colour});
  expect(highlights.observations[1]).toMatchObject({visible:true,lane:0,colour:PLAYER_COLOURS[0].colour});
});
it('does no texture or geometry writes for repeated publications or idle frames (PERF-001)',()=>{
  const {view,highlights}=setup();highlights.update(view,true);const writes=metrics.writes,geometry=highlights.geometryWrites;
  for(let i=0;i<100;i++){highlights.update({...view,tick:i},true);highlights.render(i,true);highlights.update({...view,tick:i},false);highlights.render(i,false);}
  expect(metrics.writes).toBe(writes);expect(highlights.geometryWrites).toBe(geometry);
});
it('enters and exits with bounded motion; reduced motion applies the final state instantly (TR-021)',()=>{
  const {view,highlights}=setup();highlights.update({...view,cooks:view.cooks.map(c=>({...c,targetTile:null}))},false);highlights.update(view,false);expect(highlights.sprites[0]?.alpha).toBe(0);expect(highlights.sprites[0]?.scale.x).toBe(0.97);
  highlights.render(9,false);expect(highlights.sprites[0]?.alpha).toBe(1);expect(highlights.sprites[0]?.scale.x).toBe(1);
  const off={...view,tick:10,cooks:view.cooks.map(c=>({...c,targetTile:null}))};
  highlights.update(off,false);expect(highlights.sprites[0]?.visible).toBe(true);
  highlights.render(17,false);expect(highlights.sprites[0]?.visible).toBe(false);
  highlights.update({...view,tick:18},true);expect(highlights.sprites[0]?.alpha).toBe(1);
  highlights.update({...off,tick:19},true);expect(highlights.sprites[0]?.visible).toBe(false);
});
it('moves immediately between stations and includes counters; excludes floor and null (TR-021, TR-023)',()=>{
  const {view,highlights}=setup();highlights.update(view,true);
  const station=view.level.tiles.findIndex((t,i)=>t.kind==='station'&&i!==view.cooks[0]?.targetTile);
  highlights.update({...view,cooks:view.cooks.map(c=>({...c,targetTile:station}))},false);
  expect(highlights.sprites[0]?.alpha).toBe(1);expect(highlights.sprites[0]?.scale.x).toBe(1);expect(highlights.observations[0]?.tile).toBe(station);
  assertDrawing(highlights,0,station,view,0,false);
  for(const kind of ['counter','floor']){
    const tile=view.level.tiles.findIndex(t=>t.kind===kind);highlights.update({...view,cooks:view.cooks.map(c=>({...c,targetTile:tile}))},true);
    expect(highlights.observations[0]?.visible).toBe(kind==='counter');
    if(kind==='counter')assertDrawing(highlights,0,tile,view,0,false);
  }
});

it('keeps eight simultaneous lanes distinct and reassigns after seat or target changes (TR-021)',()=>{
  const {view,tile,highlights}=setup(),base=required(view.cooks[0]);
  const players=PLAYER_COLOURS.map(p=>({...required(view.players[0]),id:String(p.seat),name:String(p.seat),seat:p.seat,colour:p.token}));
  const cooks=players.map(p=>({...base,id:p.id,targetTile:tile}));
  const shared={...view,players,cooks};highlights.update(shared,true);
  for(let i=0;i<8;i++){expect(highlights.observations[i]).toMatchObject({tile,visible:true,lane:i,colour:PLAYER_COLOURS[i]?.colour});}
  highlights.update({...shared,cooks:cooks.map((c,i)=>i===0?{...c,targetTile:null}:c)},true);
  expect(highlights.observations[1]?.lane).toBe(0);
  highlights.update({...shared,players:players.map((p,i)=>({...p,seat:8-i}))},true);
  expect(highlights.observations[0]).toMatchObject({lane:7,colour:PLAYER_COLOURS[7].colour});
  const writes=highlights.geometryWrites;highlights.update({...shared,level:{...shared.level}},true);
  expect(highlights.geometryWrites).toBe(writes+8);
});

function assertDrawing(highlights:ReturnType<typeof createTargetHighlights>,index:number,tile:number,view:View,lane:number,versus:boolean){
  const sprite=required(highlights.sprites[index]),rect=targetRect(tile,view.level.width,view.level.height,lane,versus);
  // The texture's stroked rectangle, transformed by the real pivot and position.
  expect(sprite.position.x-sprite.pivot.x+TARGET_PAD-8-lane*5).toBeCloseTo(rect.x);
  expect(sprite.position.y-sprite.pivot.y+TARGET_PAD+space[5]/2+lane*space[5]).toBeCloseTo(rect.y);
  expect(sprite.texture).toBe(highlights.textures[lane]);
}
it('draws actual lane textures and seat tints below plaques and above south counters, below south cooks in both cameras (TR-021)',()=>{
  for(const versus of [false,true]){
    const {view,tile,highlights}=setup();highlights.update({...view,versus},true);
    for(let i=0;i<2;i++){
      assertDrawing(highlights,i,tile,view,i,versus);
      const sprite=required(highlights.sprites[i]);expect(sprite.tint).toBe(PLAYER_COLOURS[i]?.colour);
      const row=Math.floor(tile/view.level.width),height=view.level.height;
      const shift=versus?versusProjectY(0,height)-projectY(0,height):0;
      expect(sprite.zIndex).toBe(plaqueDepth(row,height,shift)-0.01);
      expect(sprite.zIndex).toBeGreaterThan(counterDepth(row+1,height)+shift*10);
      expect(sprite.zIndex).toBeLessThan(cookDepth(projectY(row+1.5,height)+shift,0));
    }
    const counter=view.level.tiles.findIndex(t=>t.kind==='counter');
    highlights.update({...view,versus,cooks:view.cooks.map(c=>({...c,targetTile:counter}))},true);
    assertDrawing(highlights,0,counter,view,0,versus);
    const row=Math.floor(counter/view.level.width),height=view.level.height;
    const shift=versus?versusProjectY(0,height)-projectY(0,height):0;
    expect(highlights.sprites[0]?.zIndex).toBe(plaqueDepth(row,height,shift)-0.01);
    expect(highlights.sprites[0]?.zIndex).toBeGreaterThan(counterDepth(row+1,height)+shift*10);
    expect(highlights.sprites[0]?.zIndex).toBeLessThan(cookDepth(projectY(row+1.5,height)+shift,0));
  }
});
it('samples unfinished bounded transitions and preserves alpha and scale through interruptions (TR-021)',()=>{
  const {view,highlights}=setup(),sprite=required(highlights.sprites[0]);highlights.update({...view,cooks:view.cooks.map(c=>({...c,targetTile:null}))},false);highlights.update(view,false);
  let alpha=0,scale=0.97;
  for(let tick=1;tick<=8;tick++){
    highlights.render(tick,false);expect(sprite.alpha).toBeGreaterThan(alpha);expect(sprite.alpha).toBeLessThan(1);
    expect(sprite.scale.x).toBeGreaterThan(scale);expect(sprite.scale.x).toBeLessThan(1);
    alpha=sprite.alpha;scale=sprite.scale.x;
  }
  const off={...view,tick:8,cooks:view.cooks.map(c=>({...c,targetTile:null}))};
  highlights.update(off,false);expect(sprite.alpha).toBe(alpha);expect(sprite.scale.x).toBe(scale);
  highlights.render(10,false);expect(sprite.alpha).toBeGreaterThan(0);expect(sprite.alpha).toBeLessThan(alpha);
  expect(sprite.scale.x).toBeGreaterThanOrEqual(0.97);expect(sprite.scale.x).toBeLessThan(scale);
  alpha=sprite.alpha;scale=sprite.scale.x;
  highlights.update({...view,tick:10},false);expect(sprite.alpha).toBe(alpha);expect(sprite.scale.x).toBe(scale);
  highlights.render(11,false);expect(sprite.alpha).toBeGreaterThan(alpha);expect(sprite.alpha).toBeLessThanOrEqual(1);
  expect(sprite.scale.x).toBeGreaterThan(scale);expect(sprite.scale.x).toBeLessThanOrEqual(1);
  highlights.update({...off,tick:11},false);alpha=sprite.alpha;scale=sprite.scale.x;
  for(let tick=12;tick<=17;tick++){
    highlights.render(tick,false);expect(sprite.alpha).toBeGreaterThan(0);expect(sprite.alpha).toBeLessThan(alpha);
    expect(sprite.scale.x).toBeGreaterThanOrEqual(0.97);expect(sprite.scale.x).toBeLessThanOrEqual(scale);
    expect(sprite.alpha).toBeLessThanOrEqual(1);expect(sprite.scale.x).toBeLessThanOrEqual(1);
    alpha=sprite.alpha;scale=sprite.scale.x;
  }
  highlights.render(18,false);expect(sprite.visible).toBe(false);
});

for(const phase of ['enter','exit'] as const){
  it(`settles rings when ticks rewind during an ${phase} with the same level (TR-021)`,()=>{
    const {view,highlights}=setup(),sprite=required(highlights.sprites[0]);
    const off={...view,cooks:view.cooks.map(c=>({...c,targetTile:null}))};
    highlights.update(off,false);
    if(phase==='exit')highlights.update({...view,tick:10},true);
    highlights.update({...(phase==='enter'?view:off),tick:20},false);
    highlights.render(23,false);
    expect(sprite.alpha).toBeGreaterThan(0);expect(sprite.alpha).toBeLessThan(1);
    expect(sprite.scale.x).toBeGreaterThan(0.97);expect(sprite.scale.x).toBeLessThan(1);
    highlights.update({...view,tick:0},false);
    expect(sprite.visible).toBe(true);expect(sprite.alpha).toBe(1);expect(sprite.scale.x).toBe(1);
    const writes=metrics.writes;
    highlights.render(1,false);expect(metrics.writes).toBe(writes);
  });
}

it('keeps every inner stroke edge clear of labelled station and counter plaque text in both cameras (TR-021, TR-036)',()=>{
  const {view}=setup();
  const counter=view.level.tiles.findIndex(t=>t.kind==='counter');
  view.level={...view.level,tiles:view.level.tiles.map((t,i)=>i===counter?{...t,label:'Pass'}:t)};
  for(const level of [view.level,...LEVELS.map(compileLevel)])for(const [tile,target] of level.tiles.entries()){
    if(target.kind!=='station'&&!(target.kind==='counter'&&target.label))continue;
    view.level=level;
    // panels.drawPlaque uses the station origin for both station and counter plaques.
    const label=labelOrigin(view.level,tile,'station');
    for(const versus of [false,true])for(let lane=0;lane<8;lane++){
      const rect=targetRect(tile,view.level.width,view.level.height,lane,versus);
      const x=projectX(tile%view.level.width,view.level.width);
      const y=(versus?versusProjectY:projectY)(Math.floor(tile/view.level.width),view.level.height);
      const top=y+label.y-tvType.body;
      const bottom=y+label.y+space[8];
      const halfStroke=space[5]/2;
      // The text box clears each inner edge; its corners also clear the rounded arcs.
      expect(rect.x+halfStroke).toBeLessThan(x+label.x);
      expect(rect.x+rect.width-halfStroke).toBeGreaterThan(x+label.x+label.width);
      expect(rect.y+halfStroke).toBeLessThan(top);
      expect(rect.y+rect.height-halfStroke).toBeGreaterThan(bottom);
      const radius=rect.radius-halfStroke;
      for(const px of [x+label.x,x+label.x+label.width])for(const py of [top,bottom]){
        const cx=Math.max(rect.x+rect.radius,Math.min(px,rect.x+rect.width-rect.radius));
        const cy=Math.max(rect.y+rect.radius,Math.min(py,rect.y+rect.height-rect.radius));
        expect(Math.hypot(px-cx,py-cy)).toBeLessThan(radius);
      }
    }
  }
});

it('ties the conservative footprint baseline to station labelOrigin (TR-036)',()=>{
  const {view,tile}=setup(),label=labelOrigin(view.level,tile,'station');
  const rect=targetRect(tile,view.level.width,view.level.height,0);
  expect(rect.y+rect.height).toBeCloseTo(projectY(Math.floor(tile/view.level.width),view.level.height)+label.y+2*space[8]);
});
it('keeps all eight top strokes inside the face above a north cook at the counter (TR-021, TR-035)',()=>{
  for(const versus of [false,true]){
    const {view,highlights}=setup(),row=view.level.height-1,tile=row*view.level.width+2;
    const face=(versus?versusProjectY:projectY)(row,view.level.height)-COUNTER_FRONT_HEIGHT;
    const feet=face-0.01;
    const northCook={...required(view.cooks[0]),y:row-(COUNTER_FRONT_HEIGHT+0.01)/(TILE*DEPTH),targetTile:null};
    expect(Math.floor(northCook.y)).toBe(row-1);
    expect((versus?versusProjectY:projectY)(northCook.y,view.level.height)).toBeCloseTo(feet);
    view.level={...view.level,tiles:view.level.tiles.map((t,i)=>i===tile?required(view.level.tiles.find(t=>t.kind==='station')):t)};
    // Counter clips this cook at the face: all surviving pixels have y < face.
    expect(feet).toBeLessThan(face);
    for(let lane=0;lane<8;lane++){
      const rect=targetRect(tile,view.level.width,view.level.height,lane,versus);
      expect(rect.y-space[5]/2).toBeGreaterThanOrEqual(face);
      expect(rect.y-space[5]/2).toBeGreaterThan(feet);
    }
    highlights.update({...view,versus,cooks:[{...northCook,targetTile:tile}]},true);
    expect(required(highlights.sprites[0]).zIndex).toBeGreaterThan(cookDepth(feet,3));
  }
});
it('puts every lane 7 stroke overlapping either neighbouring word below its plaque (TR-021, TR-036)',()=>{
  const {view,highlights}=setup();
  view.level=required(LEVELS.map(compileLevel).find(l=>l.tiles.some((t,i)=>t.kind==='station'&&l.tiles[i-1]?.kind==='station'&&l.tiles[i+1]?.kind==='station')));
  for(const versus of [false,true]){
    const tile=view.level.tiles.findIndex((t,i)=>t.kind==='station'&&view.level.tiles[i-1]?.kind==='station'&&view.level.tiles[i+1]?.kind==='station');
    expect(tile).toBeGreaterThanOrEqual(0);
    const players=PLAYER_COLOURS.map(p=>({...required(view.players[0]),id:String(p.seat),seat:p.seat}));
    const cooks=players.map(p=>({...required(view.cooks[0]),id:p.id,targetTile:tile}));
    highlights.update({...view,versus,players,cooks},true);
    const rect=targetRect(tile,view.level.width,view.level.height,7,versus),row=Math.floor(tile/view.level.width);
    const shift=versus?versusProjectY(0,view.level.height)-projectY(0,view.level.height):0;
    for(const neighbour of [tile-1,tile+1]){
      const label=labelOrigin(view.level,neighbour,'station'),x=projectX(neighbour%view.level.width,view.level.width),y=(versus?versusProjectY:projectY)(row,view.level.height);
      let overlaps=0;
      // Signed distance to the actual rounded centreline, including all stroke pixels.
      for(let py=y+label.y-tvType.body;py<=y+label.y+space[8];py+=0.5)for(let px=x+label.x;px<=x+label.x+label.width;px+=0.5){
        const qx=Math.abs(px-(rect.x+rect.width/2))-(rect.width/2-rect.radius);
        const qy=Math.abs(py-(rect.y+rect.height/2))-(rect.height/2-rect.radius);
        const distance=Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-rect.radius;
        if(Math.abs(distance)<=space[5]/2){overlaps++;expect(required(highlights.sprites[7]).zIndex).toBeLessThan(plaqueDepth(row,view.level.height,shift));}
      }
      expect(overlaps).toBeGreaterThan(0);
    }
    // panels.ts pieces use local x 5..115 and baselines 21/42 (stock: 55).
    expect(rect.x+space[5]/2).toBeLessThan(projectX(tile%view.level.width,view.level.width)+space[5]);
    expect(rect.y+rect.height-space[5]/2).toBeGreaterThan((versus?versusProjectY:projectY)(row,view.level.height)+VERSUS_PLAQUE_Y+55+space[8]);
  }
});

it('encloses the versus twist pieces own text envelope separately from station labels (TR-021, TR-036)',()=>{
  const {view,tile}=setup(),row=Math.floor(tile/view.level.width);
  const x=projectX(tile%view.level.width,view.level.width),y=versusProjectY(row,view.level.height);
  for(let lane=0;lane<8;lane++){
    const rect=targetRect(tile,view.level.width,view.level.height,lane,true),half=space[5]/2;
    // panels.ts: fittedText at x=5, width=110, baselines 21/42 and stock 55.
    const left=x+space[5],right=x+TILE-space[5];
    const top=y+VERSUS_PLAQUE_Y,bottom=y+VERSUS_PLAQUE_Y+space[55]+space[8];
    expect(rect.x+half).toBeLessThan(left);expect(rect.x+rect.width-half).toBeGreaterThan(right);
    expect(rect.y+half).toBeLessThan(top);expect(rect.y+rect.height-half).toBeGreaterThan(bottom);
    for(const px of [left,right])for(const py of [top,bottom]){
      const cx=Math.max(rect.x+rect.radius,Math.min(px,rect.x+rect.width-rect.radius));
      const cy=Math.max(rect.y+rect.radius,Math.min(py,rect.y+rect.height-rect.radius));
      expect(Math.hypot(px-cx,py-cy)).toBeLessThan(rect.radius-half);
    }
  }
});
