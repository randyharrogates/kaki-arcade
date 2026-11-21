# C-58 — Remote fit at 667 × 375

## Goal and requirements

Fix selection-remote overflow and header action overlap for CTRL-001, CTRL-002, D-355 and D-394, preserving D-051/D-053 floors.

## Acceptance and scope

The engine uses the measured play container below the header, excludes safe-area padding and the optional wake row, and has no decorative scroll overflow. Header actions have a 34 px visual box inside the 50 px bar and a 55 px transparent target ending only 5 px into the minimum 8 px play margin. Selection D-pad cells retain 89 × 68 px and the two faces retain 110 px, including narrow portrait placement.

No browser/DOM tests, UAT, performance runs, network, installs, dependencies, git operations, shared trackers, contracts or lockfile changes. Existing game layouts that cannot physically fit their floors are a limitation, described below.

## Cause and implementation

Opened the supplied R-04 rerun-5 failure screenshot. The current route already measures `phone-game-controls.getBoundingClientRect()` and observes it; it does not calculate the area by subtracting a guessed header height.

The renderer's decorative `.ka-layout-surface` copied the entire shell's border box into the smaller engine, using a negative top offset. At the reported engine top of 29 px, its bottom was `375 - 29 = 346`, against the engine's 304 px height: exactly 42 px of scroll overflow. At the intended 50 px origin it still extended 21 px through the wake row. A hidden scrolling ancestor moving by that 21 px explains the observed origin of 29 px; that scrolling trigger is an inference from the geometry and source, not browser instrumentation in this round. Safe-area insets are not the cause of that decorative overflow.

`surfaceBox` now gives the decorative element the engine's own border box and transfers the shell offset into background positioning. Explicit shell-sized gradient images retain the existing treatment's pitch and alignment. Crossfade surfaces still retain opaque paint. No clipping workaround hides oversized controls.

`remoteFrameStyle` shares header, wake and action dimensions with the pure fixtures. The phone header uses a single 50 px grid in either orientation, with one-line status. Header actions paint at 34 px; their transparent pseudo-elements supply 55 px targets. The late selectors include the shell so Menu's earlier 55 px visual minimum cannot override the fix. The old flow border is removed to let the 34 px row plus 8 px top/bottom padding occupy exactly 50 px.

The narrow selection fallback previously used the viewport-scaled 89 px face floor at 375 × 667. Movement plus two faces now retains 110 px in the row packer and its stacked movement fallback. Other packing policies and contracts are unchanged.

## Verification and evidence

Sequential checks with `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, `VITEST_MAX_WORKERS=2`:

- Eight targeted unit files: 130 tests pass. Includes header-fit, renderer, shell, phone-menu, phone-placement, private-placement, placement-regression and conformance-private. Existing snapshots are unchanged.
- `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json`: passed.
- Changed-file ESLint: zero warnings. Design lint: passed, 742 files scanned.
- `before-fix.txt`: temporarily restoring only the old decorative-box assignment makes the renderer's 667 × 375 regression fail (375 px surface versus 304 px required). Fixed code restored before the passing run.
- Header fixtures exercise 568 × 320, 667 × 375, 844 × 390, 932 × 430, 390 × 844, 375 × 667 and 430 × 932, each with/without the wake row and with zero/8 px safe insets. They compute area, action visual/target boxes, part bounds and scroll extent through the geometry and placement functions used by the shell/renderer. They check selection floors and action clearance. Existing fixtures cover answer/grid/stick layouts at 667 and 844.

Evidence: `uat/evidence/C-58-remote-fit-667/`. These are pure geometry and mocked-renderer checks, not measured browser scrollHeight/clientHeight results.

## UAT handoff

Integrator: repeat R-04 setup at 667 × 375. Check engine top is at the header's bottom, no scroll range, fully visible Up, and Leave's painted edge ends within the bar. Check transparent targets against all control bounds. Repeat lobby/picker, paused Menu/Players/Leave, gameplay, portrait selection, wake unavailable/available and devices with safe-area insets. Check background pitch/alignment through layout/private-panel crossfades and theme changes.

## Close-out and Requests

The reported decorative overflow and header visual overlap are fixed with passing targeted regression coverage. Independent review and visual UAT remain pending; no commit was made, as requested.

The brief's universal game-controller fit claim remains unfulfilled: a 4 × 4 card grid requires at least 272 px vertically for its four 68 px rows alone, before gaps/margins. At 568 × 320, a 50 px bar leaves 270 px even without the wake note. Existing fallback scales impossible layouts, which can reduce rendered floors. Existing four-face ring policies also retain their prior D-384 sizing. This round does not claim that every game controller meets a 110 px rendered face floor at every requested size. Integrator decision required: authorise an alternative game-neutral arrangement for impossible layouts, or revise the supported game-controller geometry. Do not treat the selection-remote matrix as proof of universal gameplay fit.
