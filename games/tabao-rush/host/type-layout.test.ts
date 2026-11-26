import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { compileLevel } from '../src/levels/loader';
import { stationLabel, STATION_WORDS } from '../src/rules/route';
import { ingredientName } from '../src/rules/ingredient-names';
import { RECIPES } from '../src/rules/recipes';
import { describe, expect, it } from 'vitest';
import { kitchenFit } from './content-bounds';
import { plaqueTypeLayout, wordLines, worldTypeSize, horizontalTextScale, condensedText } from './type-layout';
import { LEVELS, ARENAS } from '../src/levels/catalogue';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
describe('NFR-A11Y chosen kitchen typography',()=>{
  it('counter-scales every authored level at both window sizes and both cameras',()=>{
    for(const level of [...LEVELS,...ARENAS,TUTORIAL_LEVEL])for(const versus of [false,true])for(const height of [1080,720]){
      const fit=kitchenFit(level.width,level.height,versus).scale;
      expect(worldTypeSize(fit)).toBe(Math.ceil(34/Math.min(1,fit)));
      expect(worldTypeSize(fit)*fit*(height/1080)*1080/height).toBeGreaterThanOrEqual(34);
      expect(plaqueTypeLayout(fit)).toMatchObject({width:120,height:34,inset:5,artGap:0});
    }
    expect(()=>worldTypeSize(0)).toThrow();
  });
  it('keeps full-height words intact and never condenses below 0.8',()=>{
    expect(wordLines('Chicken Cucumber Extinguisher',12,s=>s.length)).toEqual(['Chicken','Cucumber','Extinguisher']);
    expect(horizontalTextScale(100,110)).toBe(1);
    expect(horizontalTextScale(125,110)).toBe(.88);
    expect(horizontalTextScale(200,110)).toBe(.8);
    for(const width of [137.49999999999997,137.5,137.50000000000003])expect(horizontalTextScale(width,110)).toBeGreaterThanOrEqual(.8);
    const ctx={measureText:()=>({width:200}),save:vi.fn(),translate:vi.fn(),scale:vi.fn(),fillText:vi.fn(),restore:vi.fn()};
    condensedText(ctx as unknown as CanvasRenderingContext2D,'Extinguisher',5,29,110);
    expect(ctx.scale).toHaveBeenCalledWith(.8,1);
    expect(ctx.fillText).toHaveBeenCalledWith('Extinguisher',0,0);
    expect(4*plaqueTypeLayout(1).width*plaqueTypeLayout(1).height).toBe(16320);
  });
});
import { vi } from 'vitest';
it('NFR-A11Y measures every content station/ingredient/twist name and records every unresolved word',()=>{
  const levels=[...LEVELS,...ARENAS].map(compileLevel).concat(TUTORIAL_LEVEL);
  const names=[...new Set([...Object.values(STATION_WORDS),'Extinguisher','Trolley','Gold order','Throw across','Sabo hatch',
    ...levels.flatMap(level=>level.tiles.map((_,tile)=>stationLabel(level,tile))),
    ...levels.flatMap(level=>level.tiles.flatMap(t=>t.kind==='station'&&t.ingredient?[ingredientName(t.ingredient)]:[])),
    ...RECIPES.flatMap(r=>r.ingredients.map(part=>ingredientName(part.ingredient))),
    ...levels.flatMap(level=>(level.twists??[]).map(t=>ingredientName(t.ingredient??'plates'))),
  ].filter(Boolean))].sort();
  // Read bundled bold TTF advance widths directly: no browser, system font or Python package.
  const font=readFileSync('assets/src/fonts/dm-sans/DMSans-Bold.ttf');
  const tables=new Map<string,number>();
  for(let i=0;i<font.readUInt16BE(4);i++){const at=12+i*16;tables.set(font.toString('ascii',at,at+4),font.readUInt32BE(at+8));}
  const table=(name:string)=>{const at=tables.get(name);if(at===undefined)throw Error(name);return at;};
  const units=font.readUInt16BE(table('head')+18),metrics=font.readUInt16BE(table('hhea')+34);
  const cmap=table('cmap');let format4=0;
  for(let i=0;i<font.readUInt16BE(cmap+2);i++){
    const at=cmap+font.readUInt32BE(cmap+4+i*8+4);
    if(font.readUInt16BE(at)===4)format4=at;
  }
  expect(format4).toBeGreaterThan(0);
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
    expect(glyph,char).toBeGreaterThan(0);
    return sum+font.readUInt16BE(table('hmtx')+4*Math.min(glyph,metrics-1))*size/units;
  },0);

  const unresolved:{name:string;word:string;versus:boolean;fit:number;width:number;at80:number;available:number}[]=[];
  for(const versus of [false,true]){
    const fit=kitchenFit(versus?15:11,6,versus).scale,size=worldTypeSize(fit);
    for(const name of names){
      const measured=measure(name,size),scale=horizontalTextScale(measured,110);
      expect(scale).toBeGreaterThanOrEqual(.8);expect(scale).toBeLessThanOrEqual(1);
      if(measured*.8<=110)expect(measured*scale).toBeLessThanOrEqual(110+1e-10);
      else expect(scale).toBe(.8);
      for(const word of name.split(/\s+/)){
        const width=measure(word,size);
        if(width*.8>110)unresolved.push({name,word,versus,fit,width,at80:width*.8,available:110});
      }
    }
  }
  expect(names).toContain('Chicken');expect(names).toContain('Cucumber');expect(names).toContain('Extinguisher');
  expect(names).not.toContain('Chick');expect(names).not.toContain('Cuke');expect(names).not.toContain('Used');
 if(process.env.KAKI_WRITE_EVIDENCE==='1'){mkdirSync('uat/evidence/X-25/round7',{recursive:true});writeFileSync('uat/evidence/X-25/round7/plaque-widths.json',JSON.stringify({font:'DM Sans Bold bundled TTF advance widths (conservative; no kerning)',names,unresolved},null,2)+'\n');}
});
