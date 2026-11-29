import type {Solid} from './volume';

export const stockFeed={x:-1,y:-4.8,z:2.4};
export const stockBay={x:3.35,y:2.85,z:0};
export const stockRailZ=5.8;
// Cantilever bolted to the shop/loading-floor party wall. The rail runs above the cross-wall.
const crossingX=stockFeed.x+(stockBay.x-stockFeed.x)*(-stockFeed.y)/(stockBay.y-stockFeed.y);
const dx=stockBay.x-stockFeed.x,dy=stockBay.y-stockFeed.y, mastX=3.82;
export const stockHardware:readonly Solid[]=[
  {x:(stockFeed.x+stockBay.x)/2,y:(stockFeed.y+stockBay.y)/2,z:stockRailZ-.05,w:Math.hypot(dx,dy),h:.10,height:.10,angle:Math.atan2(dy,dx)},
  {x:mastX,y:0,z:0,w:.16,h:.16,height:stockRailZ+.18,angle:0},
  {x:(crossingX+mastX)/2,y:0,z:stockRailZ+.06,w:mastX-crossingX+.16,h:.19,height:.12,angle:0},
  ...[stockFeed,stockBay].map(p=>({x:p.x,y:p.y,z:stockRailZ-.115,w:.44,h:.38,height:.23,angle:0})),
];
