import * as haloModule from './restore-halo';
import { floorTagPiece, floorTags, floorTagLayout } from './floor-tags';
import { stationLabel } from '../src/rules/route';
import { transformedCanvas } from './text-canvas.fixture';
/* eslint-disable @typescript-eslint/no-empty-function -- Instrumented Node renderer stubs. */
import { expect, it, vi, afterEach } from 'vitest';
import { displayName } from './text';
import { kitchenFit } from './content-bounds';
import { PLAQUE_Y, drawPlaque, twistHasPlaque } from './panels';
import { plaqueDepth } from './plaque-depth';
import { Container } from 'pixi.js';
import { createTargetHighlights, targetRect, targetPlaque, targetPixels, targetSegment, targetDepth, TARGET_FRAME, TARGET_RESTORE_BAND, TARGET_TEXT_DEPTH, RESTORE_OUTLINE_WIDTH } from './target-highlight';
import { TILE, DEPTH, projectX, projectY, type View } from './model';
import { COUNTER_FRONT_HEIGHT, counterDepth, cookDepth } from './cook-drawing';
import { versusProjectY } from './versus-model';
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { LEVELS, ARENAS, FULL_KITCHEN } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { PRESS_SCALE } from '../../../packages/ui/src/motion-tokens';
import { space } from '../../../packages/ui/src/scale';
import { THEMES } from '../../../packages/ui/src/themes';
import { ON_COLOUR, PLAYER_COLOURS } from '../../../packages/ui/src/colour';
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
  class Texture{canvas:unknown;source={update(){metrics.writes++;}};static from(canvas:unknown){const texture=new Texture();texture.canvas=canvas;return texture;}destroy(){} }
  return {Container,Sprite,Texture};
});
afterEach(()=>vi.unstubAllGlobals());
function setup(levels?:readonly View['level'][]){
  const canvases:{width:number;height:number;pixels:number[][];clips:number[][];images:Uint8ClampedArray[]}[]=[];
  const ctx={rect(){},clip(){},fillRect(){metrics.writes++;},fillText(){},measureText(){return {width:10};},font:'',fillStyle:'',beginPath(){},roundRect(){metrics.writes++;},stroke(){},strokeStyle:'',lineWidth:0,getImageData(_x:number,_y:number,w:number,h:number){const data=new Uint8ClampedArray(w*h*4);data.set([255,255,255,255],(5*w+55)*4);data.set([255,255,255,255],(8*w+20)*4);return {data};},createImageData(w:number,h:number){return {data:new Uint8ClampedArray(w*h*4)};},putImageData(){metrics.writes++;}};
  vi.stubGlobal('document',{createElement:()=>{const canvas={width:0,height:0,pixels:[] as number[][],clips:[] as number[][],images:[] as Uint8ClampedArray[],getContext:()=>transformedCanvas({...ctx,putImageData(image:{data:Uint8ClampedArray}){metrics.writes++;canvas.images.push(image.data.slice());},rect(x:number,y:number,w:number,h:number){canvas.clips.push([x,y,w,h]);},fillRect(x:number,y:number,w:number,h:number){metrics.writes++;canvas.pixels.push([x,y,w,h]);}})};canvases.push(canvas);return canvas;}});
  const state=tabaoRush.init(1,[{id:'a',name:'A',seat:1,colour:'seat-1'},{id:'b',name:'B',seat:2,colour:'seat-2'}],{},EMPTY_SETUP);
  const view=tabaoRush.publicView(state) as View;
  const tile=view.level.tiles.findIndex(t=>t.kind==='station'&&!!t.ingredient);
  return {view:{...view,cooks:view.cooks.map(c=>({...c,targetTile:tile})),tick:0},tile,canvases,highlights:createTargetHighlights(new Container(),levels??[view.level],undefined,(level,tile)=>{
    const cell=level.tiles[tile];return cell?.kind==='station'&&!!cell.ingredient;
  })};
}
it('uses the own plaque fill rect and an inside 8 px frame in either camera (TR-021)',()=>{
  for(const versus of [false,true]){
    const rect=targetRect(12,11,6,0,versus),outer=targetRect(12,11,6,7,versus);
    expect(rect).toEqual(outer);expect(rect.x).toBe(projectX(1,11));
    expect(rect.y).toBeCloseTo((versus?versusProjectY:projectY)(1,6)+68);
    expect(rect.width).toBe(TILE);expect(rect.height).toBe(space[34]);expect(TARGET_FRAME).toBe(space[8]);
    expect(TILE*DEPTH).toBe(103.92);
  }
});
it('assigns inner lanes by seat, uses seat colours even in versus and pools eight frames and eight glyph sprites (TR-021, PERF-023)',()=>{
  const {view,highlights}=setup();highlights.update({...view,versus:true,cooks:[required(view.cooks[1]),required(view.cooks[0])] },true);
  expect(highlights.sprites).toHaveLength(8);expect(highlights.textSprites).toHaveLength(8);expect(highlights.spriteCount).toBe(16);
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
  const plaque=targetPlaque(view.level,tile),actual=targetRect(tile,view.level.width,view.level.height,lane,versus,undefined,plaque??null);
  expect(sprite.position.x-sprite.pivot.x).toBeCloseTo(actual.x);
  expect(sprite.position.y-sprite.pivot.y).toBeCloseTo(actual.y);
  const count=required(highlights.observations[index]).count;
  expect(sprite.texture).toBe(highlights.variants[highlights.heights.indexOf(plaque?.height??0)]?.[count-1]?.[lane]);
  expect(rect.width).toBe(TILE);
}
it('draws seat frames above plaque fill, below prepared word ink and above south counters (rims above own counter), below south cooks in both cameras (TR-021)',()=>{
  for(const versus of [false,true]){
    const {view,tile,highlights}=setup();highlights.update({...view,versus},true);
    for(let i=0;i<2;i++){
      assertDrawing(highlights,i,tile,view,i,versus);
      const sprite=required(highlights.sprites[i]);expect(sprite.tint).toBe(PLAYER_COLOURS[i]?.colour);
      const row=Math.floor(tile/view.level.width),height=view.level.height;
      const shift=versus?versusProjectY(0,height)-projectY(0,height):0;
      expect(sprite.zIndex).toBe(targetDepth(row,height,shift,!!targetPlaque(view.level,tile)));
      expect(sprite.zIndex).toBeGreaterThan(plaqueDepth(row,height,shift));
      expect(sprite.zIndex).toBeGreaterThan(counterDepth(row+1,height)+shift*10);
      expect(required(highlights.textSprites[i]).zIndex).toBe(sprite.zIndex+TARGET_TEXT_DEPTH);
      expect(required(highlights.textSprites[i]).zIndex).toBeGreaterThan(sprite.zIndex);
      expect(sprite.zIndex).toBeLessThan(cookDepth(projectY(row+1.5,height)+shift,0));
    }
    const counter=view.level.tiles.findIndex(t=>t.kind==='counter');
    highlights.update({...view,versus,cooks:view.cooks.map(c=>({...c,targetTile:counter}))},true);
    assertDrawing(highlights,0,counter,view,0,versus);
    const row=Math.floor(counter/view.level.width),height=view.level.height;
    const shift=versus?versusProjectY(0,height)-projectY(0,height):0;
    expect(highlights.sprites[0]?.zIndex).toBe(targetDepth(row,height,shift,!!targetPlaque(view.level,counter)));
    expect(highlights.sprites[0]?.zIndex).toBeGreaterThan(counterDepth(row+(targetPlaque(view.level,counter)?1:0),height)+shift*10);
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

it('confines every shared frame pixel to its own plaque in both cameras (TR-021, TR-036)',()=>{
  for(const level of LEVELS.map(compileLevel))for(const [tile] of level.tiles.entries()){
    const plaque=targetPlaque(level,tile);if(!plaque)continue;
    for(const versus of [false,true])for(let lane=0;lane<8;lane++){
      const rect=targetRect(tile,level.width,level.height,lane,versus,undefined,plaque);
      const points=targetPixels(lane,8,plaque);
      expect(points.every(p=>p.x>0&&p.x<rect.width&&p.y>plaque.top&&p.y<plaque.top+rect.height)).toBe(true);
    }
  }
});
for(const count of [1,2,3,8])it(`splits perimeter equally in seat order for ${String(count)} cooks (TR-021)`,()=>{
  for(const height of [34,55,47,48,49,94,96,98]){
    const inset=TARGET_FRAME/2,w=TILE-2*inset,h=height-2*inset,perimeter=2*(w+h);
    const lengths=Array.from({length:count},()=>0);
    for(let i=0;i<perimeter;i++){
      const x=i<w?inset+i+.5:i<w+h?TILE-inset:i<2*w+h?inset+2*w+h-i-.5:inset;
      const y=i<w?inset:i<w+h?inset+i-w+.5:i<2*w+h?height-inset:inset+perimeter-i-.5;
      const lane=targetSegment(x,y,height,count);expect(lane).toBe(Math.floor((i+.5)/perimeter*count));lengths[lane]=(lengths[lane]??0)+1;
    }
    expect(Math.max(...lengths)-Math.min(...lengths)).toBeLessThanOrEqual(1);
    const pixels=Array.from({length:count},(_,lane)=>targetPixels(lane,count,{top:0,height}).length);
    const mean=pixels.reduce((a,b)=>a+b,0)/count;
    process.stdout.write('Seat pixels '+JSON.stringify({height,count,pixels,maxDeviation:Math.max(...pixels.map(n=>Math.abs(n-mean)/mean))})+'\n');
    expect(pixels.every(n=>Math.abs(n-mean)<=mean*.1)).toBe(true);
  }
  const {view,tile,highlights}=setup(),base=required(view.cooks[0]);
  const players=PLAYER_COLOURS.slice(0,count).map(p=>({...required(view.players[0]),id:String(p.seat),seat:p.seat}));
  highlights.update({...view,players,cooks:players.map(p=>({...base,id:p.id,targetTile:tile})).reverse()},true);
  expect(highlights.observations.slice(0,count).map(o=>o.lane)).toEqual(players.map((_,i)=>count-1-i));
  expect(highlights.observations.slice(0,count).map(o=>o.colour)).toEqual(PLAYER_COLOURS.slice(0,count).map(p=>p.colour).reverse());
  expect(highlights.textSprites.filter(s=>s.visible)).toHaveLength(1);
  const plaque=targetPlaque(view.level,tile);expect(plaque).toBeDefined();
  for(let i=0;i<count;i++){
    const canvas=(required(highlights.sprites[i]).texture as unknown as {canvas:{pixels:number[][]}}).canvas;
    expect(canvas.pixels).toEqual(targetPixels(count-1-i,count,plaque).map(p=>[p.x-.5,p.y-.5-(plaque?.top??0),1,1]));
  }
});
it('uses only P top-surface rim on an unlabelled counter (TR-021, TR-033)',()=>{
  const {view,highlights}=setup(),tile=view.level.tiles.findIndex((t,i)=>t.kind==='counter'&&!targetPlaque(view.level,i));
  expect(tile).toBeGreaterThanOrEqual(0);highlights.update({...view,cooks:view.cooks.map(c=>({...c,targetTile:tile}))},true);
  expect(highlights.observations[0]).toMatchObject({tile,plaque:false,count:2});
  expect(highlights.textSprites.every(s=>!s.visible)).toBe(true);
  const canvas=(required(highlights.sprites[0]).texture as unknown as {canvas:{pixels:number[][]}}).canvas;
  expect(canvas.pixels).toEqual(targetPixels(0,2).map(p=>[p.x-.5,p.y-.5-Math.floor(-COUNTER_FRONT_HEIGHT),1,1]));
  const points=targetPixels(0,1);expect(points.length).toBeGreaterThan(0);
  expect(Math.min(...points.map(p=>p.y))).toBeGreaterThan(-COUNTER_FRONT_HEIGHT);
  expect(Math.max(...points.map(p=>p.y))).toBeLessThan(-COUNTER_FRONT_HEIGHT+TILE*DEPTH);
  expect(required(highlights.sprites[0]).zIndex).toBe(targetDepth(Math.floor(tile/view.level.width),view.level.height,0,false));
});
it('measures prepared texture bytes and pooled sprites before any update (PERF-024)',()=>{
  const {highlights,canvases}=setup([...LEVELS.map(compileLevel),TUTORIAL_LEVEL,...ARENAS.map(compileLevel)]);expect(highlights.textureBytes).toBeGreaterThan(0);expect(highlights.spriteCount).toBe(16);
  const bytes=highlights.textureBytes;highlights.render(0,true);expect(highlights.textureBytes).toBe(bytes);
  expect(bytes).toBe(canvases.reduce((n,c)=>n+c.width*c.height*4,0));
  if(process.env.KAKI_WRITE_EVIDENCE==='1')writeFileSync('uat/evidence/T-36/round8/costs.json',JSON.stringify({textureBytes:bytes,sprites:highlights.spriteCount,textures:canvases.length,scope:'All catalogue levels, tutorial and arenas prepared together; decoded RGBA, excludes GPU overhead'},null,2));
  process.stdout.write(JSON.stringify({textureBytes:bytes,sprites:highlights.spriteCount})+'\n');
});

it('keeps frame and restored word above a northern cook, below southern cooks and clear of neighbours (TR-021, TR-035, TR-036)',()=>{
  const {view,highlights}=setup(),tile=view.level.tiles.findIndex(t=>t.kind==='station'&&!!t.ingredient),row=Math.floor(tile/view.level.width);
  for(const versus of [false,true]){
    const project=versus?versusProjectY:projectY,shift=project(0,view.level.height)-projectY(0,view.level.height);
    highlights.update({...view,versus,cooks:[{...required(view.cooks[0]),targetTile:tile}]},true);
    const frame=required(highlights.sprites[0]),text=required(highlights.textSprites[0]);
    const northFeet=project(row,view.level.height)-COUNTER_FRONT_HEIGHT-.01;
    expect(frame.zIndex).toBeGreaterThan(cookDepth(northFeet,3));
    expect(text.zIndex).toBeGreaterThan(frame.zIndex);
    expect(text.zIndex).toBeLessThan(cookDepth(projectY(row+1.5,view.level.height)+shift,0));
    for(let lane=0;lane<8;lane++){
      const rect=targetRect(tile,view.level.width,view.level.height,lane,versus);
      expect(rect.y).toBeGreaterThan(northFeet);
      expect(rect.x).toBe(projectX(tile%view.level.width,view.level.width));
      expect(rect.x+rect.width).toBe(projectX(tile%view.level.width+1,view.level.width));
    }
  }
});
it('preserves glyph restoration throughout an exit (TR-021, PERF-001)',()=>{
  const {view,highlights,canvases}=setup(),text=required(highlights.textSprites[0]);
  highlights.update(view,true);expect(text.visible).toBe(true);
  const count=canvases.length;
  highlights.update({...view,tick:1,cooks:view.cooks.map(c=>({...c,targetTile:null}))},false);
  expect(text.visible).toBe(true);highlights.render(4,false);expect(text.visible).toBe(true);
  highlights.render(8,false);expect(text.visible).toBe(false);expect(canvases).toHaveLength(count);
});

it('uses the no-plaque frame and no restoration for tagged pantry at every stock value (PERF-001)',()=>{
  const level=required(ARENAS.map(compileLevel).find(l=>l.twists?.some(t=>t.kind==='shared-pantry')));
  const {view,highlights,canvases}=setup([level]),twist=required(level.twists?.find(t=>t.kind==='shared-pantry')),tile=required(twist.tiles?.[0]);
  const count=canvases.length;
  for(let stock=0;stock<=4;stock++){
    const before=metrics.writes;
    highlights.update({...view,level,tick:stock,pantry:{ingredient:stock,plates:stock,refillAt:0},cooks:[{...required(view.cooks[0]),targetTile:tile}]},true);
    expect(required(highlights.textSprites[0]).visible).toBe(false);
    expect(highlights.observations[0]).toMatchObject({plaque:false,tile});
    expect(required(highlights.sprites[0]).texture).toBe(highlights.variants[2]?.[0]?.[0]);
    expect(canvases).toHaveLength(count);
    if(stock===0)expect(metrics.writes).toBeGreaterThan(before);else expect(metrics.writes).toBe(before);
  }
});

it('uses P for hawker-wok-line pass counter 37, without a phantom frame or Sabo ink (TR-021)',()=>{
  const level=required(LEVELS.map(compileLevel).find(l=>l.id==='hawker-wok-line'));
  expect(level.tiles[37]?.kind).toBe('counter');expect(targetPlaque(level,37)).toBeUndefined();
  const {view,highlights}=setup([level]);
  highlights.update({...view,level,cooks:[{...required(view.cooks[0]),targetTile:37}]},true);
  expect(highlights.observations[0]).toMatchObject({plaque:false,tile:37});
  expect(required(highlights.sprites[0]).texture).toBe(highlights.variants[2]?.[0]?.[0]);
  expect(highlights.textSprites.every(s=>!s.visible)).toBe(true);
});
it('ties plaque rectangles and label origins to the panel layout (TR-021)',()=>{
  for(const level of [...LEVELS,...ARENAS].map(compileLevel))for(let tile=0;tile<level.tiles.length;tile++){
    const plaque=targetPlaque(level,tile);if(!plaque&&!floorTagPiece(level,tile))continue;
    const twist=level.twists?.find(t=>t.tiles?.includes(tile)&&twistHasPlaque(level,t.kind,true));
    {const name=tile===level.extinguisherTile?'Extinguisher':stationLabel(level,tile)||(twist?.kind==='shared-pantry'?displayName(twist.tiles?.indexOf(tile)===0?twist.ingredient??'':'plates'):twist?.kind==='gold-order'?'Gold order':twist?.kind==='trade-across'?'Throw across':'Sabo hatch');const rectangles:{top:number;height:number}[]=[];const ys:number[]=[];
      const context=(fit:number)=>transformedCanvas({font:'',fillRect(_x:number,y:number,_w:number,height:number){rectangles.push({top:y,height});},fillText(_word:string,_x:number,y:number){ys.push(y);},measureText(){return {width:10};}},fit);
      const ctx=context(kitchenFit(level.width,level.height,!!level.kitchenIds?.length).scale);
      drawPlaque(ctx,level,tile,name,PLAQUE_Y,!!level.kitchenIds?.length);
      if(floorTagPiece(level,tile)){
        const size=Math.ceil(34/kitchenFit(level.width,level.height,true).scale);
        expect(plaque).toBeUndefined();
        expect(rectangles).toHaveLength(floorTags(level,tile,size).length*2);
      }else expect(plaque).toEqual(rectangles[0]);
      ys.length=0;drawPlaque(context(kitchenFit(level.width,level.height,false).scale),level,tile,'Test',0);
      const size=Math.ceil(34/kitchenFit(level.width,level.height,false).scale);
      if(floorTagPiece(level,tile)){expect(ys).toHaveLength(floorTags(level,tile,size).length);if(ys.length)expect(ys[0]).toBe(floorTagLayout(level,tile,size).baseline-PLAQUE_Y);}
      else expect(ys[0]).toBe(34-13);}
  }
});
it('keeps baked restoration registered at scale 1 throughout enter and exit (TR-021)',()=>{
  expect(TARGET_RESTORE_BAND).toBeGreaterThanOrEqual(TARGET_FRAME+Math.ceil((1-PRESS_SCALE)*TILE/2));
  expect(TARGET_RESTORE_BAND).toBe(10);
  const {view,highlights,canvases}=setup();
  const clips=canvases.flatMap(c=>c.clips);expect(clips.length).toBeGreaterThan(0);
  for(const clip of clips)expect(Math.min(clip[2]??0,clip[3]??0)).toBeGreaterThanOrEqual(TARGET_RESTORE_BAND);
  const off={...view,cooks:view.cooks.map(c=>({...c,targetTile:null}))};
  highlights.update(off,true);highlights.update(view,false);
  for(let tick=0;tick<9;tick++){highlights.render(tick,false);expect(highlights.textSprites[0]?.scale.x).toBe(1);expect(highlights.textSprites[0]?.position).toEqual(highlights.sprites[0]?.position);}
  highlights.update({...off,tick:10},false);
  for(let tick=10;tick<17;tick++){highlights.render(tick,false);expect(highlights.textSprites[0]?.scale.x).toBe(1);}
});

it('keeps frame and rim pixels out of T-07 marker, cap and HUD windows (TR-021, TR-035)',()=>{
  const level=compileLevel(FULL_KITCHEN),tile=level.tiles.findIndex(t=>t.kind==='station'&&t.stationType==='chop');
  expect(tile).toBeGreaterThanOrEqual(0);
  const fit=kitchenFit(level.width,level.height),margins:Record<string,number>={},rawMargins:Record<string,number>={};
  const raster=spawnSync('python3',['-I','tools/t36/north-cap.py'],{encoding:'utf8'});expect(raster.status).toBe(0);
  const cap=JSON.parse(raster.stdout) as {x:number;y:number;opaque:string[]},opaque=new Set(cap.opaque);
  const cookX=projectX(tile%level.width+.5,level.width),feet=projectY(1.2,level.height);
  function hiddenByCap(p:{x:number;y:number}){
    const x=Math.floor((p.x-fit.x)/fit.scale-cookX-cap.x),y=Math.floor((p.y-fit.y)/fit.scale-feet-cap.y);
    // Four opaque source samples keep bilinear filtering inside the solid cap.
    return [0,1].every(dx=>[0,1].every(dy=>opaque.has(String(x+dx)+','+String(y+dy))));
  }
  const windows=[{name:'marker',scale:2/3,x:1017,y:81,width:5,height:3},{name:'cap',scale:2/3,x:1012,y:140,width:5,height:5},{name:'HUD borders',scale:1,x:1482,y:779,width:185,height:34},{name:'HUD crop',scale:1,x:1482,y:758,width:383,height:267}];
  for(const [kind,plaque] of [['frame',targetPlaque(level,tile)],['rim',undefined]] as const){
    const points=targetPixels(0,1,plaque).map(p=>({x:(projectX(tile%level.width,level.width)+p.x)*fit.scale+fit.x,y:(projectY(Math.floor(tile/level.width),level.height)+p.y)*fit.scale+fit.y}));
    const z=targetDepth(Math.floor(tile/level.width),level.height,0,!!plaque);
    expect(z).toBeLessThan(cookDepth(feet,0));
    const visible=points.filter(p=>!hiddenByCap(p));
    expect(visible.length).toBeGreaterThan(0);
    for(const w of windows){
      const distanceTo=(p:{x:number;y:number})=>Math.hypot(Math.max(w.x-p.x*w.scale,0,p.x*w.scale-(w.x+w.width)),Math.max(w.y-p.y*w.scale,0,p.y*w.scale-(w.y+w.height)));
      const distance=Math.min(...visible.map(distanceTo));
      rawMargins[kind+' '+w.name]=Math.min(...points.map(distanceTo));
      margins[kind+' '+w.name]=distance;
    }
  }
  process.stdout.write('T-07 pixel-centre margins (px): '+JSON.stringify({raw:rawMargins,visibleAfterOpaqueCap: margins})+'\n');
  for(const margin of Object.values(margins))expect(margin).toBeGreaterThan(0);
});

it('wires every prepared glyph raster to the plaque-fill round halo (TR-021)',()=>{
  const restore=vi.spyOn(haloModule,'restoreHalo');
  try{
    const {highlights,canvases}=setup();
    const rasters=canvases.filter(c=>c.clips.length>0);
    expect(rasters.length).toBeGreaterThan(0);
    expect(restore).toHaveBeenCalledTimes(rasters.length);
    expect(rasters.length).toBe(highlights.textures.length-highlights.variants.flat(2).length);
    const fill=[1,3,5].map(i=>parseInt(THEMES.console.chip.fill.slice(i,i+2),16));
    for(const [i,canvas] of rasters.entries()){
      expect(canvas.width).toBe(TILE);
      expect(highlights.heights).toContain(canvas.height);
      expect(restore.mock.calls[i]).toEqual([expect.any(Uint8ClampedArray),expect.any(Uint8ClampedArray),TILE,canvas.height,TARGET_RESTORE_BAND,RESTORE_OUTLINE_WIDTH/2,THEMES.console.chip.fill]);
      expect(canvas.images).toHaveLength(1);
      const image=required(canvas.images[0]);
      const pixel=(x:number,y:number)=>Array.from(image.slice((y*TILE+x)*4,(y*TILE+x)*4+4));
      expect(pixel(55,5)).toEqual([255,255,255,255]);
      for(const [dx,dy] of [[4,0],[-4,0],[0,4],[3,2]])expect(pixel(55+required(dx),5+required(dy))).toEqual([...fill,255]);
      expect(pixel(58,8)).toEqual([0,0,0,0]);
      expect(pixel(60,5)).toEqual([0,0,0,0]);
      // A seed 2 px inside the band edge: its halo stays in the band and the radius never crosses it.
      expect(pixel(20,8)).toEqual([255,255,255,255]);for(const x of [16,24])expect(pixel(x,8)).toEqual([...fill,255]);
      for(const y of [10,11,12])expect(pixel(20,y)).toEqual([0,0,0,0]);
      for(let y=TARGET_RESTORE_BAND;y<canvas.height-TARGET_RESTORE_BAND;y++)for(let x=TARGET_RESTORE_BAND;x<TILE-TARGET_RESTORE_BAND;x++)expect(image[(y*TILE+x)*4+3]).toBe(0);
    }
  }finally{restore.mockRestore();}
});

it('gives white restored ink AA contrast with its baked plaque-colour outline for all seats (TR-021)',()=>{
  const luminance=(hex:string)=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return (c[0]??0)*.2126+(c[1]??0)*.7152+(c[2]??0)*.0722;};
  const contrast=(a:string,b:string)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  const results=PLAYER_COLOURS.map(p=>({seat:p.seat,raw:contrast(ON_COLOUR,p.colour),outlined:contrast(ON_COLOUR,THEMES.console.chip.fill),outlineWidth:RESTORE_OUTLINE_WIDTH}));
  expect(RESTORE_OUTLINE_WIDTH).toBe(space[8]);
  for(const r of results)expect(r.outlined).toBeGreaterThanOrEqual(4.5);
  process.stdout.write('Restored ink contrast: '+JSON.stringify(results)+'\n');
});

it('ignores fresh pantry objects when ingredient and plate counts are unchanged (PERF-001)',()=>{
  const {view,highlights}=setup();
  highlights.update({...view,pantry:{ingredient:2,plates:3,refillAt:0}},true);const writes=metrics.writes;
  highlights.update({...view,tick:1,pantry:{ingredient:2,plates:3,refillAt:60}},true);
  expect(metrics.writes).toBe(writes);
});

