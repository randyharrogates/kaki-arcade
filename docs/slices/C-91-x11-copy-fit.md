# C-91 — X-11 copy and header fit

Requirement IDs: TR-061, TR-064, PLAT-022.

Goal: correct the cook-count plural and keep phone header status within its own ellipsis box.

## Causes and changes

- The cook-picker footer appended the literal `cooks` to every count. It now uses `cook` for one and `cooks` otherwise, with explicit one- and two-player unit cases.
- The full status in the reported Results state is `Questions: 10`: `selectionStatus()` uses the focused settings field's label and `fieldSummary()`. The status is plain text in a span, with the full string already retained in `aria-label` and `title`.
- C-53's original shared header layout was landscape-only, but the current C-66/C-68 rules already provide portrait header and status ellipsis. This is not a missing portrait declaration. The nested status box previously used normal block layout inside a clipped heading. The change makes the heading a one-column grid with a `minmax(0, 1fr)` track, so its text child has an explicit shrinking track before the parent clips it. It applies to Results, scoreboard and menu in both orientations. No tokens or spacing change.
- The supplied portrait still appears to show all of `Questions: 10`, despite the recorded 204 px scroll width in a 115 px box. The exact browser cause of that discrepancy is not proven without the integrator's browser reproduction; the grid change needs that validation before closure.
- `Place =1st` is intentional: `games/rabakz/src/rules/views.ts` prefixes `=` when scores are tied; D-312 explicitly specifies `=1st` for tied phone Place. No change.

## Acceptance and UAT hand-off

Cook footer: one cook / two cooks. Header status: fits or visibly ellipsises, full text in both accessible label and title, at 390×844, 667×375, 844×390 and 932×430 in Results, scoreboard and menu.

Integrator DOM test: `apps/web/src/phone-results-fit.dom.test.ts` already covers all four sizes, but its fixture currently uses Teams on/off and Circle to start rather than Questions. Extend its fixture to include `Questions: 10` and a deliberately long status; assert the status's own computed nowrap/hidden/ellipsis rules and matching title/aria-label. Also run `phone-leader-header-fit.dom.test.ts` for menu/scoreboard coverage and X-11 step 07 with visual review.

The requested X-14 `X-11*.ts` does not exist; inspected `uat/slices/X-11-tv-selection.mjs` instead. Its step 07 calls `labelClipped()` in `tools/uat/hit-box.ts`. Contrary to the brief's description, that implementation rejects any overflowing text range and explicitly rejects ellipsis overflow. A correctly visible ellipsis will still fail that assertion. Integrator should reconcile it with the stated fit-or-ellipsis acceptance; no external-worktree files changed here.

## Verification

Targeted non-DOM tests: cook-picker.test.ts, phone-menu.test.ts, header-status.test.ts — 3 files, 22 tests passed. Added a pure CSS guard for the bounded status track and full-text title/aria-label checks. Both TypeScript checks, changed-file ESLint and design lint are recorded in the evidence file.

## Close-out

Implementation ready for integrator review and browser validation; visual fit is not claimed verified. No git commands, network, installations, DOM tests, UAT or performance runs. No separate app fault established during this work.

## Requests

Integrator: verify the grid change against the reported 115/204 px discrepancy and capture the four viewport/state combinations above; reconcile X-11's strict clipping helper with ellipsis acceptance. Shared trackers and commits remain with the integrator under the explicit no-git brief.
