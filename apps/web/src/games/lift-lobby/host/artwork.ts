import { districtFor } from '../src/districts';
import { cutFloorOpening, lowerYard } from './floor-opening';
import { fallHazard } from '../src/falls';
import { prepareVenueMeshes } from './venue-mesh';
import { gameCamera } from './transforms';
import manifest from './art/manifest.json';
import { movingParts } from './prop-motion';
import { FURNITURE, getStage, type Stage } from '../src/stages';
import { blockMesh, decodeMesh, roundedMesh } from './live-mesh';
import type { Mesh } from './live-mesh';

export const art = manifest;
const meshUrls = import.meta.glob<string>('./meshes/*.bin',{eager:true,import:'default',query:'?url&no-inline'});
const uiUrls = import.meta.glob<string>(['./art/furniture-icons.webp','./art/lorry-receipt.webp','./art/claim-poses.webp','./art/venue-cargo.webp'],{eager:true,import:'default',query:'?url&no-inline'});
const meshCache = new Map<string,Promise<Mesh>>();
const imageCache = new Map<string,Promise<HTMLImageElement>>();

function image(name:string) {
  const cached=imageCache.get(name);
  if (cached) return cached;
  const url=uiUrls['./art/'+name+'.webp'];
  if (!url) throw new Error('Missing Shift House UI artwork: '+name);
  const img=new Image(); img.src=url;
  const pending=img.decode().then(()=>img).catch((error:unknown)=>{imageCache.delete(name);throw error;});
  imageCache.set(name,pending);
  return pending;
}
function mesh(name:string) {
  const cached=meshCache.get(name);
  if (cached) return cached;
  const url=meshUrls['./meshes/'+name+'.bin'];
  if (!url) throw new Error('Missing Shift House mesh: '+name);
  const pending=fetch(url).then(async response=>{
    if (!response.ok) throw new Error('Cannot load '+name+' ('+String(response.status)+')');
    const decoded=decodeMesh(await response.arrayBuffer());
    const venue=/^stage-(\d+)$/.exec(name);
    if(!venue) return decoded;
    const job=getStage(Number(venue[1])),opening=fallHazard(job);
    const district=districtFor(job);
    // Baked trees, parapets and street stalls previously stood outside the walkable map.
    // Trim them from each new floor footprint and its entrance before uploading the mesh.
    const openings=opening?[opening.rect,...lowerYard(job)]:[];
    return [...openings,...district.rooms,...district.doorways].reduce(cutFloorOpening,decoded);
  }).catch((error:unknown)=>{meshCache.delete(name);throw error;});
  meshCache.set(name,pending);
  return pending;
}
export function requiredJobMeshes(job:Stage) {
  const names=new Set(['stage-'+String(job.id),'boot','glove-left-open','glove-right-open','glove-left-closed','glove-right-closed']);
  for (let i=0;i<8;i++) names.add('trunk-'+String(i));
  names.add('venue-cargo-'+String(job.id));
  names.add('stage-'+String(job.id)+'-chassis');
  names.add('stage-'+String(job.id)+'-tailgate');
  for (const {kind} of job.items.concat(job.wingCargo)) {
    names.add('furniture-'+kind);
    const part=movingParts[kind];
    if(part) names.add('furniture-'+kind+'-'+part);
    if(FURNITURE[kind].rolls) {names.add('caster-fork');names.add('caster-wheel');}
  }
  if(job.fold) for(let i=0;i<5;i++) names.add('fold-'+String(i));
  return names;
}

// Detail changes shadow resolution and filtering. Both modes use the same solid models.
export async function prepareArt(stage:number) {
  const job=getStage(stage),names=requiredJobMeshes(job);
  for(const key of meshCache.keys()) if(!names.has(key)) meshCache.delete(key);
  const [entries,receipt,furniture,venueCargo]=await Promise.all([
    Promise.all(Array.from(names,async key=>[key,await mesh(key)] as const)),
    image('lorry-receipt'),image('furniture-icons'),image('venue-cargo'),image('claim-poses'),
  ]);
  const meshes=new Map(entries);
  prepareVenueMeshes(job.id,meshes);
  const cube=blockMesh();
  const rounded=roundedMesh();
  meshes.set('district-round',rounded);
  meshes.set('round',rounded); meshes.set('block',cube); meshes.set('route-block',cube);
  return {meshes,receipt,furniture,venueCargo};
}
export type RoomArt = Awaited<ReturnType<typeof prepareArt>>;

// Project into the annotation plate using the active pane’s actual view.
export function project(x:number,y:number,z=0,m=gameCamera.matrix) {
  const ndc=(axis:number) => (m[axis]??0)*x+(m[4+axis]??0)*y+(m[8+axis]??0)*z+(m[12+axis]??0);
  return {x:(1+ndc(0))*art.width/2,y:(1-ndc(1))*art.height/2};
}
