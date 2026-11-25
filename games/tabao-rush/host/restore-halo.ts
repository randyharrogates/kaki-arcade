/** TR-021 / D-480 / D-510. Preparation-only round dilation of in-band ink.
 * Pixel-centre distances retain the exact token radius; no square corner expansion.
 * Output stays inside the restoration band, with the original AA ink over the halo.
 */
export function restoreHalo(ink:Uint8ClampedArray,out:Uint8ClampedArray,width:number,height:number,band:number,radius:number,colour:string):void {
  const rgb=[1,3,5].map(i=>parseInt(colour.slice(i,i+2),16));
  const inBand=(x:number,y:number)=>x<band||x>=width-band||y<band||y>=height-band;
  const reach=Math.ceil(radius);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const alpha=ink[(y*width+x)*4+3]??0;
    if(!alpha||!inBand(x,y))continue;
    for(let dy=-reach;dy<=reach;dy++)for(let dx=-reach;dx<=reach;dx++){
      const tx=x+dx,ty=y+dy;
      if(dx*dx+dy*dy>radius*radius||tx<0||tx>=width||ty<0||ty>=height||!inBand(tx,ty))continue;
      const at=(ty*width+tx)*4+3;
      out[at]=Math.max(out[at]??0,alpha);
    }
  }
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    if(!inBand(x,y))continue;
    const at=(y*width+x)*4,a=(ink[at+3]??0)/255,h=(out[at+3]??0)/255;
    const combined=a+h*(1-a);
    for(let c=0;c<3;c++)out[at+c]=combined?((ink[at+c]??0)*a+(rgb[c]??0)*h*(1-a))/combined:0;
    out[at+3]=combined*255;
  }
}
