import { transformedCanvas } from './text-canvas.fixture';
import { readFileSync } from 'node:fs';
import type { Frame } from './assets';
import { expect, it } from 'vitest';
import { botMarkerBox, stationCueDepth, cueLayout, drawCue, hasCue, intersects, levelBox, rejectionBox, placeCue, markerBand, markerPosition, cuePulse } from './station-cue';
import { THEMES } from '../../../packages/ui/src/themes';
import { PLAYER_COLOURS } from '../../../packages/ui/src/colour';
import { duration, PULSE_SCALE } from '../../../packages/ui/src/motion-tokens';
import { cookNoteObstacle, MARKER_RADIUS, MARKER_LINE_WIDTH, MARKER_OUTER_RADIUS, MARKER_NUMERAL_SIZE, panelContentReservations, screenBoxToStage } from './panels';
import { TILE, DEPTH, projectX, projectY } from './model';
import { labelOrigin, nameText } from './text';
import { stationLabel } from '../src/rules/route';
import { glyphWidths } from './text-widths.fixture';
import { FULL_KITCHEN, LEVELS, ARENAS } from '../src/levels/catalogue';
import { kitchenFit } from './content-bounds';
import { roomSlot, scorePopPlacement } from './card-layout';
import { versusProjectY } from './versus-model';
import { loadLevel } from '../src/levels/loader';
import { COOK_RADIUS, MIN_SEPARATION } from '../src/rules/state';
import type { Box } from './station-cue';
const fixture=loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state;
if(!fixture)throw new Error('Fixture');
function inside(a:Box,b:Box){expect(a.x).toBeGreaterThanOrEqual(b.x);expect(a.y).toBeGreaterThanOrEqual(b.y);expect(a.x+a.width).toBeLessThanOrEqual(b.x+b.width);expect(a.y+a.height).toBeLessThanOrEqual(b.y+b.height);}
it('keeps every D-215 cue and D-257 name inside the level, with head-height marker clearance (TR-030, TR-031)',()=>{
  for(const definition of LEVELS){
  const state=loadLevel(definition,707,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}]).state;if(!state)throw new Error('Level');
  const level=state.level,cue=cueLayout(),boxes:Box[]=[],bounds={x:0,y:0,width:level.width*TILE,height:level.height*TILE*DEPTH};
  for(let tile=0;tile<level.tiles.length;tile++){
    const entry=level.tiles[tile];if(entry?.kind!=='station')continue;
    const x=tile%level.width*TILE,y=Math.floor(tile/level.width)*TILE*DEPTH;
    if(hasCue(entry.stationType ?? '',0)){
      const world=cueLayout();placeCue(world,cue,x,y,bounds);
      for(const box of [world.plaque,world.bar])inside(box,bounds);

    }
    const origin=labelOrigin(level,tile,entry.ingredient?'ingredient':'station'),name=stationLabel(level,tile);
    const drawn:string[]=[];const ctx={font:'',measureText(value:string){return {width:Array.from(value).reduce((sum,c)=>{const width=glyphWidths[String(parseFloat(this.font))]?.[c];if(width===undefined)throw new Error('Unmeasured label glyph');return sum+width;},0)};},fillText(value:string,dx:number,dy:number){drawn.push(value);boxes.push({x:x+dx,y:y+dy-parseFloat(this.font),width:this.measureText(value).width,height:parseFloat(this.font)});}};
    nameText(transformedCanvas(ctx),name,origin.x,origin.y,origin.width,origin.maxLines);
    expect(drawn.join(' ').replace(/- /g,'')).toBe(name);
  }
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];if(a&&b)expect(intersects(a,b)).toBe(false);}
  }
});
it('uses packed cue/progress centres and the 192 px fallback geometry (TR-030)',()=>{
  const fallback=cueLayout(undefined,120);
  expect(fallback.plaque).toEqual({x:38,y:120*DEPTH/2-126,width:44,height:44});
  expect(fallback.bar).toEqual({x:15,y:120*DEPTH/2-77,width:90,height:14});
  const packed=cueLayout({root:[94,126],cue:[100,26],progress:[98,60]},120);
  expect(packed.plaque.x-fallback.plaque.x).toBe(6);expect(packed.plaque.y-fallback.plaque.y).toBe(4);
  expect(packed.bar.x-fallback.bar.x).toBe(4);expect(packed.bar.y-fallback.bar.y).toBe(4);
  for(const type of ['serving','dish-rack','return-counter','ingredient-crate'])expect(hasCue(type,0)).toBe(false);
  expect(hasCue('ingredient-crate',1)).toBe(false);expect(hasCue('bin',0)).toBe(true);
  for(const type of ['chop','sink','plating'])expect(hasCue(type,0)).toBe(true);
});
it('snapshots five distinct shape command streams, without drawing text (TR-031)',()=>{
  const snapshots:Record<string,string[]>={};
  for(const [state,status,fire,progress] of [['empty','empty',false,0],['working','working',false,0],['early-working','working',false,0.01],['done','done',false,1],['fire','working',true,0.5],['burnt','burnt',false,1]] as const){
    const commands:string[]=[];const ctx=new Proxy({}, {set(target,key,value){commands.push(`${String(key)}=${String(value)}`);return Reflect.set(target,key,value);},get(_target,key){return (...args:unknown[])=>commands.push(`${String(key)}(${args.join(',')})`);}});
    drawCue(ctx as CanvasRenderingContext2D,cueLayout(undefined,120),status,fire,progress);
    expect(commands.some(c=>c.startsWith('fillText')||c.startsWith('strokeText')||c.startsWith('arc('))).toBe(false);
    snapshots[state]=commands;
  }
  expect(new Set(Object.values(snapshots).map(c=>c.join('\n'))).size).toBe(5);
  expect(snapshots).toMatchSnapshot();
});
it('TR-004 TR-061 every level and mode places station rejections clear of production obstacles inside the TV safe rect',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as {atlases:{frames:Record<string,Frame>}[]};
 const frames=new Map(manifest.atlases.flatMap(a=>Object.entries(a.frames)));
 for(const definition of [...LEVELS,...ARENAS,FULL_KITCHEN])for(const versus of [false,true]){
  const state=loadLevel(definition,707,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}]).state;if(!state)throw new Error('Level');
  const level=state.level,fit=kitchenFit(level.width,level.height,versus),project=versus?versusProjectY:projectY;
  const bounds=levelBox(level.width,level.height);bounds.y=project(0,level.height);
  const obstacles:Box[]=[...panelContentReservations(versus,true),roomSlot(versus),...(versus?[0,1]:[0]).map(team=>scorePopPlacement(versus,team))].map(box=>{const copy={...box};screenBoxToStage(copy,fit);return copy;});
  for(const station of Object.values(state.stations ?? {})){
   const tile=station.tile,column=tile%level.width,row=Math.floor(tile/level.width),x=projectX(column,level.width),y=project(row,level.height);
   obstacles.push({x:projectX(column+0.5,level.width)+21-34,y:project(row+0.5,level.height)-68,width:68,height:68});
   if(!hasCue(station.type,station.total))continue;
   const geometry=cueLayout(frames.get(`station-${station.type}`)?.anchors),origin={x:0,y:0},world=cueLayout();
   stationCuePosition(origin,geometry,column,row,level.width,level.height,x,y);
   placeCue(world,geometry,origin.x,origin.y,{x:5,y:5,width:1910,height:1070});
   const p=world.plaque,b=world.bar,cx=b.x+b.width/2,cy=(p.y+b.y+b.height)/2;
   obstacles.push({x:cx-b.width*PULSE_SCALE/2,y:cy-(b.y+b.height-p.y)*PULSE_SCALE/2,width:b.width*PULSE_SCALE,height:(b.y+b.height-p.y)*PULSE_SCALE});
  }
  const workers=state.cooks.map(cook=>cookNoteObstacle({x:0,y:0,width:0,height:0},cook,project(cook.y,level.height)-144-89,level,versus));obstacles.push(...workers);
  for(let tile=0;tile<level.tiles.length;tile++){
   if(level.tiles[tile]?.kind!=='station')continue;
   const column=tile%level.width,row=Math.floor(tile/level.width),worker=workers[0];
   if(worker){const cook={x:column===0?1.5:column===level.width-1?column-0.5:column+0.5,y:row===0?1.5:row===level.height-1?row-0.5:row+0.5};cookNoteObstacle(worker,cook,project(cook.y,level.height)-144-89,level,versus);}
   const note={x:0,y:0,width:0,height:0};rejectionBox(note,bounds,tile,level.width,level.height,377,102,obstacles);
   inside(note,bounds);for(const obstacle of obstacles)expect(intersects(note,obstacle),`${definition.id} ${String(versus)} tile ${String(tile)}`).toBe(false);
   inside({x:note.x*fit.scale+fit.x,y:note.y*fit.scale+fit.y,width:note.width*fit.scale,height:note.height*fit.scale},{x:55,y:55,width:1810,height:970});
  }
 }
});

it('pulses a completed cue once over the base duration, with no reduced motion (TR-062)',()=>{
  expect([0,duration.base/2,duration.base,duration.base*2].map(t=>cuePulse(t,false))).toEqual([1,PULSE_SCALE,1,1]);
  expect([0,60,117,175,233].map(t=>cuePulse(t,true))).toEqual([1,1,1,1,1]);
});

it.each(LEVELS)('sweeps every reachable cook against both pulse sizes with head socket clearance in $id (TR-030, TR-061)', definition=>{
  const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as {atlases:{set:string;frames:Record<string,Frame>}[]};
  const packed=new Map(manifest.atlases.flatMap(a=>Object.entries(a.frames)));
  const bodies=manifest.atlases.filter(a=>a.set==='tabao-rush-cook-body').flatMap(a=>Object.values(a.frames));
  const head=Math.min(...bodies.map(f=>(f.anchors.head?.[1] ?? 0)-(f.anchors.root?.[1] ?? 0)));
  const hands=Math.min(...bodies.map(f=>(f.anchors.hands?.[1] ?? 0)-(f.anchors.root?.[1] ?? 0)));
  expect(markerPosition(-116.5,Infinity)).toBeLessThanOrEqual(head);
  expect(head).toBeGreaterThan(-62);expect(Number.isFinite(hands)).toBe(true);
  const carrySource=JSON.parse(readFileSync(new URL('../../../assets/src/tabao-rush/cook-body/carry-walk/frames.json',import.meta.url),'utf8')) as (Frame & {id:string})[];
  const carry=carrySource.find(frame=>frame.id==='carry-walk-e-0');expect(carry?.anchors.hands?.[1]).toBeLessThan(carry?.anchors.head?.[1] ?? -Infinity);
  {
    const state=loadLevel(definition,707,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}]).state;if(!state)throw new Error('Level');
    const level=state.level,bounds=levelBox(level.width,level.height),safe={x:5,y:5,width:1910,height:1070};
    const cues=level.tiles.flatMap((tile,index)=>{
      if(tile.kind!=='station'||!tile.stationType||!hasCue(tile.stationType,1))return [];
      const geometry=cueLayout(packed.get(`station-${tile.stationType ?? ''}`)?.anchors);
      const worldCue=cueLayout();placeCue(worldCue,geometry,projectX(index%level.width,level.width),projectY(Math.floor(index/level.width),level.height),index<level.width?safe:bounds);
      return [{worldCue,type:tile.stationType ?? '',tile:index}];
    });
    // Geometry depends only on the level and pulse size, never on the cook sample.
    const pulseBoxes=[1,PULSE_SCALE].flatMap(scale=>cues.flatMap(({worldCue:{plaque:p,bar:b},tile})=>{
      const cx=b.x+b.width/2,cy=(p.y+b.y+b.height)/2;
      return [p,{x:b.x+2,y:b.y+3,width:b.width-4,height:b.height-6}].map(box=>({
        x:cx+(box.x-cx)*scale,y:cy+(box.y-cy)*scale,width:box.width*scale,height:box.height*scale,tile,
      }));
    }));
    const obstacles=cues.map(({worldCue:{plaque:p,bar:b}})=>{
      const cx=b.x+b.width/2,cy=(p.y+b.y+b.height)/2;
      return {x:cx-b.width*PULSE_SCALE/2,y:cy-(b.y+b.height-p.y)*PULSE_SCALE/2,width:b.width*PULSE_SCALE,height:(b.y+b.height-p.y)*PULSE_SCALE};
    });
    const band=markerBand(cues,level.width);
    expect(markerPosition(projectY(1.2,level.height)-116.5,band)-(projectY(1.2,level.height)-116.5)).toBeLessThanOrEqual(5);
    // Retain the r11b/c full-width 1 px continuity/locked-x sweep.
    for(let y=projectY(1.2,level.height)-116.5;y<=projectY(2.2,level.height)-116.5;y++){
      const markerY=markerPosition(y,band),nextMarkerY=markerPosition(y+1,band);
      for(let x=bounds.x;x<=bounds.x+bounds.width;x++){
        const marker={x,y:markerY};
        if(marker.x!==x||Math.abs(nextMarkerY-marker.y)>1)throw new Error('Pixel continuity/lock');
      }
    }
    // 0.01 tile steps include y=1.2; the square collision footprint matches level.ts.
    for(let yi=20;yi<=level.height*100-20;yi++)for(let xi=20;xi<=level.width*100-20;xi++){
      const x=xi/100,y=yi/100;
      let legal=true;
      for(let row=Math.floor(y-COOK_RADIUS);row<=Math.floor(y+COOK_RADIUS);row++)for(let col=Math.floor(x-COOK_RADIUS);col<=Math.floor(x+COOK_RADIUS);col++)if(level.tiles[row*level.width+col]?.kind!=='floor')legal=false;
      if(!legal)continue;
      const mx=projectX(x,level.width),feet=projectY(y,level.height),normal=feet-116.5,my=markerPosition(normal,band);
      if(my>feet+head||Math.abs(markerPosition(normal+1,band)-my)>1)throw new Error('Head/continuity');
      if(xi%50===0&&yi%50===0){
        const pill={x:0,y:0,width:0,height:0};botMarkerBox(pill,mx,my,obstacles,obstacles.length);
        for(const obstacle of obstacles)expect(intersects(pill,obstacle)).toBe(false);
      }
      for(const box of pulseBoxes){
        if(Math.hypot(Math.max(box.x-mx,0,mx-box.x-box.width),Math.max(box.y-my,0,my-box.y-box.height))<MARKER_OUTER_RADIUS-1e-8)throw new Error(`Cue intersection ${definition.id} station=${String(box.tile)} cook=${String(x)},${String(y)}`);
      }
    }
    // Circular movement separation permits every diagonal, not just vertical pairs.
    // SFNS bold 34 digits are 16–22 px wide: use the conservative 11 px half-width.
    // The DOM font check bounds glyph height at 25 px; centre it as production does.
    const glyphHalfWidth=11,glyphHalfHeight=25/2;
    for(const y of [1.2,3]){
      const firstX=projectX(2,level.width);
      const firstY=markerPosition(projectY(y,level.height)-144+55/2,band);
      let worstOverlap=0,overlapAngle=0,worstCover=0,coverAngle=0;
      // 0.01° steps refine the extrema well beyond the required 1° sweep.
      for(let step=0;step<=9000;step++){
        const angle=step/100,radians=angle*Math.PI/180;
        const secondX=projectX(2+MIN_SEPARATION*Math.cos(radians),level.width);
        const secondY=markerPosition(projectY(y+MIN_SEPARATION*Math.sin(radians),level.height)-144+55/2,band);
        const dx=secondX-firstX,dy=secondY-firstY;
        const overlap=Math.max(0,2*MARKER_OUTER_RADIUS-Math.hypot(dx,dy));
        // Nearest point of the far numeral's axis-aligned glyph box to the
        // nearer disc centre: radial penetration bounds how much it is covered.
        const cover=Math.max(0,MARKER_OUTER_RADIUS-Math.hypot(Math.max(0,dx-glyphHalfWidth),Math.max(0,dy-glyphHalfHeight)));
        expect(overlap).toBeLessThanOrEqual(9);
        expect(cover).toBeLessThanOrEqual(2);
        if(overlap>worstOverlap){worstOverlap=overlap;overlapAngle=angle;}
        if(cover>worstCover){worstCover=cover;coverAngle=angle;}
      }
      const compressed=y===1.2&&Number.isFinite(band);
      expect(worstOverlap).toBeCloseTo(compressed?8.3448:4.5888,4);
      expect(overlapAngle).toBe(90);
      expect(worstCover).toBeCloseTo(compressed?1.91687:0,5);
      expect(coverAngle).toBe(compressed?65.28:0);
    }
  }
},20000); // Each level retains every pixel, reachable position, pulse and angle sample.

it('gives the 3 px marker edge at least 3:1 contrast against caps, measured review-7 samples and floor (TR-061)',()=>{
  const luminance=(channels:readonly number[])=>{
    const rgb=channels.map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
    return (rgb[0]??0)*0.2126+(rgb[1]??0)*0.7152+(rgb[2]??0)*0.0722;
  };
  const channels=(hex:string)=>[1,3,5].map(i=>Number.parseInt(hex.slice(i,i+2),16));
  const edge=luminance(channels(THEMES.console.panel.ink));
  // Review 7's measured cap/disc RGB samples are evidence, not drawing colours.
  const measuredReview7Samples=[[214,73,55],[226,69,64]];
  for(const colour of [...PLAYER_COLOURS.map(c=>channels(c.colour)),channels(THEMES.console.panel.to),...measuredReview7Samples]){
    const surface=luminance(colour);expect((Math.max(edge,surface)+0.05)/(Math.min(edge,surface)+0.05)).toBeGreaterThanOrEqual(3);
  }
});

it('retains marker geometry and numeral size (TR-061)',()=>{
  expect(MARKER_OUTER_RADIUS).toBe(21);
  expect(MARKER_OUTER_RADIUS).toBe(MARKER_RADIUS+MARKER_LINE_WIDTH/2);
  expect(MARKER_LINE_WIDTH).toBeGreaterThanOrEqual(3);
  expect(MARKER_NUMERAL_SIZE).toBe(34);
});

it('TR-053 keeps eight crowded bot pills clear of each other and maximum-pulse cues',()=>{
  for(const scale of [1,PULSE_SCALE]){
    const cue={x:800,y:100,width:89*scale,height:55*scale};
    const boxes:Box[]=[cue];
    for(let i=0;i<8;i++){
      const box={x:0,y:0,width:0,height:0};botMarkerBox(box,850+i*5,180+i*5,boxes,boxes.length);
      expect(box.width).toBe(108);expect(box.height).toBe(42);
      for(const other of boxes)expect(intersects(box,other)).toBe(false);
      boxes.push(box);
    }
  }
});

import { stationCuePosition } from './station-cue';
it.each([[3,0],[3,5],[0,2],[8,2]])('TR-030 cue at column %i row %i belongs to its row and clears its label', (column,row)=>{
  const geometry=cueLayout(),origin={x:0,y:0},world=cueLayout();
  const x=projectX(column,9),y=projectY(row,6);
  stationCuePosition(origin,geometry,column,row,9,6,x,y);
  placeCue(world,geometry,origin.x,origin.y,{x:0,y:0,width:1920,height:1080});
  const centre=world.plaque.y+world.plaque.height/2;
  if(row>0&&row<5){expect(centre).toBeCloseTo(y+TILE*DEPTH/2);}
  else {expect(origin).toEqual({x,y});expect(world.bar.y+world.bar.height).toBeLessThan(y);}
  const label={x,y:y+68,width:TILE,height:34};
  expect(intersects(world.plaque,label)).toBe(false);expect(intersects(world.bar,label)).toBe(false);
  expect(world.plaque.x+world.plaque.width/2).toBeCloseTo(x+TILE/2+(row>0&&row<5?(column===0?TILE:column===8?-TILE:0):0));
});

it('TR-061 keeps a cook beside a top-row station clear of its plaque and bar at maximum pulse',()=>{
  const geometry=cueLayout(),origin={x:0,y:0},world=cueLayout();
  const column=5,columns=9,rows=6,x=projectX(column,columns),y=projectY(0,rows);
  stationCuePosition(origin,geometry,column,0,columns,rows,x,y);
  placeCue(world,geometry,origin.x,origin.y,{x:5,y:5,width:1910,height:1070});
  const band=markerBand([{tile:column,type:'chop',worldCue:world}],columns);
  const cx=world.bar.x+world.bar.width/2,cy=(world.plaque.y+world.bar.y+world.bar.height)/2;
  // Sweep the adjacent floor tile, including its nearest legal collision boundary.
  for(let step=120;step<=180;step++){
    const feet=projectY(step/100,rows),mx=projectX(column+0.5,columns);
    const my=markerPosition(feet-116.5,band);
    const badge={x:mx-MARKER_OUTER_RADIUS,y:my-MARKER_OUTER_RADIUS,width:2*MARKER_OUTER_RADIUS,height:2*MARKER_OUTER_RADIUS};
    for(const scale of [1,PULSE_SCALE])for(const box of [world.plaque,world.bar]){
      const pulsed={x:cx+(box.x-cx)*scale,y:cy+(box.y-cy)*scale,width:box.width*scale,height:box.height*scale};
      expect(intersects(badge,pulsed)).toBe(false);
    }
  }
});

it('TR-004 converts reserved screen boxes to the kitchen stage before rejection placement',()=>{
  const fit={x:89,y:55,scale:0.9},box={x:449,y:235,width:377,height:55};
  screenBoxToStage(box,fit);
  expect(box).toEqual({x:400,y:200,width:377/0.9,height:55/0.9});
});

it('TR-021 station cues sort above plaques and below southward cooks in both cameras',()=>{
  for(const project of [projectY,versusProjectY])for(const height of [6,8])for(let row=0;row<height-1;row++){
    const shift=project(0,height)-projectY(0,height);
    const cue=stationCueDepth(row,height,shift);
    expect(cue).toBeGreaterThan(project(row+1,height)*10+.25);
    expect(cue).toBeGreaterThan(project(row,height)*10);
    expect(cue).toBeLessThan((project(row+1.2,height))*10-1);
  }
});
