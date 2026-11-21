# C-37b — TV selection, round 1

Requirements: PLAT-020, PLAT-023, PLAT-025, TR-061. Decisions: D-355, D-359, D-352, D-350, D-360. C-37a's cook picker remains unchanged.

## Built

- Team selection uses the existing menu input route and selection-remote shell. Each authenticated phone moves its own outlined seat marker through existing quadrants without wrapping. Automatic entry balancing, team capacity, last-member refusals and start validation remain authoritative.
- Leader Circle starts from the default Start focus. The leader's D-pad focuses Start or a player; Circle picks up that player, the stick moves the held marker, and Circle drops it. Cross returns to the picker. TV pointer activation picks up/drops the same marker. Non-leaders cannot pick up other markers, start or back out.
- Settings focus is host-owned and visible in the expanded game tile. Up/Down follows row order, Left/Right edits values, multi-select opens in the tile, and Cross returns to rows. Circle on Start uses existing schema validation, including invalid category combinations. The real Rabakz schema supplies 15/20/30-second limits. Teams remains unavailable for Ali Bomb.
- Phones use controllers and one status instead of team buttons, a move-player roster or GameSetup in Options. Non-leader settings controllers remain visible and dimmed. Gameplay answer/card/cook/level controllers stay game-owned.
- Rabakz scoreboard Circle travels through the menu route into the existing leader Continue action, preserving layout/view revisions. The TV names Circle; phones render no Continue option. The only Rabakz file changed is `games/rabakz/host/Results.tsx`.
- Focus movement uses the base token duration and ease-in-out, with scaled TV coordinates. Stick input tracks directly and reduced motion omits animation. The focus follower observes input/layout changes and has no animation-frame loop. Host updates preserve the stick latch.

Game-neutral app pieces: `tv-selection.ts` (quadrant adjacency and settings navigation), `TVSelectionFocus.tsx` / `tv-selection.css` (focus follower), the registry's optional `menuContinue` action mapping, and selection state in the app-owned opaque `TeamSetupView`. No platform/controller-kit package or shared game contract was changed.

## Validation

Checks use `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. No git, installs or network commands were run. No authored/updated DOM test was executed. The prescribed merge command unexpectedly selected two pre-existing browser tests without the `.dom.test.ts` suffix; both failed at Chromium launch before assertions, as detailed below. Results and the merge-layer totals are recorded in `uat/evidence/C-37-tv-selection/checks.txt`. Targeted checks passed: 13 files / 388 tests, TypeScript, changed-file ESLint and design lint (714 files). The one merge-layer invocation reported 179 files passed / 1 failed; 2,589 tests passed / 1 skipped / 2 failed. Its only failures are the two Chromium-launch tests in untouched `apps/web/src/layout-fixtures.test.ts` (sandbox MachPort permission denied), not implementation failures. The raw output is `uat/evidence/C-37-tv-selection/merge-layer.txt`; the merge suite was not rerun.

Process exception: an early lint attempt overlapped the still-running Rabakz conformance test. It was caught and reported; subsequent checks ran serially. An initial typecheck was also inadvertently launched twice before its first tool session was retained. Failed development checks were corrected; final results below refer to the completed checks.

The board rebuild was attempted but fails because `tools/boards/board_tv_selection.py` reads the absent sibling `R-22/games/rabakz/src/index.ts`. The checked-in board and its Cook/Team/Settings rules were read. No board or shared decision file was changed.

## Batch UAT

Deferred DOM files to run (authored/updated, not executed):

- `apps/web/src/four-teams.dom.test.ts`: fixed quadrants, safe margins, reduced motion, phone controllers at 390 × 844 and 844 × 390.
- `apps/web/src/team-polish.dom.test.ts`: outlined marker focus/pickup, direct movement, reduced motion and safe margins.
- `apps/web/src/phone-setup.dom.test.ts`: identified/dimmed watcher controller, leader settings status, no phone setup buttons.
- `apps/web/src/game-setup-host.dom.test.ts`: real host expanded tiles, settings/identity golden proportions, multi-select and Rabakz time changes.
- `apps/web/src/game-setup.dom.test.ts`: real settings content, visible multi-choice focus and reduced-motion focus updates.

Manual batch list:

1. Two/three/four teams: verify balanced entry, every quadrant edge, absent Green at three teams, own-marker identity, capacity/last-member refusal, disconnect/rejoin and leadership handover.
2. Leader: default Circle starts; D-pad selects another player's marker, Circle picks it up, stick moves it, Circle drops it; return focus to Start. Non-leader Circle/Cross must not start/back out. Confirm TV pointer/keyboard equivalents.
3. Rabakz: focus Questions, Categories, Time per question, Difficulty, Teams, Start in reading order. Exercise all time limits, multi-select toggling and Cross, invalid category/length combinations, refusal text and blocked Start. Check Ali Bomb's real settings and unavailable Teams.
4. Scoreboard: leader Circle continues; other phones cannot continue; stale layout/view presses do nothing; automatic continuation remains unchanged. Confirm no phone Continue option and no answering/card-grid regression.
5. Inspect 1920 × 1080 TV safe margins and both phone orientations, including long names/refusals, golden settings allocation, focus motion during tile entrance/resizing and reduced motion. Record screenshots and inspect them before visual sign-off.
6. Run the existing batch performance/UAT checks; verify no held-stick tween or repeated movement and no new host/controller transfer or frame-budget regression.

## Close-out

Implementation, targeted verification and static checks are complete. The merge-layer run has only the two unrelated Chromium-launch failures described above. Browser/visual/performance batch UAT and independent integrator review remain pending. No commit or repository tracker changes were made, as requested.

## Requests

- Integrator: review the leader D-pad focus refinement needed to replace the phone's Move players roster while leaving the stick dedicated to moving markers. Record the accepted refinement in the shared decision log; this lane cannot edit that file.
- Integrator: repair the board generator's obsolete R-22 sibling path when convenient, then rebuild the board.
- Integrator: classify `apps/web/src/layout-fixtures.test.ts` as browser coverage so the non-DOM merge command can exclude it correctly.
- Run the deferred DOM/manual batch checks, inspect evidence and reconcile this slice with R-23 before marking requirements complete.

## Round 2 — integrator DOM findings

Requirements: PLAT-006, PLAT-020, PLAT-023, PLAT-025; D-355, D-359. No git, commits, installs, network or browser/DOM tests were run.

1. The four-teams phone fixture now loads the real controller route’s layout, Rabakz controller, buttons, stick and shell styles. Its existing minimum-target/viewport assertions still cover 390 × 844 and 844 × 390, including the status header.
2. Removed the row-count-dependent mirror columns and conflicting expanded-tile overrides. Explicit grid placement keeps picture, metadata and Who’s in in the smaller identity column, and settings in the φ-width column. The identity uses a bounded golden-aspect picture and four-by-two compact roster, also for Wok Kaki without settings. Start/Back remains one row. Real-route DOM assertions now check one-column settings, title below picture, roster within identity and the actual settings/identity column ratio at all three TV sizes.
3. Player text is a block with an explicit token line-height; names retain their existing `title={player.name}` and single-line ellipsis. Refusal feedback is a sibling of the mirror, anchored to the tile content below the roster, so its appearance cannot move the player cards. The original two-line/name-title/feedback-clearance assertion remains intact.
4. TV heading and hints name Circle/Cross for phone and gamepad leaders. A local keyboard leader retains Enter/Esc hints. Setup-flow runtime strings were searched for phone-choice instructions; the obsolete start-on-phone copy was in the picker heading. Updated the generic setup and picker-header DOM copy expectations.

### Round 2 validation and Close-out

Targeted non-DOM tests passed serially: game-setup 17, team-setup 21, host 46, phone 108 (192 total). TypeScript build, ESLint on all six changed TypeScript/TSX files, and design lint (714 files) passed. The single requested merge-layer run passed: 179 files, 2,588 tests passed and 1 skipped (2,589 total), with both DOM tests and `layout-fixtures.test.ts` excluded. Logs are under `uat/evidence/C-37-tv-selection/round-2/`.

### Round 2 Requests

Integrator: rerun `four-teams.dom.test.ts`, `game-setup-host.dom.test.ts`, `game-setup.dom.test.ts` and `picker-header.dom.test.ts`; inspect both phone orientations and all three TV sizes, including Ali Bomb and Wok Kaki. Geometry is corrected by code inspection; browser validation remains pending in this sandbox.
