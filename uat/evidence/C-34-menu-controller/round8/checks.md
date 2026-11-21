# C-34 round 8 checks (CTRL-002, PP-005, PLAT-023; D-348, D-352)

All final checks exited 0. Each command ran individually and sequentially with `VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. An initial unit run omitted these environment overrides; the final logs below replace that run. No git, DOM or browser tests, commits, snapshot updates or full-workspace verify.

| Command | Result | Raw log |
| --- | --- | --- |
| `pnpm exec vitest run packages/platform/src/game/placement-regression.test.ts` | Tests  3 passed (3) | [packages_platform_src_game_placement-regression.txt](packages_platform_src_game_placement-regression.txt) |
| `pnpm exec vitest run packages/platform/src/game/private-placement.test.ts` | Tests  27 passed (27) | [packages_platform_src_game_private-placement.txt](packages_platform_src_game_private-placement.txt) |
| `pnpm exec vitest run packages/platform/src/game/phone-placement.test.ts` | Tests  2 passed (2) | [packages_platform_src_game_phone-placement.txt](packages_platform_src_game_phone-placement.txt) |
| `pnpm exec vitest run packages/platform/src/game/layout.test.ts` | Tests  26 passed (26) | [packages_platform_src_game_layout.txt](packages_platform_src_game_layout.txt) |
| `pnpm exec vitest run packages/platform/src/game/lone-option.test.ts` | Tests  12 passed (12) | [packages_platform_src_game_lone-option.txt](packages_platform_src_game_lone-option.txt) |
| `pnpm exec vitest run packages/platform/src/game/picture-grid.test.ts` | Tests  4 passed (4) | [packages_platform_src_game_picture-grid.txt](packages_platform_src_game_picture-grid.txt) |
| `pnpm exec vitest run packages/platform/src/game/conformance.test.ts` | Tests  24 passed (24) | [packages_platform_src_game_conformance.txt](packages_platform_src_game_conformance.txt) |
| `pnpm exec vitest run apps/web/src/layout.test.ts` | Tests  55 passed (55) | [apps_web_src_layout.txt](apps_web_src_layout.txt) |
| `pnpm exec vitest run packages/controller-kit/src/layout-renderer.test.ts` | Tests  39 passed (39) | [packages_controller-kit_src_layout-renderer.txt](packages_controller-kit_src_layout-renderer.txt) |
| `pnpm exec vitest run apps/web/src/menu-controller.test.ts` | Tests  7 passed (7) | [apps_web_src_menu-controller.txt](apps_web_src_menu-controller.txt) |
| `pnpm exec vitest run apps/web/src/phone.test.ts` | Tests  106 passed (106) | [apps_web_src_phone.txt](apps_web_src_phone.txt) |
| `pnpm exec tsc -b tsconfig.build.json` | Exit 0, empty output | [typecheck.txt](typecheck.txt) |
| Changed-file ESLint (command below) | Exit 0, empty output | [eslint.txt](eslint.txt) |
| `pnpm run lint:design` | Exit 0 | [design-lint.txt](design-lint.txt) |

ESLint command:

```sh
pnpm exec eslint packages/platform/src/game/phone-placement.ts packages/platform/src/game/private-placement.ts packages/platform/src/game/private-placement.test.ts apps/web/src/phone-coverage.dom.test.ts apps/web/src/phone-menu-panel.tsx --max-warnings 0
```

Initial ESLint output (exit 1, corrected by explicitly typing the observable host-message array):

```text

/Users/randy/projects/personal/web-apps/kaki-arcade-wt/C-34/apps/web/src/phone-coverage.dom.test.ts
  238:44  error  Unsafe return of a value of type `any`  @typescript-eslint/no-unsafe-return

✖ 1 problem (1 error, 0 warnings)

```

Final ESLint output is empty (zero bytes); the raw file is preserved. Design lint real output:

```text
$ node tools/lint_design.mjs
design lint passed: 697 file(s) scanned
```

The placement regression passes against the existing snapshot, which was not edited. Added two compact stick/two-face geometry checks (390 × 844 and 375 × 667). The existing menu test covers both variants at four sizes, scale 1, floors, containment and separation.

Integrator: run phone-coverage.dom.test.ts to exercise non-leader Right/Choose through createPhone to the observed peer transport. Pause no longer focuses a Paused dialog, so the former dialog-to-Menu focus assertion is inapplicable; reconnect-to-Menu focus coverage remains. PhoneMenuPanel has hooks and Web Animations dependencies, with no standalone state reducer or non-DOM rendering harness: first-frame unavailable/initialOpen coverage is requested in integrator phone-menu DOM checks. No visual acceptance is claimed. Inspect the dimmed stick zone’s two edges in batch UAT; if cluttered, recolour the dashed border with the ink token instead of adding an outline.
