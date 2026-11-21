# T-22 validation evidence

- `unit-tests.log`: 3 targeted non-DOM test files / 19 tests passed.
- `typecheck.log`: `pnpm exec tsc -b` passed (empty output).
- `typecheck-build.log`: workspace build failed at unchanged `host.ts:95` and `game-setup.test.ts:327`.
- `eslint.log`: changed-file ESLint passed (empty output).
- `design-lint.log`: design lint passed.

The data-only image leaf has no dependencies. The source-graph regression checks the phone declaration loader and its transitive dependencies for rules paths. No browser or DOM tests were run; C-09 UAT remains for the integrator.
