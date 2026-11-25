import type { acceptanceLane, acceptanceBracket } from '../../games/tabao-rush/host/acceptance-geometry';
interface Bounds {x:number;y:number;width:number;height:number;zIndex:number}
/** TR-033: sample bracket ink separately from the holder lane and foreground cooks. */
export function sampleAcceptancePixels({width,height,pixels,glows,colour,ink,lane,bracket,cooks,edgeWidth,rasterWidth}: {
  width:number;height:number;pixels:ArrayLike<number>;glows:(Bounds & {tile:number})[];
  colour:string;ink:string;lane:ReturnType<typeof acceptanceLane>;bracket:typeof acceptanceBracket;
  cooks:(Bounds & {cook:string|null})[];edgeWidth:number;rasterWidth:number;
}) {
  const img={width,height},halfStroke=edgeWidth/2,inset=(edgeWidth-1)/2;
  const rgb=(value: string)=>[1,3,5].map(i=>parseInt(value.slice(i,i+2),16));
  return glows.map(g=>{
    let disc=0,numeral=0;const arms=[0,0,0,0];const scale=g.width/rasterWidth;
    for(let y=Math.max(0,Math.floor(g.y));y<Math.min(img.height,g.y+g.height);y++)for(let x=Math.max(0,Math.floor(g.x));x<Math.min(img.width,g.x+g.width);x++){
      const sx=(x+.5-g.x)/scale,sy=(y+.5-g.y)/scale,at=(y*img.width+x)*4;
      const matches=(value: number[])=>value.every((c,i)=>Math.abs((pixels[at+i]??-255)-c)<=2);
      if(Math.hypot(sx-lane.badge.x,sy-lane.badge.y)<lane.badge.radius){if(matches(rgb(colour)))disc++;if(matches(rgb(ink)))numeral++;}
      if(!(sx>=lane.x-inset&&sx<=lane.x+lane.width+inset&&sy>=lane.y-inset&&sy<=lane.y+lane.height+inset)&&sx>=bracket.x-2&&sx<=bracket.x+bracket.width+2&&sy>=bracket.y-2&&sy<=bracket.y+bracket.height+2&&
        (sx<bracket.x+bracket.arm||sx>bracket.x+bracket.width-bracket.arm)&&
        (sy<bracket.y+bracket.arm||sy>bracket.y+bracket.height-bracket.arm)&&
        // Sample the bracket stroke after rejecting only the holder lane.
        (Math.min(Math.abs(sx-bracket.x),Math.abs(sx-bracket.x-bracket.width))<=halfStroke||Math.min(Math.abs(sy-bracket.y),Math.abs(sy-bracket.y-bracket.height))<=halfStroke)&&matches(rgb(colour))){
        const corner=Number(sx>bracket.x+bracket.width/2)+2*Number(sy>bracket.y+bracket.height/2);arms[corner]=(arms[corner]??0)+1;
      }
    }
    // Lane depth is plaque - 0.05; bracket depth is plaque + 0.05.
    // Each corner includes both stroke arms and their full stroke width.
    const covered=Array.from({length:4},(_,corner)=>{
      const right=corner%2===1,bottom=corner>=2;
      const x=bracket.x+(right?bracket.width-bracket.arm:0),y=bracket.y+(bottom?bracket.height-bracket.arm:0);
      return cooks.filter(c=>c.zIndex>g.zIndex+0.1&&c.x<g.x+(x+bracket.arm+halfStroke)*scale&&c.x+c.width>g.x+(x-halfStroke)*scale&&c.y<g.y+(y+bracket.arm+halfStroke)*scale&&c.y+c.height>g.y+(y-halfStroke)*scale).map(c=>c.cook).filter((cook,index,all)=>all.indexOf(cook)===index);
    });
    return {tile:g.tile,disc,numeral,arms,covered};
  });
}
