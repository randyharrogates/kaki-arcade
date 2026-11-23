// Same text-only fixture: one line at each final step, title padding 2*5,
// panel height = 307 - 2*13, gaps = 2*13; panelMetrics shares slack equally.
const steps = [34,21,13], lineHeight = 1.3;
for (const [version,round] of [['main / rounds 1–5',Math.ceil],['round 6–8',x=>x]]) {
 const floors = steps.map((s,i)=>round(s*lineHeight)+(i===0?2*5:0));
 const slack = (307-2*13-2*13-floors.reduce((a,b)=>a+b,0))/3;
 console.log(JSON.stringify({version,steps,floors,slack,heights:floors.map(h=>h+slack)}));
}
