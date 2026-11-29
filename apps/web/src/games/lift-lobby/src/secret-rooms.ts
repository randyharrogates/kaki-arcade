import type {Point,Rect,Stage} from './stages';

interface SecretRoom {
  gate:Rect;
  room:Rect & {name:string};
  approach:Point;
  exit:Point;
  relic:Point;
  title:string;
  prize:string;
}

const secrets:Record<number,SecretRoom>={
  3:{
    gate:{x:-23.3,y:2.16,w:1.6,h:.25,tag:'postbox'},
    room:{x:-15,y:-3.75,w:4,h:4.5,tag:'archive',name:'Dead Letter Office'},
    approach:{x:-22.5,y:2.92},exit:{x:-13,y:-.15},relic:{x:-13,y:-2.75},
    title:'Dead Letter Office',prize:'lost postmark',
  },
  8:{
    gate:{x:-15.65,y:10.52,w:1.6,h:.25,tag:'stage-door'},
    room:{x:-15,y:13,w:7,h:6,tag:'vault',name:'Dragon Prop Vault'},
    approach:{x:-14.85,y:9.96},exit:{x:-11.5,y:13.95},relic:{x:-11.5,y:17.8},
    title:'Dragon Prop Vault',prize:'dragon seal',
  },
};
export function secretDoor(stage:Pick<Stage,'id'>) {return secrets[stage.id];}

export function secretAction(place:SecretRoom,mover:Point & {z?:number},found:boolean) {
  if(Math.abs(mover.z??0)>.45) return;
  const near=(p:Point)=>Math.hypot(mover.x-p.x,mover.y-p.y)<=1.05;
  if(near(place.approach)) return 'enter';
  if(near(place.exit)) return 'exit';
  if(!found && near(place.relic)) return 'collect';
  return undefined;
}
