# C-39 round 1 evidence

All test/check runs used:

```
KAKI_PORT_WEB=5200
KAKI_PORT_SIGNAL=5201
KAKI_PORT_UAT=5202
VITEST_MAX_WORKERS=2
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false
```

- `*.initial.log`: original targeted reproductions, run sequentially.
- `*.final.log`: corrected targeted runs, run sequentially; all six files passed.
- `generate.log`: repo UI generator; specimen changed, tokens.css byte-identical.
- `*-history.log`: read-only git attribution.
- `typecheck.log`: `pnpm exec tsc -b tsconfig.build.json` (pass; no output).
- `eslint.log`: `pnpm exec eslint` on six changed TypeScript files, including retained DOM test, `--max-warnings 0` (pass; no output).
- `design-lint.log`: `pnpm run lint:design` (pass).
- `combined.log`: single invocation of `pnpm exec vitest run apps/web packages/ui packages/platform games/tabao-rush/src/rules/bots.test.ts --exclude '**/*.dom.test.ts'`.

Browser-launch failures from tests with incorrect non-DOM filenames are recorded, not successful browser runs. The team browser test was moved intact to the DOM layer after identifying this. `layout-fixtures.test.ts` also has two incorrectly classified browser tests. `assets/dist/manifest.json` is absent in this worktree, explaining the atlas publication fixture failure; no generated assets were fabricated or assertions bypassed.
