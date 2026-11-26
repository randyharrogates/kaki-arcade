import assert from 'node:assert/strict';
import type { Item } from '../../games/tabao-rush/src/rules/state';

type Sample = Omit<Item, 'id' | 'place'>;

/** Placement changes IDs and locations on the item, its portions and its side cup. */
function appearance(item: Sample): unknown {
  return JSON.parse(JSON.stringify(item, (key, value: unknown) =>
    key === 'id' || key === 'place' ? undefined : value)) as unknown;
}

export function assertAppearance(actual: Item, expected: { name: string; sample: Sample }, location: string) {
  assert.deepEqual(appearance(actual), appearance(expected.sample), expected.name + ' ' + location);
}
