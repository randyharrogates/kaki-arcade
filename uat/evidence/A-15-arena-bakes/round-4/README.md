# A-15 round 4 checks

Commands ran sequentially. No git, Blender process, renders, production packing,
DOM test, dependency install or full suite ran. Python unit tests use the repo's
unittest runner because python3 has no pytest module. Unit fixtures exercise
isolated temporary packing, as part of the explicitly requested Python suites.

| Check | Result | Log |
|---|---|---|
| unittest discover -s tools/assets -p test_arena_props.py | 1 passed | arena-props.txt |
| unittest discover -s tools/blender -p test_arena_props.py | 3 passed, Blender-free geometry | arena-geometry.txt |
| unittest discover -s tools/assets -p test_cook_body.py | 8 passed, 1 expected freshness failure | cook-body.txt |
| unittest discover -s tools/assets -p test_level_pipeline.py | 5 passed, including all three arena floor crops | level-pipeline.txt |
| pnpm exec vitest run games/tabao-rush/host/screen.test.ts games/tabao-rush/host/assets.test.ts | 42 passed | vitest.txt |
| pnpm exec tsc -b tsconfig.build.json | exit 0, empty stdout/stderr | tsc.txt |
| pnpm exec eslint games/tabao-rush/host/assets.ts games/tabao-rush/host/assets.test.ts games/tabao-rush/host/arena-bakes.dom.test.ts --max-warnings 0 | exit 0, empty stdout/stderr; lint only, DOM test not executed | eslint.txt |
| node tools/lint_design.mjs | exit 0, 694 files scanned | design-lint.txt |

PNPM commands used PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and
VITEST_MAX_WORKERS=2. The Python freshness test stops at arena 1; a subsequent
read-only check (arena-freshness.txt) confirms all three arena stamps differ.
This is expected after editing arena_props.py and the arena extraInputs; the
integrator must render to refresh them. No exemption was restored.

New play-phase screenshots and visual REPORT.md are pending the integrator's
run into uat/evidence/A-15-arena-bakes/play/. This folder records automated
checks only and claims no visual acceptance.
