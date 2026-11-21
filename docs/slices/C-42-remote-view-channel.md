# C-42 — Fresh-room remote view channel

## Goal and requirements
Allow fresh-room phone remote presses to reach the TV shell before a game/private view exists (PLAT-020, PLAT-025, PLAT-006).

## Acceptance
- Null-revision console-menu and console-settings-* actions pass the fresh view channel.
- Numeric revisions remain fenced; game actions with null revisions remain refused.
- A phone message passes through real browserDependencies and its real viewChannel into createHost menuInput without a DOM.

## Changes and send audit
- view-channel.ts allows null revisions only for console-menu and console-settings-* in addition to the existing remove-player/rejoin-seat exceptions. Host authentication and setup checks remain authoritative.
- phone.ts Settings sends now use null instead of 0.
- console-menu already uses teamSetup.revision, then gameViewRevision, then null; retained to preserve setup fencing.
- remove-player and rejoin-seat already use null and their existing room exceptions; unchanged.
- console-pause/resume/quit retain game layout/view revisions: these operate on a running or paused game, not a fresh room.
- Game layout actions retain their actual layout/view revisions; held input uses the game input sender. teamInput requires teamSetup and its revision. Neither bypasses view fencing.
- picker-input uses its own picker revision and is not a view-channel action. set-name and other phone lifecycle messages are not game-view actions; unchanged.

## Validation
All requested checks ran sequentially with VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false:
- tsc -b tsconfig.build.json: passed.
- ESLint on phone.ts, view-channel.ts, view-channel.test.ts and browser.test.ts: passed.
- Vitest on view-channel.test.ts and browser.test.ts: 28 tests passed across 2 files.
- Design lint: passed, 727 files scanned.

The non-DOM browser test injects the transport only, attaches a phone, sends hello, verifies Settings reaches the host callback, opens the picker via a phone picker-input, and verifies a null-revision ArrowRight reaches host menuInput. browser.ts production code is unchanged.

## UAT script
Integrator: create a fresh room, pair a leader phone, open the TV picker, move its highlight using the phone, then return to the lobby and exercise TV Settings. Confirm stale team/game controls remain refused. Capture TV and phone evidence in the slice evidence folder.

## Out of scope
Game control admission, host rights policy, UI changes and unrelated revision handling.

## Close-out
Implementation and requested automated checks pass. No DOM/browser runs, git commands, installs or network operations were run. Browser UAT and independent review remain with the integrator. Evidence: uat/evidence/C-42-remote-view-channel/REPORT.md.

## Requests
Integrator to run and visually review the fresh-room browser UAT and commit after review, per the brief's no-git constraint. No implementation outside the lane is requested.
