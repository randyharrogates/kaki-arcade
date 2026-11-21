# T-14a round 5 checks (TR-052, TR-058)

No git commands, commits, installs, DOM or browser tests. Checks ran
sequentially. pnpm commands used PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false
and VITEST_MAX_WORKERS=2.

- Targeted run: pnpm exec vitest run games/tabao-rush/src/rules/versus.test.ts games/tabao-rush/src/conformance.test.ts games/tabao-rush/src/levels/levels.test.ts.
  Initial result: 111 passed, 2 failed (113 total), 284.14 seconds.
  Levels and co-op conformance passed. Both failures were new fixture errors:
  watcher results read kitchens before initialisation; the adjacent-counter
  fixture lacked a separate fallback floor. Both fixtures were corrected.
- Focused rerun: pnpm exec vitest run games/tabao-rush/src/rules/versus.test.ts -t 'oversized team|occupied planned|late sabo|co-op round-end'.
  Passed 5 selected tests, 35 skipped, 442 ms. This reran both corrected
  failures and the new end-of-round regressions; all 113 requested cases
  passed across the initial run and focused rerun.
- pnpm exec tsc -b tsconfig.build.json: passed after final fixture edits.
- pnpm exec eslint games/tabao-rush/src/rules/game.ts games/tabao-rush/src/rules/versus.ts games/tabao-rush/src/rules/versus.test.ts --max-warnings 0: passed.
- pnpm run lint:design: passed, 676 files.
- Standalone PERF-040 harness (the slice note round-4 command, with
  T14A_EVIDENCE=1 solely to refresh perf.json): passed, 12,600 samples per
  arena. Refreshed perf.json was read back and matches these results.

| Arena | p95 ms | p99 ms |
| --- | ---: | ---: |
| arena-1 | 0.024833 | 0.051708 |
| arena-2 | 0.017042 | 0.026291 |
| arena-3 | 0.018542 | 0.026625 |

All p95 values are below 1.67 ms; all p99 values are below 3.34 ms.
Round-4 checks remain historical evidence in checks-round4.md.

Watchers keep required result rows, score zero, and rank by that score.
The 5–3 regression passes checkResults, places the watcher eighth, and
places the three losing cooks fifth. The contract requires every player
in results, so omitting watchers is not permitted.

The throughput evidence remains a supply ceiling only. End-to-end two-star
play stays open for T-14c bots / TV UAT, and root pnpm perf dispatch remains
an integrator request outside this lane.
