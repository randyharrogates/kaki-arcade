import { BUTTON, createTick, STEP_MS } from '@kaki/platform';
import { tabaoRush } from '../src/rules/game';
import { WORK_STEPS, COOK_STEPS } from '../src/rules/stations';
import type { PadState } from '@kaki/platform/kit';
import type { TabaoState } from '../src/rules/state';

export const cooks = Array.from({length:8}, (_, i) => ({id:`p${String(i+1)}`,seat:i+1,name:`Cook ${String(i+1)}`,colour:'seat-1' as const}));
/** TR-051: pure recipe driver on the authored grid; sampled inputs only after initialisation. */
export class FirstShift {
  state: TabaoState;
  readonly pads: PadState[] = [];
  constructor(count: number) {
    this.state = tabaoRush.init(17,cooks.slice(0,count),{}, {firstInRoom:false,data:{},saved:null,teams:false});
    this.state = tabaoRush.step(this.state,createTick({actions:cooks.slice(0,count).map(p=>({player:p.id,control:'ready',value:'ready',revision:tabaoRush.controllerLayout(this.state,p.id).revision}))}),STEP_MS);
  }
  tick(mask=0,x=0,y=0,pressed=mask) {
    this.pads.push({stick:[x,y],buttons:mask===16?['FACE_BOTTOM']:mask===32?['FACE_RIGHT']:[]});
    this.state=tabaoRush.step(this.state,createTick({frames:new Map([['p1',{held:mask,pressed,released:0,axes:[x,y,0,0],age:0,seq:this.state.tick}]])}),STEP_MS);
  }
  wait(n:number,mask=0) { for(let i=0;i<n;i++)this.tick(mask,0,0,i===0?mask:0); }
  press() {this.tick(1<<BUTTON.FACE_BOTTOM);this.tick();}
  find(kind:string) {const tile=this.state.level.tiles.findIndex(t=>t.kind==='station'&&(t.stationType===kind||t.ingredient===kind));if(tile<0)throw Error(`No ${kind}`);return tile;}
  walk(tile:number) {
    const level=this.state.level,w=level.width;
    const anchor=level.tiles[tile];
    const direction=anchor?.kind==='station'?anchor.facing ?? 2:2;
    const vectors=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]] as const;
    const v=vectors[direction];
    const goal=tile+v[0]+v[1]*w;
    const cook=this.state.cooks[0];if(!cook)throw Error('Cook');
    const start=Math.floor(cook.y)*w+Math.floor(cook.x),queue=[start],parents=new Map<number,number>();parents.set(start,start);
    for(const at of queue)for(const next of [at-1,at+1,at-w,at+w])if(next>=0&&next<level.tiles.length&&Math.abs(next%w-at%w)+Math.abs(Math.floor(next/w)-Math.floor(at/w))===1&&level.tiles[next]?.kind==='floor'&&!parents.has(next)){parents.set(next,at);queue.push(next);}
    if(!parents.has(goal))throw Error('No route');
    const route:number[]=[];for(let at=goal;at!==start;at=parents.get(at) ?? start)route.unshift(at);
    for(const at of route)for(let i=0;i<180;i++){
      const c=this.state.cooks[0];if(!c)throw Error('Cook');
      const dx=at%w+0.5-c.x,dy=Math.floor(at/w)+0.5-c.y;if(Math.hypot(dx,dy)<0.04)break;
      this.tick(0,Math.max(-1,Math.min(1,dx*15)),Math.max(-1,Math.min(1,dy*15)));
    }
    this.tick(0,-v[0]*0.2,-v[1]*0.2);this.tick();
    if(this.state.cooks[0]?.targetTile!==tile)throw Error(`Missed ${String(tile)}`);
  }
  dish() {
    this.walk(this.find('dish-rack'));this.press();this.walk(this.find('plating'));this.press();
    for(const ingredient of ['rice','chicken','cucumber']){
      this.walk(this.find(ingredient));this.press();const kind=ingredient==='rice'?'rice':'chop';
      const station=this.state.level.tiles.findIndex(t=>t.kind==='station'&&t.stationType===kind&&!t.ingredient);
      this.walk(station);this.press();this.wait(kind==='rice'?COOK_STEPS:WORK_STEPS,kind==='rice'?0:1<<BUTTON.FACE_RIGHT);this.press();
      this.walk(this.find('plating'));this.press();
    }
    this.press();this.walk(this.find('serving'));this.tick(1<<BUTTON.FACE_BOTTOM);
  }
}
