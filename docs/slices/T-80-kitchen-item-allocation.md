# T-80 · Reduce kitchen inventory allocations

PERF-001, TR-041

## Close-out

The eight-cook headless allocation profile attributed approximately 16 KB per step to the kitchen state module. The production trace separately captured minor collection during play, including a 16.4 ms event 126 seconds into the shift. The trace records timings and cannot identify the allocating function.

The item enumerator now builds one sorted output array. Held items, counters, floor piles, flights, queued returns, sabo and prepared station contents keep their item identities and ordering. The kitchen bots and public view both use this function. The isolated 40-station probe measured approximately 44% fewer allocated bytes per call. [Probe and measurements](../../uat/evidence/T-80-kitchen-item-allocation/measure.md)

Review: clean. The independent reviewer checked all eight item sources, older snapshots and preservation of input collections.

## Requests

Compare a complete eight-cook production round after integration with the recorded renderer trace. The isolated allocation measurement establishes no end-to-end frame or collection result.

The item, station and versus suites passed all 82 tests, including deterministic one- and eight-cook conformance and all three team arenas. Changed-file lint passed.
