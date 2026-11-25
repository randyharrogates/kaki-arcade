/** TR-010: public-view ticks bracket the first fire, not the last visible spread.
 * advanceStations runs before game.step increments tick: a first-burning public
 * tick I has clock 0, and the event is visible at I + 360 (offset 0).
 */
export function fireCadence(lastNoFireTick:number,firstOriginFireTick:number,putOutTick:number,anyFire:boolean,lastOriginBurningTick:number){
  const ignitionMin=lastNoFireTick+1,ignitionMax=firstOriginFireTick;
  if(ignitionMin>ignitionMax||ignitionMax>putOutTick)throw new Error('Ambiguous ignition bracket: invalid poll order');
  if(lastOriginBurningTick<firstOriginFireTick||lastOriginBurningTick>=putOutTick)throw new Error('Invalid last origin-burning poll');
  // With no fire, the clock resets. Extinction can follow the last burning poll by one step. A new ignition cannot
  // spread before that earliest reset plus 360 ticks; no old-phase event remains scheduled.
  if(!anyFire)return {ignitionMin,ignitionMax,k:null,nextEventTick:lastOriginBurningTick+1+360,reset:true};
  const k=Math.floor((putOutTick-ignitionMin)/360)+1;
  const nextEventTick=ignitionMin+360*k;
  if(k!==Math.floor((putOutTick-ignitionMax)/360)+1||ignitionMax-ignitionMin>=nextEventTick-putOutTick)
    throw new Error('Ambiguous ignition bracket: too wide for the gap before the next event');
  return {ignitionMin,ignitionMax,k,nextEventTick,reset:false};
}
