# C-34 round 3 checks

PLAT-020, PLAT-023; D-348, D-352. Commands ran sequentially, each below 15 minutes, with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false; Vitest used VITEST_MAX_WORKERS=2.

- Targeted Vitest: 11 files, 236 tests passed: phone-menu, menu-controller, phone, host, pause-level, settings-screen, pause-menu-dispatch, controller-kit/layout-renderer, platform/game/conformance-private, ui/generated and ui/contrast.
- After tightening the rendered heading test and extending the shared shell heading prop to ComponentChildren: phone-menu, controller-kit/shell and ui/generated passed (3 files, 24 tests). The rendering test passed again after the final route changes (1 test).
- `pnpm exec tsc -b tsconfig.build.json`: passed after correcting the host's optional-adapter narrowing and new test types.
- ESLint on all changed TypeScript/TSX files: passed; the final panel change was checked separately and passed. An intermediate invocation included phone.css, which ESLint does not configure; rerun with the supported TS/TSX paths passed without warnings. CSS is checked by design lint.
- `pnpm run lint:design`: passed, 679 files scanned.
- `git diff --check`: passed.
- UI token generator regenerated tokens.css and specimen.html; generated consistency tests passed.

The existing UI contrast test does not cover composited disabled-control opacity. `opacity-contrast.txt` records 0.38 compositing over light marble and dark felt, including their treatment paints, for D-pad, stick outline and Circle/Cross. These inactive controls do not meet all active-control contrast minima; do not interpret passing UI contrast tests as visual approval of the dimmed controller.

No full workspace verify, DOM/browser tests, screenshots, commits, merges or network calls. No DOM test written. Visual acceptance remains pending the batch-UAT list in docs/slices/C-34-menu-controller.md, including the non-leader light/dark screenshots and leader driving picker with D-pad.
