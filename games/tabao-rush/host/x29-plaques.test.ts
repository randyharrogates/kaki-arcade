import { cookDepth, counterDepth } from './cook-drawing';
import { VersusModel, versusProjectY } from './versus-model';
import { projectY } from './model';
import { plaqueDepth } from './plaque-depth';
import type { View } from './model';
import { createRound } from '../src/rules/game';
import { expect, it } from 'vitest';
import { ARENAS, LEVELS } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { stationLabel } from '../src/rules/route';
import { plaqueNameLayout, labelOrigin, pantryStockLayout } from './text';
import { plaqueTypeLayout, NAME_BREAKS } from './type-layout';
import { kitchenFit } from './content-bounds';
import { PLAQUE_Y } from './plaque-layout';
import { FLOOR_TAG_DEPTH, floorTagLeader, floorTagPiece, floorTags, floorTagRun, floorTagObstacles, floorTagIntersects } from './floor-tags';
it('TR-058 preserves the pre-X-29 co-op geometry for every authored station and camera fit',()=>{
 for(const level of LEVELS.map(compileLevel).concat(TUTORIAL_LEVEL))for(const versus of [false,true])for(let tile=0;tile<level.tiles.length;tile++){
  expect(floorTagPiece(level,tile)).toBe(false);
  const name=tile===level.extinguisherTile?'Extinguisher':stationLabel(level,tile);if(!name)continue;
  const type=plaqueTypeLayout(kitchenFit(level.width,level.height,versus).scale);
  const twoLines=!!NAME_BREAKS[name]||name.includes(' '),entry=level.tiles[tile];
  let x:number=type.inset,width=type.width-(name==='Cucumber'?8:2*type.inset),baseline=34-13;
  if(level.insetCrateLabels||(entry?.kind==='station'&&entry.isolatedCrateLabel)){
   const origin=labelOrigin(level,tile,entry?.kind==='counter'?'counter':entry?.kind==='station'&&entry.ingredient?'ingredient':'station');
   x=origin.x;width=origin.width;baseline=origin.y-PLAQUE_Y;
  }
  expect(plaqueNameLayout(level,tile,name,kitchenFit(level.width,level.height,versus).scale)).toEqual({x,width,baseline,top:baseline-type.size-(twoLines?type.size+13:0),height:(twoLines?2:1)*(type.size+13),rightInset:name==='Cucumber'?0:type.inset,singleLine:false});
 }
});

it('TR-058 floor tags are mirrored, one per run, inline, and clear every station frame and bracket by space[5]',()=>{
 const rounds=[1,2,3].map(arena=>{const game=createRound({versus:true,levelId:'arena-'+String(arena)});return (game.publicView(game.init(808,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}],{}, {data:{},saved:null,teams:true})) as View).level;});
 for(const level of [...ARENAS.map(compileLevel),...rounds]){
  const boxes:{x:number;y:number;width:number;height:number}[]=[];
  for(let tile=0;tile<level.tiles.length;tile++){
   const run=floorTagRun(level,tile);if(!run)continue;
   const fit=kitchenFit(level.width,level.height,true).scale,size=plaqueTypeLayout(fit).size;
   const tags=floorTags(level,tile,size);
   expect(tags).toHaveLength(run.first===tile?(run.middle?2:1):0);
   if(run.middle&&tags.length){
    const [right,left]=tags;if(!right||!left)throw Error('Missing mirrored tag');
    expect(right.x+left.x+right.width).toBe(120);
    expect(right.top).toBe(left.top);
   }
   for(const tag of tags){
    expect(FLOOR_TAG_DEPTH).toBeGreaterThan(-1);
    expect(FLOOR_TAG_DEPTH).toBeLessThan(cookDepth(versusProjectY(0,level.height),0));
    for(let row=0;row<level.height;row++){
     const shift=versusProjectY(0,level.height)-projectY(0,level.height);
     expect(FLOOR_TAG_DEPTH).toBeLessThan(counterDepth(row,level.height)+shift*10);
     expect(FLOOR_TAG_DEPTH).toBeLessThan(plaqueDepth(row,level.height,shift));
     expect(FLOOR_TAG_DEPTH).toBeLessThan(versusProjectY(row,level.height)*10-0.01);
    }
    const leader=floorTagLeader(level,tile,tag.x,PLAQUE_Y+tag.top);
    expect(leader).toBeDefined();
    if(leader){expect(leader.width).toBeGreaterThan(0);expect(leader.height).toBeGreaterThan(0);const world={...leader,x:tile%level.width*120+leader.x,y:Math.floor(tile/level.width)*120*.866+leader.y};
     for(const obstacle of floorTagObstacles(level))expect(floorTagIntersects(world,obstacle),JSON.stringify({arena:level.id,tile,leader:world,obstacle})).toBe(false);
    }
    const box={x:tile%level.width*120+tag.x-5,y:Math.floor(tile/level.width)*120*.866+PLAQUE_Y+tag.top,width:tag.width+10,height:tag.height};
    for(const obstacle of floorTagObstacles(level))expect(floorTagIntersects(box,obstacle),JSON.stringify({arena:level.id,tile,box,obstacle})).toBe(false);
    for(let row=Math.floor(box.y/(120*.866));row<=Math.floor((box.y+box.height)/(120*.866));row++)for(let col=Math.floor(box.x/120);col<=Math.floor((box.x+box.width)/120);col++)expect(level.tiles[row*level.width+col]?.kind).toBe('floor');
    for(const other of boxes)expect(floorTagIntersects(box,other)).toBe(false);
    boxes.push(box);
    if(run.stock){const count=pantryStockLayout(level,tile,'Chicken',fit),label=plaqueNameLayout(level,tile,'Chicken',fit);expect(count.y).toBe(PLAQUE_Y+label.baseline);expect(count.x+count.width).toBe(label.x+label.width);}
   }
  }
  expect(boxes.length).toBeGreaterThan(0);
 }
});

it('TR-058 every arena tag display depth is below the minimum cook, station, plaque and item depths',()=>{
 for(const arena of [1,2,3]){
  const game=createRound({versus:true,levelId:'arena-'+String(arena)});
  const view=game.publicView(game.init(808,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}],{},{data:{},saved:null,teams:true})) as View;
  const model=new VersusModel();model.update(view);
  expect(model.count).toBeGreaterThan(0);
  // North boundary is a conservative minimum, including non-walkable tiles.
  const north=versusProjectY(0,view.level.height),shift=north-projectY(0,view.level.height);
  for(const piece of model.pieces.slice(0,model.count)){
   expect(piece.depth).toBe(FLOOR_TAG_DEPTH);
   expect(piece.depth).toBeLessThan(cookDepth(north,0));
   for(let tile=0;tile<view.level.tiles.length;tile++){
    const row=Math.floor(tile/view.level.width);
    expect(piece.depth).toBeLessThan(counterDepth(row,view.level.height)+shift*10);
    expect(piece.depth).toBeLessThan(plaqueDepth(row,view.level.height,shift));
    // Ground/flight shadow is the lowest item key; held/counter items add depth.
    expect(piece.depth).toBeLessThan(versusProjectY(row,view.level.height)*10-.01);
   }
  }
 }
});
