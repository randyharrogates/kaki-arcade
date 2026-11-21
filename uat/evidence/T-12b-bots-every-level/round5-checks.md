# Round-5 final checks

TR-053, TR-006; D-333; D-344. All final checks concern the restored starting policy. No successful fix is claimed.

| Check | Result | Evidence |
|---|---|---|
| Comparison matrix | 65 pass; 1 fails (16 < 17) | [round5-matrix-final.log](round5-matrix-final.log) |
| Every-level / plate / idle-person / dish coverage / stillness | 30/30 pass | [round5-every-level-final.log](round5-every-level-final.log) |
| Bots / all-bot spawn minute progress | 61 pass; 1 existing expected failure | [round5-bots-final.log](round5-bots-final.log) |
| Trolley bots | 24/24 pass; zero stuck bots | [round5-trolley-final.log](round5-trolley-final.log) |
| Level-1 parity | 1/1 pass | [round5-parity-final.log](round5-parity-final.log) |
| TypeScript build | Pass | [round5-tsc-final.log](round5-tsc-final.log) |
| ESLint bots.ts --max-warnings 0 | Pass | [round5-eslint-final.log](round5-eslint-final.log) |

PERF-040: whole step, team 8; 37,800 measured samples per level over seeds 809–811, with 808 warm-up excluded. No performance sampling overlapped another assistant-started check.

| Level | p95 ms | p99 ms |
|---|---:|---:|
| 1 | 0.154 | 0.186 |
| 2 | 0.224 | 0.268 |
| 3 | 0.217 | 0.257 |
| 4 | 0.220 | 0.270 |
| 5 | 0.272 | 0.308 |
| 6 | 0.319 | 0.384 |
| 7 | 0.340 | 0.425 |
| 8 | 0.339 | 0.447 |

All p95 values pass 1.67 ms; all p99 values pass 3.34 ms. Every-level team-eight minimum: 10 dishes; maximum measured stillness: 6.483 s. All-bot progress includes spawn seeds 4 and 12 (the unchanged suite checks seeds 0–19, with and without the human).

The initial parity and TypeScript invocations briefly overlapped; their logs are retained as `round5-parity-overlap.log` and `round5-tsc-overlap.log`. Both passed and were then repeated sequentially as the final logs above. All other final checks ran one at a time. Runner environment: `VITEST_MAX_WORKERS=2`, `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, assigned ports, 20-minute deadline; no timeout.

Source hashes match round 4 exactly. No tests, assertions or tolerances were edited. See [unsuccessful attempts and traces](round5-exceptions.md). No git commands, commits, DOM/browser tests, dependencies or shared-tracker changes.
