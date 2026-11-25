// Integrator only: the browser resolves fontStack.body to its installed fallback.
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fontStack } from '../../../packages/ui/src/type';
it('NFR-A11Y TR-001 TR-030 real canvas label ink keeps space[5] in every camera',async()=>{
 const requireWeb=createRequire(new URL('../../../apps/web/package.json',import.meta.url));
 const {build}=await import(pathToFileURL(requireWeb.resolve('vite')).href) as {build:(config:unknown)=>Promise<unknown>};
 const entry=fileURLToPath(new URL('./label-gap.fixture.ts',import.meta.url));
 const bundle=await build({configFile:false,build:{write:false,target:'esnext',minify:false,rolldownOptions:{output:{codeSplitting:false}},lib:{entry,formats:['es'],name:'LabelGap'}}});
 const outputs=(Array.isArray(bundle)?bundle[0]:bundle) as {output:{type:string;code:string}[]};const chunk=outputs.output.find(item=>item.type==='chunk');if(!chunk)throw Error('Missing fixture');
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage();
  await page.addScriptTag({type:'module',content:chunk.code+'\nwindow.auditDrawnLabelGaps=auditDrawnLabelGaps;'});
  const report=await page.evaluate(async stack=>{
   await document.fonts.load('34px '+stack);await document.fonts.ready;
   const audit=(window as unknown as {auditDrawnLabelGaps:()=>{failures:unknown[];missing:unknown[];results:{level:string;versus:boolean;a:string;b:string;gap:number}[]}}).auditDrawnLabelGaps;
   return {userAgent:navigator.userAgent,font:stack,...audit()};
  },fontStack.body);
  mkdirSync('uat/evidence/T-44/round4',{recursive:true});
  writeFileSync('uat/evidence/T-44/round4/browser-gaps.json',JSON.stringify(report,null,2)+'\n');
  // Full pairs are in JSON; print close neighbours plus the regression pair.
  // eslint-disable-next-line no-console -- Integrator needs measured gaps in the browser-run log.
  console.table(report.results.filter(pair=>pair.gap<34||(pair.a==='Cucumber'&&pair.b==='Chop')).map(pair=>({level:pair.level,camera:pair.versus?'versus':'co-op',pair:pair.a+' / '+pair.b,gap:Number(pair.gap.toFixed(2))})));
  expect(report.missing,'Every expected painted label/line must have ink').toEqual([]);
  const cucumberChop=report.results.filter(pair=>pair.level==='kopitiam-first-shift'&&!pair.versus&&pair.a==='Cucumber'&&pair.b==='Chop');
  expect(cucumberChop.length,'Cucumber/Chop must be present in the real plaque audit').toBeGreaterThan(0);
  expect(cucumberChop.every(pair=>pair.gap>=5),JSON.stringify(cucumberChop)).toBe(true);
  expect(report.failures).toEqual([]);
 }finally{await browser.close();}
},180_000);
