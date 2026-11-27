import type { View } from './model';

type Station = View['stations'][number];
export type Work = 'chop'|'mix'|'spread'|'wash'|'brew'|'simmer'|'steam'|'sizzle'|'turn'|'stir'|'fry';

/** A resting bowl on a manual station can have status "working" for the entire wait. */
export function stationWork(station:Station, turning:boolean):Work|undefined {
  if(station.status!=='working'||station.fire||!station.contents)return;
  const attended=station.worker!==null;
  switch(station.type){
    case 'chop': return attended?'chop':undefined;
    case 'sink': return attended?'wash':undefined;
    case 'drinks': return attended?'brew':undefined;
    case 'plating': {
      // A published plating worker has already passed the rules' recipe check.
      // The two v1 verbs act on grilled bread or chopped rojak, respectively.
      if(!attended)return;
      const parts=station.contents.contents;
      for(let i=0;i<(parts?.length ?? 0);i++)if(parts?.[i]?.ingredient==='bread')return 'spread';
      return 'mix';
    }
    case 'wok': return attended?'stir':'fry';
    case 'pot': return 'simmer';
    case 'rice': return 'steam';
    case 'grill': return turning?'turn':'sizzle';
    case 'bin': case 'dish-rack': case 'return-counter': case 'serving': return;
  }
}

// Authored offsets are world pixels at full resolution. The cook, appliance,
// plate and full interaction tile keep their positions throughout the work.
const wave=[0,0.7,1,0.7,0,-0.7,-1,-0.7] as const;
export function workWave(beat:number,offset=0):number {return wave[(beat+offset)%wave.length] ?? 0;}

// reduced-motion: the renderer suppresses the work effect and its item offsets when motion.matches.
export function workBeat(tick:number):number {return Math.floor(tick/5)%8;}
