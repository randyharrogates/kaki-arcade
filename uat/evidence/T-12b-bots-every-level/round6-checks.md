# Round-6 review fixes

TR-053, TR-006, TR-052; D-363, D-366, D-344. Items 2 and 5–9 implemented.
Items 1, 3 and 4 remain integrator-owned as instructed. No git commands, commits,
DOM/browser tests, dependency changes or shared-tracker edits.

All checks ran one at a time with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. Final sequence used ports 6280/6281/6282
and a 1,200-second per-command deadline; none timed out. Commands and durations
are in `round6-results.json` (the initial TypeScript failure is retained there).

| Check | Result | Evidence |
|---|---|---|
| bots.test.ts | 61 passes, 1 authorised stars expected failure | round6-bots.log |
| bots-every-level.test.ts | 32/32 | round6-every-level.log |
| bots-round2-matrix.test.ts | 66/66 | round6-matrix.log |
| trolley-bots.test.ts | 24/24; zero stuck bots | round6-trolley.log |
| l1-parity.test.ts | 1/1 | round6-parity.log |
| levels/levels.test.ts | 68/68 | round6-levels.log |
| tsc -b tsconfig.build.json | Pass after fixture typing correction | round6-tsc-final.log |
| ESLint --max-warnings 0, all three changed TypeScript files | Pass | round6-eslint-final.log |
| Design lint | Pass | round6-design-final.log |
| Focused partial-food, unchanged-plans, two-kitchen tests | 3/3 | round6-focused-final.log |

`round6-comparison.json` compares every dish count against `round5-matrix-final.json`:
**66 matrix cells and 32 every-level whole rounds, zero moved cells**.
The pinned 2/809/8 cell remains 16; no regression dump was emitted.
The machine-readable matrix is `round6-matrix.json`.

PERF-040 assertions remain diagnostics. All eight levels retain 37,800 measured
samples and pass p95 ≤ 1.67 ms / p99 ≤ 3.34 ms; maxima are 0.69625 / 0.903875 ms.
See `round6-perf.json`. These measurements do not establish allocation or GC-pause
results; formal `pnpm perf`/GC assessment remains for the integrator's batch.

The first focused fixture attempt lacked an empty plate and was corrected before
the final suites. The preliminary bots run passed before final readiness/count
edits settled; `round6-bots-preliminary.log` is historical, not final validation.
After all six final suites passed, TypeScript rejected an optional `kitchens`
property in the new identity fixture. Its fallback is now an empty array; the
prepared fixture already has kitchens, so this changes no tested simulation.
The three focused tests, TypeScript, ESLint and design lint were rerun sequentially
and passed. The whole-round and matrix simulations were not rerun after that
fixture-only typing correction. Final source hashes are `round6-source-sha256.json`.
