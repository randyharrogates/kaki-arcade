# T-80 on current Wok Kaki

The inventory scan used 44% fewer allocated bytes per call in the isolated probe. Across the full deterministic eight-player simulation, estimated game allocations fell 4.4%. The two live production rounds had the same median, p95 and p99 frame intervals.

| Measurement | Baseline, 479c54251 | Optimized, 3137ad09 |
|---|---:|---:|
| Allocated bytes per inventory scan, three runs | 10,631 / 10,622 / 10,636 | 5,908 / 5,908 / 5,908 |
| Game-attributed bytes per simulation step | 86,124 | 82,317 |
| Bytes per step attributed to the state module | 16,079 | 12,580 |
| Simulation step time, p95 | 0.0136 ms | 0.0138 ms |
| Live round duration | 211.88 s | 211.92 s |
| Host frame interval, median / p95 / p99 | 16.7 / 18.4 / 18.6 ms | 16.7 / 18.4 / 18.6 ms |
| Longest host frame / frames over 50 ms | 83.3 ms / 1 | 33.3 ms / 0 |
| Renderer minor collections, count / total / longest | 380 / 289.7 ms / 1.95 ms | 362 / 270.1 ms / 1.62 ms |
| Renderer major collections, count / total / longest | 78 / 109.4 ms / 2.02 ms | 74 / 103.4 ms / 2.23 ms |

The isolated probe used 40 stations and checked that both scans returned the same object references in the same order. All six checksums were 56,100. The repository's headless performance harness ran seed 808 for 12,601 steps on each revision. Both finished with hash `ddfda9378e8d7854`. Its V8 sampling estimate has a statistical error of approximately ±330 and ±323 game bytes per step respectively. Systematic sampling error is unknown.

The browser comparison used one traced production match per revision, in that order, with eight emulated phone controllers playing Zi Char Full House on the same Mac. The workload checked the live 3D stage and all eight cooks. Both runs used the same scripted input pattern and reached results. The counts and durations refer to top-level MinorGC and MajorGC spans on the host renderer's main thread during the round. One pair of rounds cannot establish that T-80 eliminated a long frame or caused the difference in collection counts. The OS did not report the display refresh rate, and tracing adds overhead. The formal frame gate was unassessed.

The 27 November renderer trace recorded a 16.38 ms minor collection. The current baseline peaked at 1.95 ms before applying T-80. Changes between those game versions prevent attributing the historical difference to this patch.

## Reproduction

Use a clean checkout for each recorded revision, the same locally generated assets, and the repository's Node 24 and locked dependencies. The original diagnostic scenario reads the older kitchen's atlas counters. The following overlay instruments the live stage just for this comparison. The original scenarios and texture checks stay available.

```sh
cp uat/perf/tabao-rush-console.mjs uat/perf/t80-kitchen-workload.mjs
cp uat/perf/tabao-rush-round-profile.mjs uat/perf/t80-round-profile.mjs
git apply /path/to/live-profile.patch
pnpm perf -- t80-round-profile --phones 8 --build production --host-browser chrome --headed --out "comparison-$(git rev-parse --short HEAD)"
node --expose-gc --import ./tools/perf/hooks.mjs --input-type=module -e "import { measureGame } from './tools/perf/headless.ts'; import { tabaoRush } from './games/tabao-rush/src/index.ts'; console.log(JSON.stringify(await measureGame(tabaoRush,8)))"
```

The measured values, commits and refresh checks are in [comparison.json](comparison.json). The individual frame intervals and GC start offsets and durations are in [baseline samples](baseline-samples.json.gz) and [optimized samples](optimized-samples.json.gz). The [workload overlay](live-profile.patch) and [isolated probe](measure.md) reproduce the inputs.
