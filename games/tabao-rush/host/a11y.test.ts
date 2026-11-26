import { afterEach, expect, it, vi } from 'vitest';
import { Container } from 'pixi.js';
import { plaqueDepth } from './cook-drawing';
import { cookFrame } from './cook-motion';
import { acceptanceBracket, acceptanceLane } from './acceptance-geometry';
import { projectX, projectY } from './model';
import { versusProjectY, teamTheme } from './versus-model';
import { PLAYER_COLOURS, SEAT_NUMERAL } from '../../../packages/ui/src/colour';
import { fontStack } from '../../../packages/ui/src/type';
import { createStationGlows } from './station-glow';
import { tabaoRush } from '../src';
import { FIRST_KITCHEN } from '../src/levels/catalogue';
import { loadLevel } from '../src/levels/loader';
import type { View } from './model';

vi.mock('pixi.js', () => {
  class Texture {
    constructor(readonly canvas: unknown) {}
    static from(canvas: unknown) { return new Texture(canvas); }
    source = { update() { /* No GPU in Node. */ } };
    destroy() { /* No GPU in Node. */ }
  }
  class Sprite {
    constructor(public texture: Texture) {}
    visible = false; tint = ''; zIndex = 0;
    position = { x: 0, y: 0, set(x: number, y: number) { this.x=x; this.y=y; } };
  }
  return { Rectangle: class { constructor(readonly x:number,readonly y:number,readonly width:number,readonly height:number) {} }, Texture, Sprite, Container: class { addChild() { /* No scene graph in this identity test. */ } } };
});
afterEach(() => { vi.unstubAllGlobals(); });
it('NFR-A11Y freezes authored cook frames while retaining normal loops and settling actions', () => {
  for (const loop of [true, false]) for (const sample of [0, 1.5, 7, 89]) {
    expect(cookFrame(sample, 8, loop, true)).toBe(0);
    expect(cookFrame(sample, 8, loop, false)).toBe(loop ? Math.floor(sample) % 8 : Math.min(7, Math.floor(sample)));
  }
});
it('NFR-A11Y paints distinct seat numerals and maps a sparse roster by seat rather than cook index', () => {
  const labels: string[] = [];
  const paint: {text:string;x:number;y:number;ink:string;font:string}[]=[];
  const discs: string[]=[];
  const ctx = new Proxy({ fillStyle: '', font:'', fill() { discs.push(this.fillStyle); }, fillText(text: string,x:number,y:number) { labels.push(text);paint.push({text,x,y,ink:this.fillStyle,font:this.font}); } }, {
    get(target, key) { return key in target ? Reflect.get(target, key) as unknown : () => { /* Canvas operations other than lettering are irrelevant here. */ }; },
  });
  vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
  const glows = createStationGlows(new Container(), 1);
  expect(labels).toEqual(Array.from({length:3},()=>['1','2','3','4','5','6','7','8']).flat());
  for (let index=0;index<paint.length;index++) {
    const lane=index%8,b=acceptanceLane(lane).badge;
    expect(paint[index]).toEqual({text:String(lane+1),x:b.x,y:b.y,ink:SEAT_NUMERAL,font:`bold ${String(b.fontSize)}px ${fontStack.body}`});
    expect(discs[index]).toBe(index<8?PLAYER_COLOURS[lane]?.colour:teamTheme(Math.floor(index/8)-1).colour);
  }
  const state = loadLevel(FIRST_KITCHEN, 707, [{ id: 'sparse', name: 'Seat eight', seat: 8, colour: 'seat-8' }]).state;
  if (!state) throw Error('Missing kitchen fixture');
  glows.update(tabaoRush.publicView(state) as View);
  expect(glows.sprites[0]?.[0]?.texture).toBe(glows.textures[7]);
  for (const versus of [false,true]) {
    let view=tabaoRush.publicView({...state,versus}) as View;
    const cook=view.cooks[0], station=view.stations[0];
    if (!cook||!station) throw Error('Missing cook/station');
    // A held ingredient makes at least one accepting station visible so placement runs.
    view={...view,items:[{id:999,kind:'raw',ingredient:'chicken',processes:[],place:{kind:'held',cook:cook.id}}]};
    const player=view.players[0];
    if(!player)throw Error('Missing player');
    for(const team of [0,1] as const) {
      view={...view,players:[{...player,team}]};
      glows.update(view);
      expect(glows.sprites[0]?.[0]?.texture).toBe(glows.textures[(team+1)*8+7]);
      for(const bracket of glows.brackets)if(bracket.visible)expect(bracket.texture).toBe(glows.bracketTextures[8+team]);
    }
    view={...view,players:[{...player,bot:true,seat:6}]};
    glows.update(view);
    expect(glows.sprites[0]?.[0]?.texture).toBe(glows.textures[5]);
    view={...view,players:[]}; // Roster-less fallback uses cook lane + 1.
    glows.update({...view,level:{...view.level}});
    expect(glows.sprites[0]?.[0]?.texture).toBe(glows.textures[0]);
    // Check all actual accepting station origins, including versus projection.
    const all=createStationGlows(new Container(),view.stations.length);
    all.update(view);
    let visible=0;
    for(let i=0;i<view.stations.length;i++) {
      const sprite=all.sprites[i]?.[0],target=view.stations[i];
      if(!sprite?.visible||!target)continue;
      visible++;
      expect(all.brackets[i]?.visible).toBe(true);
      expect(all.brackets[i]?.texture).toBe(all.bracketTextures[0]);
      expect(all.brackets[i]?.position).toMatchObject({x:sprite.position.x,y:sprite.position.y});
      expect(all.brackets[i]?.zIndex).toBeCloseTo(sprite.zIndex+0.1);
      expect(all.brackets[i]?.zIndex).toBeGreaterThan(plaqueDepth(Math.floor(target.tile/view.level.width),view.level.height,versus?versusProjectY(0,view.level.height)-projectY(0,view.level.height):0));
      expect(sprite.position).toMatchObject({x:projectX(target.tile%view.level.width,view.level.width)-21,y:(versus?versusProjectY:projectY)(Math.floor(target.tile/view.level.width),view.level.height)-21});
    }
    expect(visible).toBeGreaterThan(0);all.destroy();
  }
  glows.destroy();
});

it('TR-033 uses a station-wide coloured cue for one seat and a neutral cue for mixed seats', () => {
  const ctx=new Proxy({}, {get:()=>()=>{/* Raster contents are covered above. */}});
  vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>ctx})});
  const state=loadLevel(FIRST_KITCHEN,707,[{id:'one',name:'One',seat:1,colour:'seat-1'},{id:'eight',name:'Eight',seat:8,colour:'seat-8'}]).state;
  if(!state)throw Error('Missing kitchen fixture');
  const published=tabaoRush.publicView(state) as View;
  const base={...published,players:published.players.map(player=>({...player,bot:player.seat===8}))};
  const items=base.cooks.map((cook,index)=>({id:900+index,kind:'raw' as const,ingredient:'chicken' as const,processes:[],place:{kind:'held' as const,cook:cook.id}}));
  const glows=createStationGlows(new Container(),base.stations.length);
  for(const mixed of [false,true]) {
    glows.update({...base,items:mixed?items:items.slice(0,1)});
    let visible=0;
    for(let i=0;i<base.stations.length;i++)if(glows.sprites[i]?.[0]?.visible) {
      visible++;
      expect(glows.brackets[i]?.visible).toBe(true);
      expect(glows.brackets[i]?.texture).toBe(glows.bracketTextures[mixed?10:0]);
      if(mixed)expect(glows.sprites[i]?.[1]?.visible).toBe(true);
    }
    expect(visible).toBeGreaterThan(0);
  }
  // Shared team ink remains red even when the lowest accepting seat is seat two.
  const shared={...base,players:base.players.map(player=>({...player,team:0 as const,seat:player.seat===1?8:2}))};
  glows.update({...shared,items});
  let sharedVisible=0;
  for(const bracket of glows.brackets)if(bracket.visible){sharedVisible++;expect(bracket.texture).toBe(glows.bracketTextures[8]);}
  expect(sharedVisible).toBeGreaterThan(0);
  // Without teams, reversed cook order still selects seat one's colour.
  glows.update({...base,cooks:[...base.cooks].reverse(),items:items.slice(0,1)});
  let coopVisible=0;
  for(const bracket of glows.brackets)if(bracket.visible){coopVisible++;expect(bracket.texture).toBe(glows.bracketTextures[0]);}
  expect(coopVisible).toBeGreaterThan(0);
  glows.destroy();
});

it('TR-033 paints all four station corner arms inside every prepared raster',()=>{
  const paths:number[][]=[];
  const ctx=new Proxy({moveTo(x:number,y:number){paths.push([x,y]);},lineTo(x:number,y:number){paths.at(-1)?.push(x,y);}}, {get:(target,key)=>key in target?Reflect.get(target,key) as unknown:()=>{ /* Other paint operations. */ }});
  vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>ctx})});
  const glows=createStationGlows(new Container(),1),b=acceptanceBracket;
  const expected=[[b.x+b.arm,b.y,b.x,b.y,b.x,b.y+b.arm],[b.x+b.width-b.arm,b.y,b.x+b.width,b.y,b.x+b.width,b.y+b.arm],[b.x+b.width-b.arm,b.y+b.height,b.x+b.width,b.y+b.height,b.x+b.width,b.y+b.height-b.arm],[b.x+b.arm,b.y+b.height,b.x,b.y+b.height,b.x,b.y+b.height-b.arm]];
  expect(paths.slice(24*4)).toEqual(Array.from({length:11},()=>expected).flat());
  for(const path of expected)for(let i=0;i<path.length;i+=2){expect(path[i]).toBeGreaterThan(2);expect(path[i]).toBeLessThan(160);expect(path[i+1]).toBeGreaterThan(2);expect(path[i+1]).toBeLessThan(112);}
  glows.destroy();
});
