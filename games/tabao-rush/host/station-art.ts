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
  for(const packed of assets.frames.values()){
    const states=packed.frame.metadata.stateLayers;
    if(!states)continue;
    for(const layers of Object.values(states))for(const id of layers)if(!assets.frames.has(id))throw new Error(`Missing station frame: ${id}`);
  }
}
