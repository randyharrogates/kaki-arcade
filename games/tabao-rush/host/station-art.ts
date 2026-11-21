import type { Assets, Packed } from './assets';
/** D-278: fail closed on a new rules state rather than silently losing its cue. */
export function stationLayers(body: Packed, status: string, fire: boolean): readonly string[] {
  const state=fire?'on-fire':status==='burnt'?'burning':status;
  const layers=body.frame.metadata.stateLayers?.[state];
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
