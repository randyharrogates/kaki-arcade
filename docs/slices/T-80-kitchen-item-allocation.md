# T-80 · Reduce kitchen inventory allocations

PERF-001, TR-041

## Close-out

The eight-cook headless allocation profile attributed approximately 16 KB per step to the kitchen state module. The production trace separately captured minor collection during play, including a 16.4 ms event 126 seconds into the shift. The trace records timings and cannot identify the allocating function.

The item enumerator now builds one sorted output array. Held items, counters, floor piles, flights, queued returns, sabo and prepared station contents keep their item identities and ordering. The kitchen bots and public view both use this function. The isolated 40-station probe measured approximately 44% fewer allocated bytes per call. [Probe and measurements](../../uat/evidence/T-80-kitchen-item-allocation/measure.md)

Review: clean. The independent reviewer checked all eight item sources, older snapshots and preservation of input collections.

## Requests

The requested comparison is complete on the current-main issue branch. Two full eight-controller production shifts used the same live 3D stage and input routine. Host frame intervals were 18.4 ms at p95 in both rounds. A seed-matched simulation produced identical final states and used 4.4% fewer game-attributed bytes per step with the change. The historical 16.4 ms collection did not recur in the current baseline. [Measurements and reproduction](../../uat/evidence/T-80-kitchen-item-allocation/current-main.md)

The item, station and versus suites passed all 82 tests, including deterministic one- and eight-cook conformance and all three team arenas. Changed-file lint passed.

The current-main rerun passed 88 of 89 inventory, station, versus and conformance tests, including the one- and eight-cook whole-match check. The existing TR-054 solo selector membership replay remained unfinished at 40,000 steps on both revisions. TypeScript, changed-file ESLint and design lint passed. Review: clean for the current implementation and the before/after evidence.
