# T-12b round 2 evidence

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
