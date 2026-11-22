# C-75 — Cook-picker heading fit

## Goal and requirements
Restore the non-menu cook-picker heading's pre-C-74 width while retaining the menu leader's full Menu and Leave actions and visible status glyph (CTRL-001, CTRL-005, TR-061, TR-064).

## Acceptance
- `Songkok · ○ to take` fits without internal heading overflow at 390×844, 667×375 and 844×390.
- Menu headers retain C-74's separate status track, compact glyph, full action widths and existing touch targets.
- No assertions in either DOM regression test change; all dimensions use existing tokens.

## Cause and diff
C-74's second status selector matched every phone game header containing a heading. Its specificity beats the kit's portrait selection-remote selector, which places status in column 2. Moving status to column 3 makes that auto track intrinsic rather than empty and subtracts its width from the two equal flexible tracks. Only portrait gameplay changes: landscape already places status in column 3.

Scope that second selector to `.phone-game-page[data-menu="true"]`. Keep the original, lower-specificity column-3 selector, nested action `right: auto`, and compact menu word/gap rules. The kit again wins for portrait gameplay, exactly as before C-74; menu status still wins over the kit and stays separate from its heading.

Extend `packages/controller-kit/src/header-fit.test.ts` with a CSS-text guard that checks the high-specificity heading/status rule is menu-scoped and retains column 3 / row 1. It strips comments before inspecting selectors. This guards the cascade boundary; browser geometry remains the integrator's check.

## Geometry from the CSS
These are CSS-derived track calculations, not browser measurements. Assume the fixtures' zero safe-area insets. Let **L** be the intrinsic connected-status width (21 px icon + 5 px gap + rendered word width). Font metrics determine the word width, so CSS alone cannot supply an exact numerical L.

The cook-picker fixture has `data-console-controls="true"`, no menu actions and no direct header action. Left padding is 13 px; right padding reserves 89 + 21 = 110 px. The final header rule declares `minmax(0, 1fr) minmax(0, 1fr) auto auto`, with three 8 px gaps. Column 4 is empty (0 px). Available track width is therefore viewport width − 147 px.

| Viewport | C-74 tracks 1 / 2 / 3 / 4 (px) | C-75 tracks 1 / 2 / 3 / 4 (px) |
| --- | --- | --- |
| 390×844 | (243 − L)/2 / (243 − L)/2 / L / 0 | 121.5 / 121.5 / 0 / 0 |
| 667×375 | (520 − L)/2 / (520 − L)/2 / L / 0 | unchanged |
| 844×390 | (697 − L)/2 / (697 − L)/2 / L / 0 | unchanged |

At 390×844 the heading regains L/2 px; status shares column 2 as it did before C-74. The existing heading rule still keeps it in row 1, column 2. This restores the known passing pre-C-74 placement rather than claiming a newly measured separation of gameplay heading and status.

For menu headers, both before and after this fix, side padding totals 26 px and gaps total 24 px. With **A** the in-flow action group's intrinsic width, tracks are `(W − 50 − L − A)/2`, the same again, `L`, `A`. At 390 and 667 px, compact status makes L = 21 px, leaving each flexible track `(319 − A)/2` and `(596 − A)/2` respectively. At 844 px each is `(794 − L − A)/2`. Menu and Leave each retain their 89 px minimum width and the group's existing gap; neither is newly squeezed by this change. The nested action offset correction remains intact.

## Validation
- Targeted non-DOM `header-fit.test.ts`: 16 tests passed. The first guard run failed because its selector reader included a CSS comment; stripping comments fixed the guard, then the rerun passed.
- `pnpm exec tsc -b`: passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on the changed TypeScript file: passed. CSS is covered by design lint; ESLint has no CSS configuration.
- `pnpm lint:design`: passed (749 files).
- Every Vitest invocation used `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.
- No DOM tests, UAT, performance, installs, network or git commands run. No browser-fit or screenshot pass is claimed.

## Integrator UAT script
Run and inspect these DOM files:
- `games/tabao-rush/host/cook-picker.dom.test.ts`
- `apps/web/src/phone-leader-header-fit.dom.test.ts`
- `apps/web/src/phone-results-fit.dom.test.ts`
- `apps/web/src/phone-coverage.dom.test.ts`
- `apps/web/src/rabakz-phone-polish.dom.test.ts`
- `apps/web/src/tabao-tutorial.dom.test.ts`

Check the cook-picker heading at all three viewports and the leader/follower menu headers, including full Menu/Leave widths and the compact ✓ status. Save and inspect screenshots under `uat/evidence/C-75-cook-picker-heading-fit/`; the leader fixture supports `KAKI_EVIDENCE_DIR`. Evidence status is recorded there in `REPORT.md`.

## Out of scope
Game rules, new layout dimensions, test assertion changes, shared trackers, protected documents, dependencies and lockfile.

## Close-out
The selector scope and non-DOM guard are complete with permitted checks passing. Browser geometry, screenshots and independent review remain with the integrator. No commit made, as requested.

## Requests
Integrator: run the six DOM files above, inspect the evidence, and record review and shared tracker updates before closure.
