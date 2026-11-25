// Real native Canvas regression: integrator only.
import {expect,it} from 'vitest';
import {chromium} from 'playwright';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
it('D-480 chooses maximum band ink on FULL_KITCHEN; centred Rice is below the floor',async()=>{
  const requireWeb=createRequire(new URL('../../apps/web/package.json',import.meta.url));
  const {build}=await import(pathToFileURL(requireWeb.resolve('vite')).href) as {build:(config:unknown)=>Promise<{output:{type:string;code:string}[]}>};
  const entry=fileURLToPath(new URL('./labelled-station.fixture.ts',import.meta.url));
  const bundle=await build({configFile:false,build:{write:false,target:'esnext',minify:false,rolldownOptions:{output:{codeSplitting:false}},lib:{entry,formats:['es']}},plugins:[{name:'reference-fixture',resolveId:(id:string)=>id===entry?id:undefined,load:(id:string)=>id===entry?`
    import {chooseLabelledStation,labelledStationReference} from './labelled-station';
    import {FULL_KITCHEN} from '../../games/tabao-rush/src/levels/catalogue';
    import {loadLevel} from '../../games/tabao-rush/src/levels/loader';
    import {stationLabel} from '../../games/tabao-rush/src/rules/route';
    window.check=()=>{
      const {state}=loadLevel(FULL_KITCHEN,707,[{id:'cook-0',seat:1,name:'Cook 1',colour:'seat-1'}]);if(!state)throw Error('No level');
      const level=state.level,chosen=chooseLabelledStation(level);
      const candidates=level.tiles.flatMap((t,i)=>i<level.width&&t.kind==='station'&&stationLabel(level,i)?[labelledStationReference(level,i)]:[]);
      return {chosen,maximum:Math.max(...candidates.map(c=>c.ink.length)),rice:candidates.find(c=>c.name==='Rice')?.ink.length};
    };`:undefined}]});
  const browser=await chromium.launch({headless:true});
  try{const page=await browser.newPage({viewport:{width:1920,height:1080}});
    await page.addScriptTag({type:'module',content:((Array.isArray(bundle)?bundle[0]:bundle) as {output:{type:string;code:string}[]}).output.filter(o=>o.type==='chunk').map(o=>o.code).join('\n')});
    await page.waitForFunction(()=>typeof Reflect.get(window,'check')==='function');
    const result=await page.evaluate(()=> (Reflect.get(window,'check') as ()=>{chosen:{inkSize:number};maximum:number;rice:number})());
    console.log('D-480 chosen station',JSON.stringify(result.chosen));
    expect(result.chosen.inkSize).toBeGreaterThanOrEqual(13);expect(result.chosen.inkSize).toBe(result.maximum);expect(result.rice).toBeLessThan(13);
  }finally{await browser.close();}
});
