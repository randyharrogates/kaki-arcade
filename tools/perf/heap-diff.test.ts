import { expect, it } from 'vitest';
import { diff } from './heap-diff.mjs';
it('diffs metadata-defined constructors including removed objects (PERF-030)', () => {
  const snapshot = (nodes: number[]) => ({ snapshot: { meta: { node_fields: ['self_size', 'name', 'type'], node_types: ['number', 'string', ['object']] } }, strings: ['A', 'B'], nodes });
  expect(diff(snapshot([8, 0, 0, 4, 1, 0]), snapshot([8, 0, 0, 16, 0, 0]))).toEqual([
    { constructor: 'object / A', countGrowth: 1, selfBytesGrowth: 16 },
    { constructor: 'object / B', countGrowth: -1, selfBytesGrowth: -4 },
  ]);
});
