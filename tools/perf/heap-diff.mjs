import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
/** @typedef {{snapshot:{meta:{node_fields:string[],node_types:(string[]|string)[]}},nodes:number[],strings:string[]}} Snapshot */
/** Self sizes only: does not calculate retained sizes or dominators.
 * @param {Snapshot} snapshot */
export function constructors(snapshot) {
  const { node_fields: fields, node_types: types } = snapshot.snapshot.meta;
  const name = fields.indexOf('name'), size = fields.indexOf('self_size'), type = fields.indexOf('type');
  if ([name, size, type].some(i => i < 0) || snapshot.nodes.length % fields.length) throw Error('Invalid snapshot node metadata');
  const names = types[type];
  if (!Array.isArray(names)) throw Error('Missing node type names');
  /** @type {Map<string, {constructor:string,count:number,selfBytes:number}>} */
  const groups = new Map();
  for (let i = 0; i < snapshot.nodes.length; i += fields.length) {
    const key = `${names[snapshot.nodes[i + type] ?? -1] ?? 'unknown'} / ${snapshot.strings[snapshot.nodes[i + name] ?? -1] ?? 'unknown'}`;
    const group = groups.get(key) ?? { constructor: key, count: 0, selfBytes: 0 };
    group.count++; group.selfBytes += snapshot.nodes[i + size] ?? 0; groups.set(key, group);
  }
  return groups;
}
/** @param {Snapshot} before @param {Snapshot} after */
export function diff(before, after) {
  const a = constructors(before), b = constructors(after);
  return [...new Set([...a.keys(), ...b.keys()])].map(key => ({ constructor: key, countGrowth: (b.get(key)?.count ?? 0) - (a.get(key)?.count ?? 0), selfBytesGrowth: (b.get(key)?.selfBytes ?? 0) - (a.get(key)?.selfBytes ?? 0) }));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [before, after] = process.argv.slice(2);
  if (!before || !after) throw Error('Usage: node --max-old-space-size=4096 tools/perf/heap-diff.mjs before.heapsnapshot after.heapsnapshot');
  /** @type {unknown} */ const first = JSON.parse(readFileSync(before, 'utf8'));
  /** @type {unknown} */ const last = JSON.parse(readFileSync(after, 'utf8'));
  const rows = diff(/** @type {Snapshot} */ (first), /** @type {Snapshot} */ (last));
  console.log('Top 30 by self-size growth (bytes; not retained size)');
  console.table([...rows].sort((a, b) => b.selfBytesGrowth - a.selfBytesGrowth).slice(0, 30));
  console.log('Top 30 by count growth');
  console.table([...rows].sort((a, b) => b.countGrowth - a.countGrowth).slice(0, 30));
}
