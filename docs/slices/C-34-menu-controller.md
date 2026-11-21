# C-34 — Console menu controller (round 2)

Requirements: PLAT-006, PLAT-011, PLAT-020, PLAT-023, PLAT-030, CTRL-001; D-348 and D-352. Disconnect behaviour retains PLAT-035 / D-301 and D-321; phone results retain D-209 / D-210.

## Built

Authenticated console-menu actions stay outside the game's input stream. The host rejects all non-leader keys before forwarding on leader-owned screens. The route uses the extracted dispatchMenuKey function to check authority and the focused element's real data-leader-only/data-resume attributes before dispatching a bubbling keyboard event. During ordinary pause any seated player can move focus, change both volumes and resume; only the leader can Quit. During disconnect wait only the leader can carry on/resume. Team assignment refuses console-menu keys, even after Settings was open; settingsOpen and latestSettings clear before settingsView's early return.

Phone menu controls are dimmed and inert outside pause for non-leaders, with “<leader> chooses”. The controller header keeps the seat/name and Leave. Results put each phone's own Place and Score in the heading, with the existing team toggle reachable under Options. Leader result choices use the menu controller. During pause, the header's Players action opens the player list with the leader's Remove buttons. During disconnect wait that list opens automatically, and the countdown remains in the heading. Connection loss retains the blocking reconnect veil and offers Leave.

Circle chooses and Cross goes back. The actual TV Results hints now use those shapes, and both Results and GameFinalHint say “The leader chooses with their phone”. results.tsx changes are limited to these glyphs and copy, leaving C-35's team work alone. Settings restores “Leader controls”.

The focus follower includes role=button, animates left/top/width/height without scaling the outline, observes size changes, and measures again when the focused element's ancestor entrance animations finish. Reduced motion keeps the immediate state change.

Screen coverage:

- Pause and results/final podiums in the results phase: every connected seated phone has the menu; during pause everyone can operate the permitted actions.
- Picker/start and Settings: every phone shows the menu controller. Non-leaders see it dimmed; the leader drives TV focus and retains picker/setup choices under Options where the TV cannot edit game settings.
- Intermediate scoreboards without TV actions and gameplay selection screens retain their game layouts, including grids, answers, cook choice and leader level selection. The route's shared controllerLayout function is tested to return those actual layouts rather than a menu.
- Leave remains in ordinary phone pages, console-menu headers and the reconnect veil outside playing.

### Stick and D-pad floors

Where the game's layout contains a stick, the menu includes both stick and D-pad beside Circle/Cross. Both map to the same arrows; a held stick direction sends once until neutral or a direction change, matching D-pad presses.

The game-neutral packer omits unused face-diamond rows/columns when more than one movement control is present. Relative face-button centres, dimensions and target floors remain unchanged; the partial diamond simply uses its occupied bounds. Both 667 × 286 and 844 × 301 play areas pass with both movement controls. Standard single-movement layouts keep their existing packing.

## Checks

Checks ran sequentially with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false; Vitest also used VITEST_MAX_WORKERS=2. Every command completed below the 15-minute ceiling.

- Targeted Vitest passes: menu-controller.test.ts, pause-menu-dispatch.test.ts, phone.test.ts, host.test.ts, pause-level.test.ts, settings-screen.test.ts, game-final-hint.test.ts, results.test.ts, controller-kit/layout-renderer.test.ts and platform/game/conformance-private.test.ts, platform/game/phone-placement.test.ts, platform/game/private-placement.test.ts and platform/game/layout.test.ts.
- The new non-DOM PausePanel test reads its rendered VNode attributes and invokes its actual volume handlers through the route dispatch guard and hostKeyboard. Host tests send authenticated phone actions for leader and non-leader on Settings, picker, start and the results phase (shared by results/scoreboards/podiums/finals), plus stale-settings team assignment. Phone tests retain personal Place/Score for both leader and non-leader results and check stick direction latching. Results tests inspect the actual hint shape props.
- tsc -b tsconfig.build.json: pass.
- ESLint on changed TypeScript/TSX files: pass.
- Design lint: pass.

Initial fixture/check errors were corrected before the passing targeted reruns. No DOM/browser tests, installs, network operations or commits were performed. Visual UAT is pending the integrator's batch. Command evidence: uat/evidence/C-34-menu-controller/round2/checks.md.

## Batch UAT

1. Pause using a non-leader phone. Move focus, change Effects and Music, choose Resume with Circle, pause again and resume with Cross. Confirm persistence after TV reload. Non-leader Quit must fail; leader Quit must work.
2. While paused, open Players on the leader phone and Remove a player. Check that the player list scrolls on the smallest landscape phone and controls remain reachable.
3. Disconnect a player. Confirm the missing-player list opens on phones, the countdown updates, and the TV waiting screen/code remains. A non-leader cannot carry on or resume the wait; the leader can.
4. On picker, start and Settings, press every non-leader direction/Circle/Cross: TV focus, selection, values and screen must not change. Check dimmed controller and “<leader> chooses”, seat/name and Leave. Confirm leader choices work and “Leader controls” appears in Settings.
5. Check results on both leader and non-leader phones: each retains its own Place/Score and Leave, the leader can reach the team toggle in Options, and the leader uses Circle/Cross to choose. Non-leader input must leave TV focus and choices untouched.
6. On TV Results check Circle = Play again, Cross = Back to game picker. Check final-screen copy says “The leader chooses with their phone”; leader Circle continues and non-leader input does nothing.
7. With a stick game, pause and use both stick and D-pad; verify equivalent moves and no repeat from small stick jitter in one direction. Check both phone sizes and portrait rotation.
8. Observe the TV ring after pause's entrance, on focus changes, after resize and on Results role=button hints. It must follow the element without a scaled outline. Repeat with reduced motion and check TV keyboard arrows, Enter, Escape and Tab.
9. Check card grids, answer options, cook picker, leader level selection and automatic intermediate scoreboards retain their game layouts. Enter team assignment after Settings was open and confirm console-menu inputs do nothing.

## Close-out

Round 2 implementation is ready for independent review and batch UAT. No commit, per the brief. Automated checks do not claim visual acceptance.

## Requests

Integrator: run and inspect the batch UAT (especially compact headers, Players/Options panels and focus motion), save visual evidence, and update shared trackers at integration. No contract change requested.

## Round 3 — review 2 (PLAT-020, PLAT-023; D-348, D-352)

- Every seated connected phone now shows the menu controller on picker, start and Settings, as well as pause and results. Only the leader drives the TV outside pause. Real leader-phone D-pad traffic is covered in phone.test.ts alongside authenticated host dispatch coverage.
- Non-leader controls use the named UI disabled-control token `--ka-opacity-dimmed` (0.38), replacing mask-wipe ghost opacity. Existing UI contrast checks do not composite this opacity. Light marble and dark felt composited measurements, including surface treatment colours, are in `uat/evidence/C-34-menu-controller/round3/opacity-contrast.txt`. These disabled controls fall below active-control contrast thresholds; visual legibility remains a batch-UAT acceptance item.
- Settings falls back to the authoritative room view's leader name, including a local TV leader. The host sends the name without exposing connection identifiers.
- The status stays on one line; Place and Score render in their own compact element. The header reserves the spacing-scale 233 px for its actions. The non-DOM phone-menu.test.ts follows GameController's actual ControllerShell heading prop and renders its heading and stats components.
- Leader Leave and header actions remain. Options retains Previous/Next/Select on picker and Start/Back on start, plus the game's own settings and team toggle. The TV game-settings mirror is read-only, so the requirement to reach every action through TV focus is not met; those phone controls are deliberately kept beside the controller in Options.
- Players/Options enters from the measured centre of its trigger's bottom edge at scale 0.95 over 233 ms, exits over 186 ms, and changes immediately under reduced motion. The disconnect-wait Players panel still opens automatically.
- The focus follower scopes role buttons to `.host-shell`, places directly while ancestor animation runs, tracks each entrance frame and places the final rect before resuming normal focus motion.
- Menu sticks enter at magnitude 0.5, release below 0.35 and retain their latched direction within ±10° of diagonals. The jitter test includes diagonal and magnitude jitter. Other controller presses no longer reset the stick latch.
- The stale-Settings test uses the starting screen while the room is still in lobby, isolating clearing before the early return from the team-screen guard.
- Reconnect-veil Leave is limited to phases outside playing.

### Round 3 batch UAT additions

1. Capture non-leader dimmed D-pad, stick and Circle/Cross in light marble and dark felt, including treatment colours; inspect clear visibility and named leader copy on Settings.
2. Capture the leader driving picker TV focus with the D-pad, selecting with Circle and backing with Cross; repeat start and Settings rows. Confirm Leave and Options remain reachable and the game's own settings and Start/Back still work.
3. At 667 × 375, inspect stick + D-pad + Circle/Cross on results with a long leader name, tied Place and a long Score; status must stay on one line and compact stats must remain visible without reducing the tested controller fit.
4. Capture Players/Options entrance and exit frame strips and the pause panel's focus ring throughout its entrance; repeat with reduced motion.
5. Reconnect during play: no Leave on veil; reconnect outside play: Leave remains available.

### Round 3 close-out and requests

No commits, merges, DOM tests or browser tests. No DOM test was written. Targeted automated results are recorded in `uat/evidence/C-34-menu-controller/round3/checks.md`. Integrator: independently review and run/inspect the batch UAT above before visual acceptance; update shared trackers at integration. No contract changes requested.
