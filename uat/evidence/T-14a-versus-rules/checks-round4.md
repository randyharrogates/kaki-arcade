# T-14a round 4 checks (TR-052, TR-058; D-347)

Branch: issue/T-14a-versus-rules, base 3e07e75d. No commits, installs,
network, DOM or browser tests. Reviewed and retained the interrupted round's
partial edits. Checks ran sequentially under D-344; pnpm commands used
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false, with VITEST_MAX_WORKERS=2 for
Vitest, TypeScript and ESLint.

- `pnpm exec vitest run games/tabao-rush/src/rules/versus.test.ts games/tabao-rush/src/conformance.test.ts games/tabao-rush/src/levels/levels.test.ts games/tabao-rush/host/screen.test.ts`: passed, 4 files / 125 tests, 347.39 seconds.
- `pnpm exec tsc -b tsconfig.build.json`: passed, including the referenced versus PERF-040 harness.
- `pnpm exec eslint games/tabao-rush/src/rules/game.ts games/tabao-rush/src/rules/versus.ts games/tabao-rush/src/rules/versus.test.ts --max-warnings 0`: passed.
- `pnpm run lint:design`: passed, 676 files.
- `node --import ./tools/perf/hooks.mjs games/tabao-rush/perf/versus.ts`: passed; 12,600 samples per arena, p95 <= 1.67 ms and p99 <= 3.34 ms assertions passed.
- `git diff --check`: passed.

| Arena | p95 ms | p99 ms |
| --- | ---: | ---: |
| arena-1 | 0.017792 | 0.032791 |
| arena-2 | 0.016709 | 0.027167 |
| arena-3 | 0.020083 | 0.035708 |

This PERF run validates the documented command; prior perf.json is retained.
The throughput JSON files are supply ceiling checks only. Fixture-assisted
three-star scores do not establish end-to-end two-star play; that remains open
for T-14c bots / TV UAT. Root pnpm perf integration remains the exact request
in the slice note's round-4 close-out, outside this lane.

Round-2 score-conflict evidence is historical. See the round-3/4 close-outs in
docs/slices/T-14a-versus-rules.md for the published-score tie and decisive-player
ranking fixes.
