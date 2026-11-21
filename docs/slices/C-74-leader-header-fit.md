# C-74 — Leader scoreboard header fit

## Goal
Keep the Rabakz scoreboard leader's Menu and Leave clear of the heading and connection status (PLAT-022, CTRL-001, CTRL-005; D-375, D-407).

## Acceptance
- At 667×375, 844×390 and 390×844, heading, status and header actions have non-intersecting visible boxes.
- Menu and Leave remain available to the scoreboard leader. The gameplay follower retains its existing Menu-only header.
- Compact menu headers show a status glyph with a full accessible name before the heading yields to labelled ellipsis.
- Header buttons retain the 34 px visual height, at least 89×68 px hit areas within the viewport, and the existing 21 px play reserve.

## Cause and change
The header has two shrinkable identity/heading tracks, followed by intrinsic status and action tracks. The leader's `.phone-menu-actions` reserves both buttons' widths in flow. C-72 made nested actions `position: relative`, but Menu still inherited the gameplay `.phone-session-button` `right: 13px` offset. Relative positioning shifts the painted button without changing its grid reservation, moving it into the status track. The single Leave action does not inherit that offset. Direct gameplay actions remain absolute and use the header's existing padding reserve.

Clear `right` on nested menu actions only. At widths up to 667 px, menu status uses its glyph without the word or unused flex gap; portrait already hid the word. The shell status now always has its complete accessible name, including reconnecting/lost states. String headings have a title when deliberately ellipsised; menu heading copy already has an aria-label and title. All spacing and action dimensions continue to use the existing tokens. No pure layout logic changed.

## Validation
- `packages/controller-kit/src/shell.test.ts`: 13 tests passed, including accessible names for all three link states.
- Both type-checks (`tsc -b tsconfig.json`, `tsc -b tsconfig.build.json`): passed.
- Changed-file ESLint and design lint: passed.
- DOM tests, UAT and performance were not run, as instructed. No screenshots or browser-fit pass is claimed.

## Integrator UAT script
Run `apps/web/src/phone-leader-header-fit.dom.test.ts`. It renders the real GameController and portal actions for leader and follower scoreboard states at all three requested sizes, checks labels or named ellipsis/glyph collapse, visible-box intersections, and button/::after hit-area unions inside the viewport. Picture loading is stubbed because it does not affect header layout.

Rerun existing `apps/web/src/phone-coverage.dom.test.ts`, `apps/web/src/phone-results-fit.dom.test.ts`, `apps/web/src/phone-controller-resize.dom.test.ts` and `apps/web/src/rabakz-phone-polish.dom.test.ts`. Replay R-19's scoreboard with two connected phones and inspect landscape and portrait screenshots, including the exact 844×390 failure case. Save screenshots under `uat/evidence/C-74-leader-header-fit/`.

## Out of scope
Game rules, follower action policy, shared trackers, protected documents, dependencies and lockfile.

## Round 2 — DOM fixture build harness
The integrator reports that all six existing phone DOM files pass with the round-1 app fix. The new header fixture's browser dependency imported host/game session code requiring `virtual:rabakz-bank-index`.

Read `phone-results-fit.dom.test.ts` and `rabakz-phone-polish.dom.test.ts`. Reused the Results fixture's in-memory Vite/Preact build settings, production `import.meta.env.DEV` define, and `phone-browser.ts` / `phone-demo.ts` boundary stubs. This keeps app-only session dependencies out of the header bundle without inventing virtual-module data. Kept the integrator's image stub scoped to `/apps/web/src/controller-images.ts`; the Wok Kaki module is unaffected. The rendering, CSS injection and browser lifecycle follow the existing Results harness. Every round-1 assertion and all three viewport sizes remain unchanged, for both leader and follower. No round-1 app code was changed.

Round-2 validation: both `tsc -b tsconfig.json` and `tsc -b tsconfig.build.json` passed; ESLint on the changed TypeScript files and design lint passed. ESLint does not configure CSS (an initial invocation including `phone.css` reported an ignored-file warning); design lint covers it. Commands used `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. No DOM/browser runs or git writes were performed. Fixture bundling and geometry still require integrator execution; no new browser pass or screenshot evidence is claimed.

## Round 3 — Portrait status track precedence
The integrator reports round 2 builds and runs, with leader and follower passing at
667×375 and 844×390. At 390×844 the leader's heading overlaps the status glyph.

The controller kit's portrait selection-remote rule places the status in column 2.
Its `:has(.ka-controller-heading)` specificity beats the app's column-3 override,
so the status shares the heading track despite the existing `minmax(0, 1fr)`,
`min-width: 0` and ellipsis rules. Added an app selector matching that specificity;
the later app rule now keeps status in column 3. The original selector remains for
headers without headings. Compact status still yields its word first and retains
its accessible name; the heading can then truncate within its own track. No extra
line, hidden heading or change to Menu, Leave, their D-407 targets, the 50 px bar,
or the 21 px play reserve is needed. No token values changed.

The DOM test now asserts the 50 px header height and, when `KAKI_EVIDENCE_DIR` is
set, creates that directory and saves one viewport still before each geometry
assertion: `header-<width>x<height>-<leader|follower>.png` (six on a complete run).
This also leaves a still for the failing case if an assertion stops the run.

Round-3 validation: both `tsc -b tsconfig.json` and `tsc -b tsconfig.build.json`
passed, as did changed-file TypeScript ESLint and design lint. Commands used
`VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.
No DOM/browser runs or git writes were performed. Portrait geometry and the new
still capture await integrator execution; no new screenshot or browser pass is claimed.

## Close-out
Implementation and permitted static/unit checks complete; browser geometry and visual review remain for the integrator. No git writes performed.

## Requests
Integrator: execute the named DOM coverage and inspect the scoreboard stills before closing this issue. Record any decision/tracker updates through the integration lane.
