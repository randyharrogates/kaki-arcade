# C-66 — Phone felt coverage

## Goal

Restore continuous Ali Bomb felt while retaining C-58's bounded, non-scrolling controller area.

## Requirement IDs

PP-005, CTRL-001, CTRL-002.

## Acceptance

- The decorative felt painter has the shell's box, background position and resolved gradient size.
- Decorative overflow is clipped to the layout engine without adding a scroll container.
- Header geometry, target floors and bounded remote placement remain intact.
- The existing phone coverage DOM predicate and its deliberate regression checks remain unchanged.

## Cause and implementation

C-58 (`d13724cc`) changed `.ka-layout-surface` from a shell-sized element at the shell origin to an engine-sized element via `surfaceBox`. At 667 × 375, the existing unit fixture has a 667 × 304 engine starting 50 px below the shell. The painter consequently became 667 × 304 at that inset, with background position `calc(0px + 0px) calc(0px + -50px)`, instead of the shell's 667 × 375 box and `0px 0px` position. The coverage predicate requires every copied felt painter to have the shell's box and matching background sizing/position; it rejects that smaller painter independently of its intended origin adjustment.

The renderer now places the shell-sized `.ka-layout-surface` inside a transparent, engine-sized `.ka-layout-surface-clip`. The wrapper uses `overflow: clip`, so the decorative child cannot contribute overflow to the remote area or introduce a scrolling element. The child retains the shell origin, size, position and shell-resolved auto gradient dimensions. Controls remain siblings outside the decorative clip; their layout and animation bounds are untouched. Scaled layouts retain the existing transparent-surface behaviour so the shell alone paints their treatment. Layout crossfades still animate the same opaque surface, and private crossfade covers still sample its shell-aligned texture.

C-58's `remoteArea`, `surfaceBox`, header actions, shell rules and placement calculations are unchanged. Its geometry/header tests remain passing. `surfaceBox` is no longer used for the actual painter; the bounded wrapper now supplies the clipping responsibility.

## Checks

All checks run sequentially with `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`; Vitest uses `VITEST_MAX_WORKERS=2`.

- Controller unit tests: 8 files, 132 tests passed. Includes layout-renderer, header-fit (the remote-geometry checks), controller-layout-checks, layout-label, motion-parts, motion-step, panel-ink and selection-contrast.
- Web selection: all 83 non-`.dom.` test files; 82 files passed, 1 failed; 880 tests passed, 2 failed. `layout-fixtures.test.ts` contains two browser tests despite its filename. They attempted Chromium launch and failed before assertions because macOS sandbox denied `bootstrap_check_in` (`MachPortRendezvousServer`, permission denied 1100). No browser rerun attempted. This was an inadvertent browser invocation through the requested filename selection.
- `pnpm exec tsc -b`, `pnpm exec tsc -b tsconfig.build.json`, ESLint on changed TypeScript files and design lint: passed. Design lint initially flagged the literal offset in the regression assertion; after deriving it from fixture rectangles, the affected 41-test file, ESLint and design lint passed.
- No `.dom.test.ts`, UAT, performance, install or network command run. No git mutation or commit.

## UAT script (integrator)

Run `apps/web/src/phone-coverage.dom.test.ts`, including its three viewport sizes and deliberate coverage regressions. Verify continuous felt at grid/play edges and below the grid, fitting K-09 targets and no controller scrolling. Capture phone screenshots at each size and inspect the felt joins. Rerun the two browser cases in `apps/web/src/layout-fixtures.test.ts` in an environment that permits Chromium.

## Out of scope

Game rules, shell/header redesign, placement changes, shared trackers, dependencies and design tokens.

## Close-out

- Code: `packages/controller-kit/src/layout-renderer.ts`, `packages/controller-kit/src/layout.css`.
- Regression: `packages/controller-kit/src/layout-renderer.test.ts`, “PP-005 CTRL-001 clips a shell-sized felt painter and retains its opaque paint during layout crossfade”. It asserts the bounded clip wrapper, shell-sized painter geometry, opaque crossfade and theme refresh.
- Evidence: `uat/evidence/C-66-phone-felt-coverage/REPORT.md`.
- Implementation ready for independent review; browser coverage, visual inspection and scroll verification remain integrator work. No claim of DOM/UAT completion.

## Requests

Integrator: run the unchanged phone coverage DOM test and inspect screenshots/scroll bounds; run the two browser cases noted above. No contract or dependency requests.

## Round 2

### Cause and change

D-051 requires every in-play header action to offer at least 89 × 68 px. C-58's `remoteFrameStyle()` supplied `--remote-action-target: 55px`; the 34 px visible button plus its pseudo-element therefore offered only 55 px vertically. `headerAction()` now provides a 68 px target (55 + 13), and the common Menu/session/header-action rule enforces the 89 px width floor. Their visible buttons remain 34 px high inside the single 50 px header. The header stacks above the board so the extended target remains reachable over the non-interactive wake note.

The board reserves the 21 px φ spacing token above play, clearing the target's 18 px extension below the bar. `remoteArea()` supplies the matching top and reduced height to the pure geometry fixtures; the renderer measures the reduced play box and passes it to the existing platform placement. No control floor is reduced and no platform packing special case is needed. Selection remotes retain `PHONE.face`, including portrait's stacked selection fallback. C-53's status-column packing remains unchanged.

When present, the wake note uses its existing 22 px row above play, sharing the reservation rather than adding another row below play. Pure geometry uses `max(21, remoteWake)`. This preserves C-58's smallest 568 × 320 selection canvas with wake/safe areas, which cannot accommodate two separate reservations while retaining its floors. Without a wake note the board uses a 21 px top margin; both arrangements stay within the shell and retain the clipped shell-sized felt painter from round 1.

### Checks

Checks ran one at a time with the round 1 environment settings.

- `header-fit.test.ts`: 15 passed. Covers 89 × 68 targets and rectangle non-overlap at 667 × 375, 844 × 390 and 390 × 844; landscape game fixtures include the Ali Bomb grid. Both wake states are covered, alongside existing seven-size safe-area/selection/no-scroll checks and CSS consumption assertions.
- Platform `phone-placement.test.ts`: 5 passed, including all three requested selection sizes with `PHONE.face` retained and no header-target overlap.
- Platform `private-placement.test.ts`: 38 passed, including status-row/column placement.
- Controller `layout-renderer.test.ts`: 41 passed, including round 1 felt coverage geometry.
- All 82 browser-free web test files: 879 tests passed. Excluded `layout-fixtures.test.ts`, whose two cases launch Chromium, as established in round 1.
- Both `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json` passed. ESLint on changed TypeScript passed. Design lint passed after expressing the 68 px expected target as its token sum rather than a spacing literal.
- The integrator's `phone-coverage.dom.test.ts` edit was preserved. No DOM/browser tests, full verify, UAT, performance, installs, network or git mutations were run.

### Close-out and Requests

Round 2 code: `apps/web/src/phone.css`, `packages/controller-kit/src/remote-geometry.ts`. Pure regressions: controller-kit `header-fit.test.ts`, platform `phone-placement.test.ts`. Evidence: `uat/evidence/C-66-phone-felt-coverage/ROUND-2.md`.

Integrator: rerun phone coverage DOM checks; inspect Menu/session/header-action hit areas and no overlap, the single visible header bar, C-53 status placement and scroll bounds at the requested sizes. Also inspect the wake note above play with wake-lock unavailable. Browser/UAT completion remains unclaimed; no contract, dependency or tracker change requested.
