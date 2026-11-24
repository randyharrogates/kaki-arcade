/** Conservative bundled DM Sans Bold advances, independent of browser/system fonts. */
export function bundledMeasure(font:{readUInt16BE(offset:number):number;readInt16BE(offset:number):number;readUInt32BE(offset:number):number;toString(encoding:'ascii',start:number,end:number):string}){
  // Read bundled bold TTF advance widths directly: no browser, system font or Python package.
  const tables=new Map<string,number>();
  for(let i=0;i<font.readUInt16BE(4);i++){const at=12+i*16;tables.set(font.toString('ascii',at,at+4),font.readUInt32BE(at+8));}
  const table=(name:string)=>{const at=tables.get(name);if(at===undefined)throw Error(name);return at;};
  const units=font.readUInt16BE(table('head')+18),metrics=font.readUInt16BE(table('hhea')+34);
  const cmap=table('cmap');let format4=0;
  for(let i=0;i<font.readUInt16BE(cmap+2);i++){
    const at=cmap+font.readUInt32BE(cmap+4+i*8+4);
    if(font.readUInt16BE(at)===4)format4=at;
  }
  if(!format4)throw Error('Missing cmap');
  const segments=font.readUInt16BE(format4+6)/2,end=format4+14,start=end+2*segments+2,delta=start+2*segments,ranges=delta+2*segments;
  const measure=(word:string,size:number)=>Array.from(word).reduce((sum,char)=>{
    const code=char.charCodeAt(0);let glyph=0;
    for(let i=0;i<segments;i++)if(code<=font.readUInt16BE(end+2*i)){
      if(code>=font.readUInt16BE(start+2*i)){
        const range=font.readUInt16BE(ranges+2*i),shift=font.readInt16BE(delta+2*i);
        glyph=range?font.readUInt16BE(ranges+2*i+range+2*(code-font.readUInt16BE(start+2*i))):code;
        if(glyph)glyph=(glyph+shift)&65535;
      }break;
    }
    if(!glyph)throw Error('Missing glyph '+char);
    return sum+font.readUInt16BE(table('hmtx')+4*Math.min(glyph,metrics-1))*size/units;
  },0);
  return measure;
}
