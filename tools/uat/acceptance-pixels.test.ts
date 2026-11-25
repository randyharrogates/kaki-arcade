import {expect,it} from 'vitest';
import {sampleAcceptancePixels} from './acceptance-pixels';
import {acceptanceBracket,acceptanceLane} from '../../games/tabao-rush/host/acceptance-geometry';
import {EDGE_WIDTH} from '../../packages/ui/src/scale';

it('TR-033 holder lane alone cannot pass arm zero; adding the bracket passes all arms',()=>{
  const width=162,height=146,lane=acceptanceLane(0),bracket=acceptanceBracket;
  const pixels=new Uint8Array(width*height*4);
  // Exact-colour pixels occupy the stroke interior; antialiased boundary pixels do not match.
  const paint=(box:typeof bracket)=>{
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const sx=x+.5,sy=y+.5;
      for(const [cx,cy,dx,dy] of [[box.x,box.y,1,1],[box.x+box.width,box.y,-1,1],[box.x,box.y+box.height,1,-1],[box.x+box.width,box.y+box.height,-1,-1]]){
        if(cx===undefined||cy===undefined||dx===undefined||dy===undefined)throw Error('Corner');
        const ax=(sx-cx)*dx,ay=(sy-cy)*dy;
        if((ax>=0&&ax<=box.arm&&Math.abs(ay)<EDGE_WIDTH/2)||(ay>=0&&ay<=box.arm&&Math.abs(ax)<EDGE_WIDTH/2))pixels.fill(255,(y*width+x)*4,(y*width+x)*4+4);
      }
    }
  };
  const glows=[{tile:5,x:0,y:0,width,height,zIndex:10}];
  const sample=(cooks:Parameters<typeof sampleAcceptancePixels>[0]['cooks']=[])=>sampleAcceptancePixels({width,height,pixels,glows,colour:'#ffffff',ink:'#000000',lane,bracket,cooks,edgeWidth:EDGE_WIDTH,rasterWidth:width})[0];
  paint(lane);expect(sample()?.arms[0]).toBeLessThan(3);
  paint(bracket);expect(sample()?.arms.every(n=>n>=3)).toBe(true);
  const cook={cook:'p1',x:bracket.x-2,y:bracket.y-2,width:4,height:4,zIndex:10.05};
  expect(sample([cook])?.covered).toEqual([[],[],[],[]]);
  expect(sample([{...cook,zIndex:10.2}])?.covered).toEqual([['p1'],[],[],[]]);
  // A cook touching only the middle of the bracket's left edge exempts no corner.
  expect(sample([{...cook,y:50,zIndex:11}])?.covered).toEqual([[],[],[],[]]);
});
