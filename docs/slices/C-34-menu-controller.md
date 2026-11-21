# C-34 — Console menu controller (round 8)

Requirements: PLAT-006, PLAT-011, PLAT-020, PLAT-023, PLAT-030, CTRL-001; D-348, D-352 and D-355. Disconnect behaviour retains PLAT-035 / D-301 and D-321; phone results retain D-209 / D-210.

## Built

Authenticated console-menu actions stay outside the game's input stream. The host rejects all non-leader keys before forwarding on leader-owned screens. The route uses the extracted dispatchMenuKey function to check authority and the focused element's real data-leader-only/data-resume attributes before dispatching a bubbling keyboard event. During ordinary pause any seated player can move focus, change both volumes and resume; only the leader can Quit. During disconnect wait only the leader can carry on/resume. Team assignment refuses console-menu keys, even after Settings was open; settingsOpen and latestSettings clear before settingsView's early return.

Phone menu controls are dimmed and inert outside pause for non-leaders, with “<leader> chooses”. The controller header keeps the seat/name and Leave. Results put each phone's own Place and Score in the heading, with the existing team toggle reachable under Options. Leader result choices use the menu controller. During pause, the header's Players action opens the player list with the leader's Remove buttons. During disconnect wait that list opens automatically, and the countdown remains in the heading. Connection loss retains the blocking reconnect veil and offers Leave only outside playing.

Circle chooses and Cross goes back. The actual TV Results hints now use those shapes, and both Results and GameFinalHint say “The leader chooses with their phone”. results.tsx changes are limited to these glyphs and copy, leaving C-35's team work alone. Settings restores “Leader controls”.

The focus follower includes role=button, animates left/top/width/height without scaling the outline, observes size changes, and measures again when the focused element's ancestor entrance animations finish. Reduced motion keeps the immediate state change.

Screen coverage:

- Pause and results/final podiums in the results phase: every connected seated phone has the menu; during pause everyone can operate the permitted actions.
- Picker/start and Settings: every phone shows the menu controller. Non-leaders see it dimmed; the leader drives TV focus and retains only GameSetup under Options while TV game settings remain read-only until C-37.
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

Round 8 implementation is ready for independent review and batch UAT. No commit, per the brief. Automated checks do not claim visual acceptance.

## Requests

Integrator: run and inspect the batch UAT (especially compact headers, Players/Options panels and focus motion), save visual evidence, and update shared trackers at integration. No contract change requested.

## Round 3 — review 2 (PLAT-020, PLAT-023; D-348, D-352)

- Every seated connected phone now shows the menu controller on picker, start and Settings, as well as pause and results. Only the leader drives the TV outside pause. Real leader-phone D-pad traffic is covered in phone.test.ts alongside authenticated host dispatch coverage.
- Non-leader controls use the named UI disabled-control token `--ka-opacity-dimmed` (0.38), replacing mask-wipe ghost opacity. Existing UI contrast checks do not composite this opacity. Light marble and dark felt composited measurements, including surface treatment colours, are in `uat/evidence/C-34-menu-controller/round3/opacity-contrast.txt`. These disabled controls fall below active-control contrast thresholds; visual legibility remains a batch-UAT acceptance item.
- Settings falls back to the authoritative room view's leader name, including a local TV leader. The host sends the name without exposing connection identifiers.
- The status stays on one line; Place and Score render in their own compact element. The header reserves the spacing-scale 233 px for its actions. The non-DOM phone-menu.test.ts follows GameController's actual ControllerShell heading prop and renders its heading and stats components.
- Leader Leave and header actions remain. Options now retains only GameSetup on start (including its Start/Back footer) and the results team toggle. Previous/Next/Select/Back and standalone Start/Back are removed; TV focus handles them. The TV game-settings mirror remains read-only until C-37.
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

## Round 4 — review 3 (PLAT-020, PLAT-023)

D-355 (docs/DECISIONS.md; CLAUDE.md “Phone is a controller”) makes selections TV-driven except private choices. It is now present in this checkout. GameSetup remains the temporary Options exception until C-37 makes TV game settings focus-editable. Removed mapped picker buttons need no keys; the retained GameSetup option/group maps now have stable keys and all route callbacks call feedback().

The phone Settings panel is replaced by the TV Settings screen driven by the D-pad: Up/Down selects rows, Left/Right adjusts, Cross closes it. The old phone readout is no longer part of the leader flow.

GameSetup Options can grow to viewport width minus two 13 px margins. Rows/options wrap, expanded option lists scroll, and the Start/Back footer sticks inside the bounded scrolling popover. Targets remain 55 px. Fit is pending browser measurement; no non-DOM calculation is claimed to prove text layout. Integrator DOM test to add/run: `GameSetup Options keeps Start/Back inside the visual viewport with Rabakz four fields plus Teams at 667x375, 844x390 and 390x844`, including expanded multi-choice, long summaries, refusal messages and safe-area insets. No DOM test was written or run here.

Round 4 outlined dimmed Circle/Cross, D-pad buttons and the stick base/knob, but the latter never painted at rest because the base is transparent until held. Round 5 corrects this by outlining the visible .ka-stick zone instead; all these outlines use the existing --ka-panel-edge pattern with --ka-ink as their colour. Opacity stays 0.38. Diagnostic button outline/background contrast figures are saved in round4/opacity-contrast.txt; stick-zone figures are in round5/opacity-contrast.txt; visual acceptance remains pending. The in-play reconnect veil again uses ghost opacity.

Stick direction changes require magnitude 0.5 even from another latched axis; release remains below 0.35. Non-DOM tests cover axis crossing, neutral re-entry at 0.42, threshold entry and same-direction retention. Players follows initialOpen true-to-false through the existing animated exit (immediate under reduced motion). Integrator DOM test to add/run: `Players exits when disconnect wait clears while pause continues`, including reduced motion and interruption by another wait.

### Round 4 batch UAT additions

1. Capture Rabakz start Options with four settings plus Teams at 667 × 375, 844 × 390 and 390 × 844. Inspect full labels, expanded choices, scroll reach and Start/Back visibility and activation without clipping; include refusal text. Confirm picker and plain start have no duplicate Options buttons.
2. Drive TV Settings from the leader phone D-pad, verify values on TV and close with Cross. Confirm the phone Settings panel/readout is absent.
3. Capture dimmed Circle/Cross, D-pad and stick outlines on light marble and dark felt and inspect body visibility.
4. Clear a disconnect wait while the TV stays paused: capture Players exit to its trigger; repeat reduced motion.

### Round 4 close-out and requests

No git commands, commits, DOM or browser tests. Targeted checks recorded in round4/checks.md. Integrator: perform the named DOM checks and batch captures, inspect them, then record visual acceptance and shared trackers. No contract change requested.

## Round 5 — review 4 (PLAT-020, PLAT-023, PLAT-030, CTRL-001; D-348, D-352, D-355)

The dimmed stick's visible-at-rest zone now has the ink outline; base/knob outlines were ineffective and are removed. Buttons and zone use `outline: var(--ka-panel-edge)` with `outline-color: var(--ka-ink)`, so no radius token controls line width and no token was added. Round 5 opacity-contrast.txt measures that visible edge on marble/felt base and treatment samples at opacity 0.38 (2.01–2.42:1). This is diagnostic evidence only.

GameSetup popover width subtracts both horizontal safe-area insets and two space-13 margins. Its maximum height subtracts both vertical insets, the space-55 header offset and two space-13 margins. All dimensions use existing tokens.

GameController keeps PhoneMenuPanel mounted when availability clears. The panel retains its last available label/content and trigger while closing, disables the unavailable trigger, and removes them after the existing exit completes. This covers a non-leader's wait clearing while still paused and Options becoming null. Entry stays 233 ms, exit uses exitDuration('base') (186 ms, approximately 20% shorter), and reduced motion removes the outgoing panel immediately. Reavailability cancels the outgoing animation through effect cleanup. This hook/effect and Web Animations lifecycle needs a DOM check; no standalone state reducer exists to unit-test without recreating the component's behaviour.

The controllerInput regression test covers latched Right → (0.05, 0.42), no send → (0.42, 0), no send → (0.6, 0), Right. Menu output does not enter the sampled game-input sender.

T-13 compatibility: menuScreen/controllerLayout are unchanged. Leader level selection runs after picker.screen leaves 'start'; absent pause/results/Settings, menuScreen is false and controllerLayout returns the original gameLayout. The route therefore retains T-13's leader level-select layout, heading and header action. D-355's later TV-selection audit belongs to C-37.

### Round 5 batch UAT / integrator DOM checks

1. On non-leader dimmed results controllers, capture the resting stick zone, D-pad and Circle/Cross on marble and felt; inspect the dimmed stick zone’s two edges (solid outline and dashed border). If cluttered, recolour the dashed border with the ink token instead of adding an outline.
2. Repeat GameSetup Options fit at 667 × 375, 844 × 390 and 390 × 844 with expanded choices, long labels/refusals and the sticky Start/Back footer. Check real devices with horizontal and vertical safe-area insets; browser emulation alone does not prove this. Verify full width and footer reach within the safe viewport.
3. On a non-leader, clear disconnect waiting while remaining paused with Players open: retain outgoing content/trigger through the 186 ms exit, then remove both. Repeat with Options open when menuOptions becomes null. Test reduced motion (immediate removal) and a new wait interrupting the exit (cancel exit and reopen). Repeat leader exit coverage.
4. Capture the actual menu-controller results header on the leader's phone at 667 × 375 and 844 × 390: own Place/Score, long values/name, Options and Leave must fit and remain reachable. Do not substitute the fallback phone-page results fixture.
5. Integrator suites to run: `apps/web/src/level-select.dom.test.ts`, `apps/web/src/phone-results-fit.dom.test.ts`, `apps/web/src/phone-menu*.dom.test.ts`, `apps/web/src/game-setup.dom.test.ts`. Add the availability-clear lifecycle checks above to phone-menu DOM coverage and actual menu-controller header coverage to results-fit.

### Round 5 close-out and requests

Targeted Vitest, build typecheck, changed-file ESLint and design lint results are under `uat/evidence/C-34-menu-controller/round5/`. No git commands, commits, DOM or browser tests. Integrator: review the fixes, run and inspect the named DOM checks and batch UAT before visual acceptance; update shared trackers at integration. No contract changes requested.

## Round 6 — phone coverage regression (PP-005, K-09, PLAT-023, PLAT-030; D-348, D-352)

Replaced the obsolete paused-phone veil assertions in phone-coverage.dom.test.ts with leader and non-leader menu-controller checks at all three existing viewport sizes: no Paused dialog or header Menu button, Paused status, active undimmed controls, all four D-pad directions plus Choose/Back, target floors (including D-122 faceFloor) and viewport containment. Returning to play restores the enabled Menu action. All assertions outside that obsolete pause block, including Connection lost veil coverage, remain intact; application code is unchanged. Checks: `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec tsc -b tsconfig.build.json` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec eslint apps/web/src/phone-coverage.dom.test.ts --max-warnings 0` both passed. Close-out: no git commands, commits, DOM or browser tests. Requests: integrator to run the updated DOM test; runtime acceptance remains pending that run.

## Round 7 — menu placement floors (PP-005, K-09, PLAT-023, CTRL-002; DESIGN §4, D-122)

The plain menu used the full face diamond bounds even though only Circle and Cross were occupied. At faceFloor 110, the empty diamond row reserved a 300 px span; compact 8 px margins required 316 px. A 314 px area therefore produces exactly 314/316 = 0.993670886, matching the integrator's transform. The previous test supplied 322 px and missed this boundary. No heading-accounting error was found in the route: it measures the live play box after shell layout. Header/status content legitimately reduces that box; placement was charging it for an unused row.

Game-neutral phone placement now trims empty face rows/columns for two faces alongside movement controls, retaining their diamond-relative positions. The existing multiple-movement trimming remains. Narrow canvases that cannot fit movement and two faces horizontally use a vertical stack with 13 px gaps/margins, D-pad arms 89 × 68, stick height 178 and faces at faceFloor. This rule uses only control kinds and counts, with no console or game IDs. The stack allows both menu variants to fit the requested portrait geometry; the shell's existing portrait rotation prompt remains unchanged.

Round 8 confines the new two-face trim to layouts without panels: existing placement snapshots have no changes. It also keeps the existing compact stick-plus-two-face branch ahead of the stack, preserving that compact result. The stack is now vertically centred.

The menu unit regression places both menuLayoutFor variants at 390 × 844, 667 × 375, 844 × 390 and 932 × 430, conservatively reserving 89 px for heading/results/status. It asserts fits, scale exactly 1, containment, face floors, D-pad arm floors and movement/face separation. This includes 301 px at 844 × 390, below the reported failing boundary, and the previous small-phone 286 px area. Targets are not reduced to recover space.

### Round 7 close-out and requests

All targeted checks passed; results are in uat/evidence/C-34-menu-controller/round7/checks.md. No git commands, commits, DOM or browser tests. Integrator: rerun phone-coverage.dom.test.ts and inspect actual paused/results headers and controllers at the named sizes, including the stick variant. Browser acceptance remains pending that run. No contracts, dependencies, shared trackers or heading CSS changed.

## Round 8 — review 5 (CTRL-002, PP-005, PLAT-023; D-348, D-352)

Limited the new two-face diamond trim to layouts with no panels; existing placement snapshots remain unchanged and were not regenerated. Kept the compact stick-plus-two-face branch before the stack and vertically centred the stack. Both menu variants retain the round-7 fit/scale/floor regression at four sizes.

The phone-coverage DOM fixture now sends non-leader paused Right and Choose presses through createPhone to an observable peer sendPhone boundary and asserts the exact console-menu messages. The old pause-to-Menu focus assertion no longer applies: the Paused dialog was replaced by a TV-driven controller and no dialog receives focus on pause. The connection-loss dialog still asserts focus returns to Menu. Integrator must run this DOM test.

Both PhoneMenuPanel state initialisers now require available && initialOpen, preventing an unavailable fresh mount from rendering an empty popover. This hook component needs DOM rendering to test its first frame; no DOM test was run here. Add a first-frame unavailable/initialOpen case to integrator phone-menu DOM coverage.

### Round 8 close-out and requests

Targeted checks and their real output are in uat/evidence/C-34-menu-controller/round8/. No git commands, commits, DOM or browser tests. Integrator: run phone-coverage.dom.test.ts and the phone-menu lifecycle/first-frame checks, then inspect batch UAT including the dimmed stick zone’s two edges; if cluttered, recolour the dashed border with the ink token instead. No snapshot, contracts, dependencies or shared trackers changed.


## Integrator at merge (2026-11-21)

Review 6 clean. Added the two tests it asked for: `phone-menu.test.ts` checks the panel first frame through the existing hook mock (an unavailable panel with `initialOpen` draws nothing), so the Round 8 line that there is no non-DOM harness is superseded; `menu-controller.test.ts` checks the stacked plain menu is centred in portrait. DOM tests passed on 4120f0c8 (phone-coverage, level-select, pause-panel, phone-results-fit, game-setup, game-setup-host, phone-controller-resize, rabakz-phone, host-peek-poker, four-teams). Visual items stay in the batch UAT.
