import { expect, it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { outlineMetrics } from './label-ink.fixture';
import { auditLabelGaps, paintedLabel } from './label-gap.fixture';
it('NFR-A11Y TR-001 TR-030 every painted label keeps space[5] ink clearance',()=>{
 const report=auditLabelGaps(outlineMetrics(readFileSync('assets/src/fonts/dm-sans/DMSans-Bold.ttf')));
 if(process.env.T44_REPORT)writeFileSync('uat/evidence/T-44/round4/'+process.env.T44_REPORT+'.json',JSON.stringify({font:'Bundled DM Sans Bold glyph bounds, unkerned advances; design pixels at 1080',...report},null,2)+'\n');
 expect(report.failures).toEqual([]);
});

// Visibility is independent of canvas/font availability: merged continuation
// tiles have no plaque, whereas their run origin must still be audited.
import { ARENAS } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { STATION_NAME_BREAKS } from './text';
import { floorTagRun } from './floor-tags';
it('TR-030 audits run origins and excludes absent co-op versus labels',()=>{
 let origins=0,continuations=0;
 for(const level of ARENAS.map(compileLevel))for(const twist of level.twists??[])for(const tile of twist.tiles??[]){
  const run=floorTagRun(level,tile);if(!run)continue;
  expect(paintedLabel(level,tile,false)).toBe('');
  if(run.first===tile){origins++;expect(paintedLabel(level,tile,true)).not.toBe('');}
  else {continuations++;expect(paintedLabel(level,tile,true)).toBe('');}
 }
 expect(origins).toBeGreaterThan(0);expect(continuations).toBeGreaterThan(0);
});

it('TR-030 retains the full Cucumber name at its authored syllable break',()=>{
 const lines=STATION_NAME_BREAKS.Cucumber;
 expect(lines).toEqual(['Cu-','cumber']);
 expect(lines?.join('').replace('-','')).toBe('Cucumber');
});
