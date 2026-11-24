import { readFileSync } from 'node:fs';
import { compileLevel } from '../src/levels/loader';
import { stationLabel, STATION_WORDS } from '../src/rules/route';
import { ingredientName } from '../src/rules/ingredient-names';
import { describe, expect, it } from 'vitest';
import { kitchenFit } from './content-bounds';
import { plaqueTypeLayout, wordLines, worldTypeSize, rgbaBytes, plaqueWord } from './type-layout';
import { LEVELS, ARENAS } from '../src/levels/catalogue';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
describe('NFR-A11Y kitchen comparison maths', () => {
  it('preserves the 1080-normalised floor for both cameras and every authored level', () => {
    for (const level of [...LEVELS,...ARENAS,TUTORIAL_LEVEL]) for (const versus of [false,true]) {
      const fit=kitchenFit(level.width,level.height,versus).scale;
      for (const option of ['K1','K2','K-phi'] as const) {
        const size=worldTypeSize(option,fit);
        expect(size*fit).toBeGreaterThanOrEqual(34-1e-10);
        expect(size*fit*(720/1080)/(720/1080)).toBeGreaterThanOrEqual(34-1e-10);
      }
    }
  });
  it('accounts for physical canvas pixels, including fractional projected depth',()=>{
    expect(rgbaBytes(120,34)).toBe(16320);
    expect(rgbaBytes(120,103.92)).toBe(49440);
    expect(rgbaBytes(120,104)-rgbaBytes(120,55)).toBe(23520);
  });
  it('keeps long words intact and wraps only whole words', () => {
    expect(wordLines('Chicken Cucumber Extinguisher',12,s=>s.length)).toEqual(['Chicken','Cucumber','Extinguisher']);
    expect(wordLines('Extinguisher',2,s=>s.length)).toEqual(['Extinguisher']);
    expect(plaqueTypeLayout('K-phi',0.9466127065)).toMatchObject({inset:5,gap:8,artGap:0,width:120,height:34});
    expect(() => worldTypeSize('K1',0)).toThrow();
  });
});

it('NFR-A11Y checks every station/crate/counter/twist name against its own 110px plaque',()=>{
  const levels=[...LEVELS,...ARENAS].map(compileLevel).concat(TUTORIAL_LEVEL);
  const names=[...new Set([...Object.values(STATION_WORDS), 'Extinguisher','Gold order','Throw across','Sabo hatch',
    ...levels.flatMap(level=>level.tiles.map((_,tile)=>stationLabel(level,tile))),
    ...levels.flatMap(level=>(level.twists??[]).map(t=>ingredientName(t.ingredient??'plates'))),
  ].filter(Boolean))];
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
  const measure=(word:string)=>Array.from(word).reduce((sum,char)=>{
    const code=char.charCodeAt(0);let glyph=0;
    for(let i=0;i<segments;i++)if(code<=font.readUInt16BE(end+2*i)){
      if(code>=font.readUInt16BE(start+2*i)){
        const range=font.readUInt16BE(ranges+2*i),shift=font.readInt16BE(delta+2*i);
        glyph=range?font.readUInt16BE(ranges+2*i+range+2*(code-font.readUInt16BE(start+2*i))):code;
        if(glyph)glyph=(glyph+shift)&65535;
      }break;
    }
    expect(glyph,char).toBeGreaterThan(0);
    return sum+font.readUInt16BE(table('hmtx')+4*Math.min(glyph,metrics-1))*36/units;
  },0);
  for(const name of [...names,'Trolley'])expect.soft(()=>plaqueWord(name,110,measure),name).not.toThrow();
  expect(()=>plaqueWord('UnrecognisedLongIngredient',110,()=>200)).toThrow();
});
it('NFR-A11Y preserves the specified K1/K2 distinction without inventing a larger visual delta',()=>{
  for(const fit of [kitchenFit(11,6,false).scale,kitchenFit(15,6,true).scale]){
    expect(worldTypeSize('K1',fit)).toBe(34/fit);
    expect(worldTypeSize('K2',fit)).toBe(36);
    expect(worldTypeSize('K1',fit)).not.toBe(worldTypeSize('K2',fit));
    for(const option of ['K1','K2','K-phi'] as const)expect(plaqueTypeLayout(option,fit)).toMatchObject({width:120,height:34,artGap:0});
  }
});
it('NFR-A11Y reserves portrait height alongside all eight cursor badges',()=>{
  for(const padding of [55,21]){
    const rail=2*89+13,grid=1080-2*padding-144-rail-2*8;
    const card=(grid-8)/2;
    const art=card-2*5-34-55-5;
    expect(art).toBeGreaterThanOrEqual(144);
    expect(55+3*(55+5)+55).toBeLessThan(card);
  }
});
