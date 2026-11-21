# T-14a round 2 checks

> Superseded historical evidence: the score contract conflict below was resolved
> by the round-3/4 close-outs in docs/slices/T-14a-versus-rules.md.
> Current validation: checks-round4.md. TR-055 remains an integration request.

Branch: issue/T-14a-versus-rules. No commits, network, installs or browser tests.
D-344 targeted checks only, VITEST_MAX_WORKERS=2,
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. Commands run one at a time except an
early typecheck accidentally overlapped the first conformance attempt; final checks
and benchmark ran sequentially. Long final commands used a 900-second subprocess
limit; arena conformance uses the repository correctness timeout helper.

- versus.test.ts: 30 cases passed across focused runs: 27 rule cases, three
  full-round arena conformance cases (each also exercises solo co-op). The first
  all-arena attempt needed its fixture corrected to select co-op for non-team init;
  the next run passed arenas 1/2 but arena 3 exceeded its fixed 120-second timeout.
  Arena 3 passed alone in 67.63 seconds after using conformanceTimeout(131404),
  based on the observed loaded-machine time. No performance budget changed.
- levels/levels.test.ts: 72 passed, including purity and restored invalid references.
- host/screen.test.ts: 15 passed.
- src/conformance.test.ts: 1 passed, full solo/eight-player co-op rounds.
- pnpm exec tsc -b tsconfig.build.json: passed after test typing fixes.
- pnpm exec tsc -p games/tabao-rush/perf/tsconfig.json: passed.
- ESLint all changed TS plus standalone perf script, --max-warnings 0: passed.
- pnpm run lint:design: passed (676 files).
- git diff --check: passed.

Supply scenario: throughput-arena-1.json and throughput-arena-3.json. Each has
four cooks per team, 12600 real steps, pantry consumption 27/26, raw scores
3174/3056 and three stars for both teams. Preparation and travel are supplied
by fixtures; supply/orders/service/expiry/star rules are real. This is a supply
ceiling check. End-to-end two-star play remains open for T-14c bots / TV UAT.

PERF-040: standalone script (outside unit discovery), Node v24.21.0; one complete
warm-up and one measured 12600-step round per arena, eight scripted human inputs.
Memory check before run: memory_pressure reported 60% free; vm_stat had 0
throttled pages. No other check from this task ran alongside the benchmark.

| Arena | p95 ms | p99 ms |
| --- | ---: | ---: |
| arena-1 | 0.009542 | 0.013834 |
| arena-2 | 0.009167 | 0.012000 |
| arena-3 | 0.009625 | 0.012333 |

Run: T14A_EVIDENCE=1 node --import ./tools/perf/hooks.mjs games/tabao-rush/perf/versus.ts
The native Node harness avoids importing the Vite/Vitest conformance kit.
These are local diagnostic timings; integrator owns quiet-machine release evidence.

## Outstanding integration work

- C-35 per-team maximum and reason "Teams hold up to 4"; interim game fallback
  keeps extras as watchers and metadata hides versus. Details in slice Requests.
- TR-055 first-co-op tutorial cannot be determined from current room totals/context;
  Wok Kaki has no registered saved record. App/platform change required.
- Ruling 4 conflicts with the platform equal-score/place contract.
  results-contract-conflict.json records actual checkResults failures for the
  requested 1001/4 vs 1000/4 ranking, both published as 250. Existing full-round
  fuzz cases pass but do not exercise this scored edge case. No contract or
  conformance check weakened.

Round 2 is not integration-clean until the tutorial and score contract are resolved.
