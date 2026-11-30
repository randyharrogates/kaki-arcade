# Inventory enumeration allocation measurement

Node.js 24.21.0. Create two files in a temporary directory containing the old and new `state.ts`. The module imports only types. Save this script as `measure.mjs` in that directory. Run it with `node --expose-gc --trace-gc-nvp measure.mjs ./old.ts ./new.ts before` and then repeat with `after`. Sum the GC log's `allocated` fields between the sample markers and divide by 15,000. This includes Node bookkeeping and measures V8 allocation on this fixture. It does not measure browser frame time.

```js
import assert from 'node:assert/strict';
const {items: before} = await import(process.argv[2]);
const {items: after} = await import(process.argv[3]);
const item=id=>({id});
const stations=Object.fromEntries(Array.from({length:40},(_,i)=>[2*i,{content:i%5===0?item(70-i):null,supply:i%7===0?[item(80+i)]:undefined}]));
const data={inventory:{held:{p1:item(3),p2:undefined},counters:{5:item(8),7:undefined},floor:{2:[item(12),item(6)],7:undefined},flights:[item(5)]},stations,returns:[{item:item(2)}],sabo:[{item:item(1)}]};
const bare={inventory:{held:{},counters:{},floor:{},flights:[]}};
for(const state of [data,bare]){
 const old=before(state),updated=after(state);assert.equal(old.length,updated.length);
 for(let i=0;i<old.length;i++)assert.equal(old[i],updated[i]);
}
const flatten=process.argv[4]==='before'?before:after;
let checksum=0;
for(let i=0;i<1500;i++)checksum+=flatten(data)[i%5].id;
global.gc();
console.log('SAMPLE_BEGIN');
for(let i=0;i<15000;i++)checksum+=flatten(data)[i%5].id;
global.gc();
console.log('SAMPLE_END',checksum);

```

| Implementation | Allocated bytes per call, three runs | Checksum |
|---|---|---|
| Original | 10,633 / 10,639 / 10,640 | 56,100 |
| Single result array | 5,881 / 5,944 / 5,944 | 56,100 |
