# T-12b round 3 evidence

Current candidate: branch `issue/T-12b-bots-every-level`, HEAD `f882f65c` plus
`round3-source.patch`; no agent commit. Source hashes: `round3-source-sha256.txt`.

- `round3-every-level-verified.log`: 26/26 pass; coverage, floors, scaling,
  human plate, idle-human access, frozen replays and focused regression fixtures.
- `round3-matrix-verified.log`: 59 pass, 7 ordinary failures. All seven are two
  dishes below round 1, one beyond the authorised tolerance; see
  `round3-exceptions.md`. No failing case is skipped or marked expected-fail.
- `round3-matrix.json`, `round3-summary.json`, `round3-comparison.md` and
  `round3-dishes-table.md`: complete round-1 → round-3 data and PERF-040 samples.
- `round3-trolley-verified.log`: 24/24 pass, zero stuck bots; minimum 67 trolley
  moves, maximum 54 ticks on track and 311 ticks for a cook's longest still spell.
- `round3-parity-verified.log`: 1/1 pass.
- `round3-levels-verified.log`: 68/68 pass, including purity scanning.
- `round3-tsc-final.log`: TypeScript build passes.
- `round3-eslint-final.log`: changed-file ESLint passes, zero warnings.
- `round3-bots-verified.log`: 61 pass, 1 authorised expected stars failure;
  strict mean-dish growth and spawn-seed minute-progress assertions pass.

D-344 checks were strictly targeted to the six named Vitest files, one command at
a time, with a 1,200-second process-group deadline, VITEST_MAX_WORKERS=2,
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false, and ports 6280/6281/6282. No whole suite,
DOM/browser test, install, network operation or commit was run. Performance is
local Node whole-step timing, 37,800 samples per level excluding seed 808 warm-up;
it is not a quiet-machine milestone run.

The sole test edit after the 26-case run removed the unused `checkRecipe` import
reported by ESLint; test bodies and simulation behaviour are unchanged. Final
source hashes include that lint correction. Other `round3-*` logs are exploratory
candidates and are not acceptance evidence. Round 1 and round 2 below are historical.

# Historical round-2 evidence

Current frozen-source evidence: `round2-vitest.log`, `round2-typescript.log`,
`round2-eslint.log`, `round2-design.log`, `source-sha256.txt`, `round2-matrix.json`,
`round2-summary.json`, and `comparison.md`. The source snapshot is uncommitted.

`round1-matrix.log` / `.json` were measured on the round-1 implementation at
4cfed497 before editing source. Copied `t12b-*` logs are historical round-1 checks.
Other round2 logs are exploratory iterations, not current acceptance evidence.

Commands run sequentially, with a 1,200-second process-group deadline per command:

- `pnpm exec vitest run games/tabao-rush --exclude '**/*.dom.test.ts'`
- `pnpm exec tsc -b tsconfig.build.json`
- `pnpm exec eslint` on the six changed TypeScript files, `--max-warnings 0`
- `pnpm run lint:design`

`check-runner.py` records the environment and deadline. Every required check used
VITEST_MAX_WORKERS=2, PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and ports 6280/6281/6282.
No DOM/browser test, network, installation or commit was performed. Timed bot
steps were measured beside other jobs and the second Vitest worker.
