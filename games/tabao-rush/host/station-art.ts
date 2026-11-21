import type { StationType } from '../src/rules/state';
export const STATION_KINDS=['chop','wok','pot','grill','rice','drinks','plating','sink','bin','serving','dish-rack','return-counter'] as const satisfies readonly StationType[];
import type { Assets, Packed } from './assets';
/** D-278: contents draw separately; fixtures without content-state art keep their empty body. */
export function stationLayers(body: Packed, status: string, fire: boolean): readonly string[] {
  const states=body.frame.metadata.stateLayers;
  const requested=fire||status==='fire'?'on-fire':status==='burnt'?'burning':status;
  // Only known content statuses may fall back; missing fire or unknown art still fails closed.
  const state=states?.[requested] ? requested
    : (status==='working'||status==='done'||status==='burnt')&&!fire ? 'empty' : requested;
  const layers=states?.[state];
  if(!layers)throw new Error(`Unsupported station state: ${String(body.frame.metadata.stationKind)} / ${state}`);
  return layers;
}
export function validateStationArt(assets:Assets):void {
  for(const kind of STATION_KINDS){
    const body=assets.frames.get(`station-${kind}`);
    if(!body?.frame.metadata.stateLayers?.empty)throw new Error(`Missing station body states: ${kind}`);
  }
  for(let i=0;i<8;i++)if(!assets.frames.has(`station-progress-${String(i)}`))throw new Error(`Missing station progress: ${String(i)}`);
  const smoke=assets.animations.get('tabao-rush-stations:smoke');
  if(!smoke?.frames?.length||!(smoke.fps>0))throw new Error('Missing station smoke animation');
  for(const id of smoke.frames)if(!assets.frames.has(id))throw new Error(`Missing station smoke: ${id}`);
  for(const id of smoke.frames){
    const frame=assets.frames.get(id);
    if(!frame)throw new Error(`Missing station smoke: ${id}`);
    const reduced=frame.frame.metadata.reducedMotionFrame;
    if(!reduced||!smoke.frames.includes(reduced)||!assets.frames.has(reduced))throw new Error(`Missing reduced station smoke: ${id}`);
  }
  for(const packed of assets.frames.values()){
    const states=packed.frame.metadata.stateLayers;
    if(!states)continue;
    for(const layers of Object.values(states))for(const id of layers)if(!assets.frames.has(id))throw new Error(`Missing station frame: ${id}`);
  }
}
