# C-50 — final hint input mode, round 1

Requirements: PLAT-022, PLAT-024. Decisions: D-352 and the integrator's D-345 rule in the brief.

## Changes

- Added the pure `final-hint-mode.ts` transition and copy-selection helpers beside
  `selection-hints.ts`. A keyboard leader always gets keyboard copy. Otherwise the
  latest real TV key or seated phone action determines the copy.
- SessionSurface resets earlier keyboard use on entry to each final screen, and
  retains the mode when moving from that final screen to Results. Both Results and
  GameFinalHint consume the same computed boolean.
- HostDependencies now reports validated action/picker presses from connected,
  seated phones before routing them, including non-leader presses. The route
  subscribes directly so phone and key updates retain arrival order even when
  Preact batches rendering. Protocol traffic and unknown connections do not count.
- Synthetic/repeated keydowns and modifier-only Control/Alt/Meta/AltGraph/CapsLock/Fn
  do not change mode. Shift is the explicit C-18 compatibility exception. Real
  Playwright keyboard input is trusted; script-dispatched KeyboardEvents are not.
  Enter/Escape result handling is unchanged.

## First pre-match keydown investigation

Read X-14b's `uat/slices/C-18-final-hint.mjs` and
`tools/uat/tv-select.ts`, plus this worktree's tools/uat and app dispatch sites.
Before the first match C-18 calls `tvAction(h, leader, 'Next')` while finding
Ali Bomb. `tvAction` maps Next to `remotePress(..., 'Right', ...)`, which clicks
the phone's real remote. The app maps that to console-menu ArrowRight, routes it
through `host.ts` sessionInput and `dependencies.menuInput` in host-route.tsx,
then dispatches `new KeyboardEvent('keydown', ...)` on the active element/window.
This bubbles to the old window listener and latches keyboard copy. Select also
produces a synthetic Enter through this path. This explains the first-match
failure without any real TV keyboard use. The harness helper uses phone clicks,
not host keyboard presses. C-18's explicit host Shift occurs only after its phone
hint assertion.

There is a second synthetic key dispatch in host-route.tsx's gamepad polling
handler. Both sites remain necessary for navigation; neither can change this
hint now. No browser rerun was performed, so the historical event itself was not
captured anew; the source path above is established by code inspection.

## Validation

Passed, one check at a time, with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and
VITEST_MAX_WORKERS=2 for unit tests:

- final-hint-mode.test.ts: 4 tests; keyboard leader, initial phone, both input
  orders, synthetic/repeat/modifier filtering, Shift and new-final reset.
- host.test.ts: 49 tests after adding phone notification coverage (including
  non-leader, unknown connection and picker input).
- `pnpm exec tsc -b`.
- `pnpm exec tsc -b tsconfig.build.json`.
- ESLint on all five changed TypeScript files, zero warnings.
- `pnpm lint:design`: passed, 738 files scanned.

The type-checks and lint were repeated after replacing a render-delayed phone
counter with direct subscriptions to preserve input order. No DOM/browser tests,
UAT, perf, installs, network or git commands were run. No visual pass is claimed.
Text validation record: `uat/evidence/C-50-final-hint-mode/checks.txt`.

## Close-out

Implementation and requested automated checks complete. No commit: the round's
explicit instruction forbids git operations. Protected docs, trackers and
lockfile were not edited.

## Requests

Integrator: review and run the C-18 browser rerun, including phone → Shift → phone,
a non-leader phone press, Results copy and a second match's initial phone hint.
Record visual evidence and shared tracker updates during integration.
