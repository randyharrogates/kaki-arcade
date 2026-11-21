# T-17 round 1b permitted checks

All checks ran sequentially with VITEST_MAX_WORKERS=2 and a ten-minute limit per invocation.
No browser, DOM test, UAT or perf scenario was run. No visual or performance pass is claimed.

| Check | Result | Log |
|---|---|---|
| Tabao Rush Vitest, excluding `**/*.dom.test.ts`, `**/layout-fixtures*`, `**/team-polish*` | 41 files, 441 tests passed; 316.91 s | round1b-vitest.txt |
| `pnpm exec tsc -b tsconfig.build.json` | passed after final source/script edits | round1b-tsc.txt |
| ESLint on all changed TypeScript/MJS files since HEAD's parent, `--max-warnings 0` | passed | round1b-eslint.txt |
| `pnpm run lint:design` | passed; 585 files | round1b-design-lint.txt |
| Focused `one-level.test.ts -t 'TR-051 completes\|TR-056 late'` after type fixes | 5 passed, conformance filtered out | round1b-focused.txt |
| `git diff --check` | passed | — |

Full-test command:

```sh
VITEST_MAX_WORKERS=2 pnpm exec vitest run games/tabao-rush --exclude '**/*.dom.test.ts' --exclude '**/layout-fixtures*' --exclude '**/team-polish*'
```

The initial full run failed on two obsolete drink assumptions and on a conformance script
that acknowledged Ready only at step zero. All three were fixed before the passing run.
See the slice note for the integrator's exact browser commands and remaining evidence work.
