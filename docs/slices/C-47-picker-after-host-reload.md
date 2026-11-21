# C-47 — Picker Circle after host reload

## Goal and scope

Restore the leader's TV picker remote after the host reloads while the phone remains open.
Requirements: PLAT-020, PLAT-023 (D-355), NFR-REL host recovery. Platform shell only;
no game code, protocol changes, UI changes or dependencies.

Acceptance: with a retained nonzero phone view revision and a freshly recreated host/view
channel, Circle reaches the authenticated host menu callback and opens the highlighted game.
Setup and gameplay controls retain their existing revision fencing.

## Finding

This is an app fault. Inspected C-15 rerun 4 images 66–71 in the supplied X-14 evidence
folder: the host recovers its lobby and leader, then displays a highlighted Console test
picker tile; the leader displays the remote. The supplied log reports five unsuccessful
Circle attempts at `tools/uat/tv-select.ts:45`, called by the expand action at line 109.

`phone.ts` retains `gameViewRevision` across disconnect/rejoin and picker-state updates.
Previously `controllerInput` used that numeric revision for every console-menu action,
including the lobby picker. `browser.ts` creates a new `viewChannel()` for each host peer.
Its `latest` mapping starts undefined. Shell roster/settings projections do not populate
that mapping. `view-channel.ts:receive` rejects the retained numeric revision, returning
null; browser wiring then passes null to the host, so `sessionInput` never dispatches the
menu key. Before reload, the original channel still has the matching revision mapping.
C-45 preserved that mapping across settings projections but did not cover a host restart.

This is independent of picker readiness, input sequence numbers or layout revisions: the
regression waits for the recovered lobby and picker and fails at the missing menu callback
before the fix. The wire action is dropped by view-revision validation.

## Change and regression

`phone.ts` now sends `viewRev: null` for lobby console menus without a team/setup view.
This uses the existing shell-control exception in viewChannel. Team/setup uses its current
revision; paused/results/game menus keep their game revision. Host authentication, phase
checks and leader checks are unchanged.

`picker-integration.test.ts` now wraps fake transports with the production viewChannel
send/receive seam (previously absent). It delivers multiple revisioned views, keeps the
phone alive, stops/recreates the host from shared storage, waits for rejoin, opens the
picker and presses Circle via `controllerInput`. It verifies the authenticated Enter
callback and the transition to start. The callback stands in for TV keyboard activation;
no DOM or browser runs. `phone.test.ts` updates the existing C-45 regression to expect the
shell revision rather than the previous game's numeric revision.

## Validation

- Before fix: targeted picker integration test failed with zero menu callback calls.
- After fix: phone, picker integration and view-channel tests passed, 127 tests total.
- After lint fixture cleanup: picker integration passed again.
- `pnpm exec tsc -b`: passed.
- ESLint on the three changed TypeScript files: passed after fixture corrections.
- Design lint: passed, 735 files scanned.

Commands used `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.
Evidence summary: `uat/evidence/C-47-picker-after-host-reload/validation.md`.

## UAT hand-off

Integrator rerun: start a game, reload only the TV, wait for the recovered lobby and
phone rejoin, open Pick a game, press the leader's Circle. Capture the highlighted picker
and expanded start screen; verify subsequent Back and Choose. UAT was not run in this
round, as instructed. Browser visual behaviour after the fix remains for the integrator.

## Close-out

Cause reproduced and platform fix implemented; targeted checks passed. No git commands,
commit, network, installs, DOM/browser tests, full verify, UAT or perf runs were performed.
No protected documents or shared trackers were edited.

## Requests

Claude: independently review, run the host-reload UAT above, and update shared trackers
and commit/integrate as appropriate. No additional product decision is needed.
