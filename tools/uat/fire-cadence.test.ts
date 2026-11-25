import {describe,it,expect} from 'vitest';
import {fireCadence} from './fire-cadence';
describe('TR-010 ignition cadence',()=>{
  it('k=1 uses the earliest possible public ignition tick, with no public-tick offset',()=>{
    expect(fireCadence(1858,1861,2000,true,1999)).toMatchObject({ignitionMin:1859,k:1,nextEventTick:2219});
  });
  it('counts silent events in batch 15 after all neighbours are lit',()=>{
    expect(fireCadence(1858,1860,3800,true,3799)).toMatchObject({k:6,nextEventTick:4019});
  });
  it('finds the next phase after a late put-out poll',()=>{
    const result=fireCadence(1858,1859,3900,true,3899);
    expect(result.nextEventTick).toBe(4019);expect(result.k).toBe(6);
  });
  it('rejects a bracket wider than the remaining gap and one crossing a phase',()=>{
    expect(()=>fireCadence(1858,1863,4017,true,4016)).toThrow(/Ambiguous/);
    expect(()=>fireCadence(1858,1863,4020,true,4019)).toThrow(/Ambiguous/);
  });
  it('discards the old phase when all fires are out',()=>{
    expect(fireCadence(1858,1860,3800,false,3790)).toMatchObject({k:null,reset:true,nextEventTick:4151});
  });
});
