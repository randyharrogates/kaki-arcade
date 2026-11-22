# C-90 — Co-op kitchen results

Requirements: TR-005, PLAT-025 (results), PLAT-022. Decision: D-430.

## Goal and acceptance

Show the kitchen's shared score and valid 0–3 stars in co-op, with all cooks represented and no competing players or teams. Preserve the existing layout, styles and D-131 fitting loop. Competitive players and teams retain their existing output.

## Cause and implementation

The TV built its headline from player places. Every co-op cook has place 1, so it announced an individual winner or a tie. It read team totals only in teams mode and ignored the co-op shared score and extras.stars.

Co-op now uses the approved star headlines, or “Kitchen closed” when stars are missing or invalid. Its score uses results.score with British number formatting and singular/plural points, followed by the valid star count. The Cooks badge group includes all cooks under the existing four-badge/+N rule. Each cook row retains four grid cells; place and personal score are empty and aria-hidden. Co-op team entries are ignored. The co-op fitting fallback equals its headline. No styles or tokens changed.

## Validation and evidence

Logs: `uat/evidence/C-90-coop-results/`.

- Targeted non-DOM `apps/web/src/results.test.ts`: 49 tests passed, covering stars 0–3, missing/invalid stars, co-op with team entries, shared scores, cook badge limits and competitive regressions.
- Both TypeScript checks passed; changed-file ESLint passed with zero warnings; design lint passed (761 files).
- The build type-check initially caught a possibly undefined array lookup; the headline now has an explicit fallback.

No git commands, network, installs, DOM tests, full verification, UAT or performance runs. No separate app fault found.

## Integrator UAT script

Reproduce T-17 rerun 11's solo results, then inspect co-op with 1, 4 and 8 cooks at stars 0–3 and tutorial results without stars. Confirm the full shared score/star line fits, the headline fits through D-131's size loop, cook names remain visible, and no places, per-cook scores or competing team rows appear. Check competitive players and teams still show their prior rankings.

Source evidence supplied in the brief: `../X-14/uat/evidence/T-17-one-level/rerun11-1122/22-host-tv-solo-results.jpg`. No new screenshots produced or visual acceptance claimed.

## Close-out and Requests

Implementation and requested checks complete; ready for integrator review. Please run browser coverage in `apps/web/src/host-keyboard.dom.test.ts` for TV results and inspect the co-op fixtures above, especially the longer shared score/star line. No DOM file was edited or executed. No commit was made because the brief prohibits git.
