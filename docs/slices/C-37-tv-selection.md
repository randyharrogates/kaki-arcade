# C-37b — TV selection, round 1

Requirements: PLAT-020, PLAT-023, PLAT-025, RZ-032. Decisions: D-355, D-359, D-352, D-350, D-360. C-37a's cook picker remains unchanged.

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

## Round 3 — expanded TV tile (PLAT-006, PLAT-025; D-355, D-359)

- Settings tiles use width tracks 1 : 1.618 with a 13 stage-pixel gap. Removed the 377 px picture cap: the golden-aspect picture fills the identity track, with metadata then Who’s in below; settings stay top-aligned in the larger track. These rules also cover frozen expansion snapshots. No-settings tiles use the original picture-left/copy-right grid and full-width roster. Phone controller styles are unchanged.
- Host setup explicitly initialises focus to row zero. The selected row has a token outline and a visible `›` marker independent of the moving focus follower. Fixed selector specificity that previously let the transparent row border override the focused border. Start and Back are separate navigable rows; Circle on Back returns to games, and Cross still backs out directly.
- Adapted real-route DOM geometry to distinguish settings tiles (metadata below picture, roster within identity) from no-settings tiles (metadata right of picture). `copyFits` checks metadata against the tile and the following roster for settings, or against picture bottom for the original side-by-side layout. The old picture-bottom copy diagnostic assumes side-by-side copy and cannot bound settings-column rows or identity copy intentionally placed below the picture. Tile containment, content overflow, picture aspect, golden column ratio and all existing safe margins remain enforced; picture width now has a 656 stage-pixel minimum. Added an initial focused-row visibility assertion (non-zero outline or marker) and updated Start/Back row expectations in both DOM files. Neither DOM file was run.
- Unit coverage asserts host-owned initial row-zero focus and separate Start/Back navigation. The invalid-Start test now moves exactly to Start rather than clamping at the previous final row.

### Round 3 checks and Close-out

All checks ran serially with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. Targeted: game-setup 17, host 46, tv-selection 4, tv-selection-focus 1 (68 passed). TypeScript build passed. Changed-file ESLint passed after replacing a forbidden non-null assertion in the new DOM check with an explicit guard. Design lint passed (714 files), including after the final CSS scoping adjustment. The single requested web merge-layer invocation passed: **77 files, 769 tests**, excluding all `.dom.test.ts` files and `layout-fixtures.test.ts`. Logs: `uat/evidence/C-37-tv-selection/round-3/`.

No git, commits, installs, network, DOM or browser tests were run. Implementation and permitted verification are complete; rendered geometry remains unverified here.

### Round 3 Requests

Integrator: run `game-setup-host.dom.test.ts` and `game-setup.dom.test.ts`, then inspect Ali Bomb and Rabakz at 1920 × 1080, 1280 × 720 and 3840 × 2160, plus Wok Kaki’s original expanded layout. Confirm first-row focus for all viewers and navigate through Start and Back. Retain the round 2 phone controller checks at 390 × 844 and 844 × 390.

## Round 4 — expanded tile containment (PLAT-006, PLAT-025; D-355, D-359)

- Restored the full-width eight-seat roster beneath both columns. The identity picture uses the remaining first-row height with its 1.618 aspect and identity-width bound; metadata occupies the second row. Settings retain the 1 : 1.618 width split and span those two identity rows. The refusal region now flows directly below Back inside the settings column. Existing name titles and two-line seat labels remain.
- Restored the no-settings picture track to 656 stage pixels with a 21 px gap before copy, removing the unused width between picture and copy.
- Focus coordinates are stored in parent-relative stage units. Moves skip animation after a parent size/container change, and rings in collapsed game tiles are hidden. Parent resize observation recalculates coordinates, and tile content uses overflow clipping to keep animated rings out of its scroll area. Added pure coordinate/transition coverage across viewport scales, resized parents and different containers.

### Round 4 checks and Close-out

Targeted tests: game-setup 17, tv-selection 4, tv-selection-focus 2, host 46 (69 passed). TypeScript build, changed-file ESLint and design lint (714 files) passed. The single requested web run passed: **77 files, 770 tests** with DOM and layout-fixtures excluded. Evidence: `uat/evidence/C-37-tv-selection/round-4/checks.txt`. No git, commits, installs, network, DOM or browser tests were run.

### Round 4 Requests

Integrator: run and inspect the deferred game-setup and game-setup-host DOM cases, including viewport resize and Wok Kaki. Existing assertions need reconciliation with the requested structure: game-setup.dom.test.ts requires tiles above the notice, but a roster below both columns is below the notice flowing under Back. game-setup-host.dom.test.ts still requires roster containment in the identity column and a picture minimum width of 656, contrary to the full-width roster and remaining-height picture requested for round 4. These assertions were left unchanged for integrator review; rendered geometry is unverified here. Keep the phone controller, Rounds outline, Start/Back and “starts with ○” checks from earlier rounds.

## Round 5 — final DOM findings (PLAT-006, PLAT-025; D-359)

- The mounted refusal live region now appears fully opaque immediately; only the decorative previous notice fades out, using the existing menu exit timing. Reduced motion creates no notice animation. This removes the incoming opacity-zero frame that could be captured immediately after a refusal update.
- Rabakz option C geometry remains unchanged: identity left, settings right at 1 : 1.618, Questions focus outline/marker, and eight seats across the bottom. The refusal assertion now requires the notice inside the settings column and card, below the final settings row (Back), with notice.bottom ≤ roster.top. Seat containment, two-line labels and name titles remain independent checks. The refusal loop explicitly enables reduced motion and checks immediate visibility and clearing; the later normal-motion replacement checks still cover decorative exits.
- Wok Kaki's expanded no-settings picture track is 657 stage pixels. Its picture now takes 100% of that track, overriding the generic width formula that subtracted two 21 px margins and produced the reported 614 px picture inside a 656 px track. The picture remains 1.618 : 1, copy is 21 stage pixels to its right, and the roster remains below. The existing host geometry loop retains the 656 px minimum and checks containment, overflow and aspect at 1280 × 720, 1920 × 1080 and 3840 × 2160; added a no-settings copy-gap assertion. Its settings identity check now recognises the full-width roster rather than requiring it inside the identity column.

### Round 5 Close-out

Checks ran one at a time with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: game-setup 17 passed; tv-selection-focus 2 passed; `tsc -b tsconfig.build.json` passed; ESLint on the three changed TypeScript/TSX files passed; design lint passed (714 files). Logs: `uat/evidence/C-37-tv-selection/round-5/`. No git, commits, installs, network, combined suite, DOM or browser tests were run. Geometry changes are based on CSS and assertion inspection; rendered confirmation is deferred to the integrator.

### Round 5 Requests

Integrator: run the updated `game-setup.dom.test.ts` and `game-setup-host.dom.test.ts`, inspect the invalid eight-player Rabakz refusal, and confirm Wok Kaki picture width, copy gap and containment at all three TV sizes. Preserve the accepted Rabakz option C composition.

## Round 6 — golden picture and refusal overlap (PLAT-006, PLAT-025; D-359, DESIGN §3)

- Added a size container for the settings picture's grid area. The picture width is `min(100cqw, 100cqh * 1.618)`; height is automatic from its aspect ratio. This uses the actual remaining row height without independently clamping the picture's two dimensions. The wrapper is `display: contents` outside settings, retaining Wok Kaki's existing 657px picture track and the collapsed picker layout. Image cropping is unchanged.
- The outgoing refusal now anchors to the top of the same positioned wrapper as the live status. Its original text determines its original height at the unchanged column width; replacing it with shorter text cannot shift it upwards through bottom alignment. Reduced motion continues to replace immediately without creating an outgoing copy.
- Extended the deferred real-host DOM fixture to join eight distinct phones for Rabakz; Ali Bomb and Wok Kaki retain one player. The existing three-viewport aspect, 656-stage-pixel minimum, containment and overflow assertions remain unchanged. The existing refusal DOM test already checks all four old/new rectangle coordinates within 1px.

### Geometry review (static, not rendered evidence)

All three requested viewports use the same 1920 × 1080 stage at scales 2/3, 1 and 2. At the integrator's reported approximately 657 stage-pixel identity width, the picture needs approximately 406.1 stage pixels of height. The eight-entry compact roster uses one horizontal row; conservatively allowing two text lines gives 115.6px per card (34px seat, 5px gap, 54.6px text, 16px padding, 6px border). With the 44.2px heading and 8px gap, the roster is 167.8px. Metadata uses 119.6px. From the 760.8px stage height, subtracting 26px padding, 26px grid gaps, metadata and roster leaves 421.4px for the picture row, exceeding the approximately 406.1px needed. Rabakz's eight-player case therefore has no static height conflict with the 656px floor; no threshold was loosened.

Projected picture sizes using that approximate measured width:

| Viewport | Ali Bomb / Rabakz picture (screen px) | Wok Kaki picture (screen px) |
| --- | --- | --- |
| 1280 × 720 | ~438 × 270.7 | 438 × 270.7 |
| 1920 × 1080 | ~657 × 406.1 | 657 × 406.1 |
| 3840 × 2160 | ~1314 × 812.1 | 1314 × 812.1 |

### Round 6 Close-out

Checks ran serially with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: game-setup 17 passed; `tsc -b tsconfig.build.json` passed; ESLint on changed TSX and the changed DOM fixture passed; design lint passed (714 files). Logs: `uat/evidence/C-37-tv-selection/round-6/`. CSS files have no separate unit suites; the changed DOM test was not executed as instructed. No git, commits, installs, network or browser/DOM tests were run.

### Round 6 Requests

Integrator: run `game-setup-host.dom.test.ts` (now eight-player Rabakz) and `game-setup.dom.test.ts`; inspect all three TV sizes. The dimensions above are static projections, not browser verification.


## Round 7 — review 1 corrections

- Personal marker inputs carry the opening team-screen epoch; view revisions remain strict for leader focus, held-marker moves, Start and Back. Concurrent personal inputs no longer invalidate one another; old-screen inputs are refused after reopening.
- Reconciliation resets focus/hold to Start on leadership changes or focused-player removal. Cross drops first. D-pad focus follows team columns and seat rows, with Down from the last row reaching Start.
- Refused marker moves name the player in private phone status and TV feedback; leader moves notify the moved player. The TV Teams row displays the refusal reason.
- Scoreboard remotes use the registered Continue action for the leader only. Every phone retains the header Menu and pause action. Continue tests claim RZ-032 and D-355; this slice makes no cook seat-identity requirement claim.
- Initial ResizeObserver deliveries leave an unchanged focus box's animation running. Non-stick team changes use arcs; stick changes remain immediate. Keyboard leaders see Arrows, Enter and Esc hints.
- Multi-select is one column: Up/Down moves, Circle toggles. Settings retain one border treatment plus the focus ring. Picture width uses spacing-token arithmetic; proportions and radii use the UI tokens. Duplicate marker declarations are consolidated.
- Removed unused settingInput and phone team roster/button CSS, dead phone menuOptions/teamChoice plumbing and the fallback Previous/Next/Select/Start/Back controls.

### Retained compatibility code (review should-fix 9)

`GameSetup`, `TeamsToggle` and their phone CSS remain solely for the existing historical grouped-settings/refusal DOM fixture in `game-setup.dom.test.ts`. Removing that fixture's older coverage would exceed a review correction; none is mounted by PhonePage. `offersTeamChoice` remains the metadata predicate exercised by `phone-private.test.ts`. The `teams-switch`/`teams-move` adapter paths remain for the existing four-team and refusal fixtures (`four-teams.test.ts`, `team-setup.test.ts` and legacy DOM fixtures). Live remotes use console-menu and teams-focus. These retained seams do not add phone choice UI; the integrator can remove the historical fixture/API coverage together in a follow-up.

### Round 7 Close-out and Requests

Implementation is ready for targeted checks below. DOM/browser tests are updated only and require the integrator's run and visual review. No git, network, installs, trackers, shared contracts or package edits are authorised for this round. The integrator owns the shared decision entry and classification of `layout-fixtures.test.ts` as browser coverage.


Round 7 checks (serial; `VITEST_MAX_WORKERS=2`, `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`):

- Six targeted non-DOM files pass, 197 tests total: `team-setup.test.ts`, `menu-controller.test.ts`, `tv-selection-focus.test.ts`, `tv-selection.test.ts`, `phone.test.ts`, `host.test.ts`. Initial fixture failures were corrected; only affected files were rerun.
- `pnpm exec tsc -b tsconfig.build.json`: pass. Initial optional-index/fixture typing errors were corrected.
- ESLint on all 19 changed TS/TSX files, including authored DOM tests: pass. Initial lint findings were corrected and those files rerun.
- Design lint: pass, 714 files scanned.
- DOM files updated but not run: `game-setup.dom.test.ts`, `game-setup-host.dom.test.ts`, `phone-setup.dom.test.ts`. They cover the one-column Circle overlay and scoreboard Menu availability. Browser/visual evidence remains for the integrator; no DOM/browser test or `layout-fixtures.test.ts` was run.


## Round 8 — review 2 and DOM regressions (PLAT-006/023/024/025, CTRL-001/005, PLAT-022)

Integrator rulings supersede round 7's strict-revision description: only Circle/Cross remain strict on the team screen. Held arrows require the opening epoch and a revision at least the pickup's `holdRevision`; D-pad focus requires the epoch. The token is renewed on either Circle or TV pointer pickup. Refused leader inputs send a private “Press again” notice for the existing 3000 ms refusal hold. No-op arrows preserve notices until a state update or expiry.

Review mapping:
- A: `host.ts` records and gates held input with `holdRevision`; `team-setup.ts` validates it. `team-setup.test.ts` covers another phone's concurrent move, consecutive held moves from one revision and rejection after another pickup.
- 1: `TVSelectionFocus.tsx` keeps its animation in a ref; revision cleanup only disconnects observation. Its unit test checks revision 3 with revision 2's box does not cancel, plus unmount cancellation and reduced motion.
- 2: team focus uses offset layout coordinates, including intermediate ancestor borders, independently of FLIP's transformed rectangles. The unit assertion supplies a deliberately unrelated transformed rectangle and verifies final layout position.
- 3: epoch-gated relative focus, strict Circle/Cross and an expiring private refusal; unit coverage includes stale focus, an old epoch and notice expiry.
- 4: picture width uses the same 377 + 233 + 34 + 13 token arithmetic as its grid track.
- 5: removed every `.phone-picker-controls` selector and the dead `.phone-teams` selector from phone/team CSS; historical compatibility controls listed above remain.
- 6: removed the extra focused-marker/Start outline; the moving ring remains, with dashed borders for held markers.
- 7: `phone.test.ts` now asserts a stick action sends epoch 42 from its authoritative teams view.
- 8: notice deletion follows no-op checks; removed the blank picker line. The host test resends notices after a boundary no-op to check host/phone agreement.

DOM regressions:
1. Hints wrongly required the local connection identity, although the host keyboard drives the menu with a phone leader as well. Picker/team hints now follow the selected keyboard/controller device. Keyboard settings copy names Up/Down focus, Left/Right change and Enter select/start. The keyboard DOM expectations and restored `.team-keyboard-hints` marker reflect current team controls.
2. Results-fit still expected a removed phone Teams toggle. It now expects Leave only and keeps every fit/target assertion. The TV settings mirror renders the offered Teams row in `game-setup-route.tsx`; the existing `game-setup.dom.test.ts` row assertion includes Teams. The TV Teams row is reached by Back → picker → start screen; `continueResults()` keeps the Results phase.
3. On the leader scoreboard, the absolute Menu target shared the right header edge with the higher-z-index Leave action. Menu now joins Leave in the same flex action row; the non-leader keeps its ordinary game header Menu. The existing `phone-setup.dom.test.ts` click loop remains unchanged for integrator validation.
4. The height fixture uses the real controller selector, which now renders picker/Results as a controller menu. It waits for `.phone-menu-status`, measures `.phone-game-page` there, and retains viewport-height checks on rotation and game → Results. Lobby/rejoin/remount still check the inline visual-height value on `.phone-page`; it explicitly returns to lobby before the rejoin scenario.

### Round 8 Close-out

Serial targeted checks with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: team-setup 27, menu-controller 9, tv-selection-focus 3, phone 110, host 46 — **195 tests pass**. TypeScript build, ESLint on the 12 changed TS/TSX files, and design lint pass (715 files scanned). Final test-only changes and implementation corrections were rechecked in the affected layer. No git, network, installs, commits, DOM/browser tests or layout-fixtures runs. Changes stay inside apps/web and this note; no new visual evidence was captured.

### Round 8 Requests

Integrator: run the four reported DOM suites and existing game-setup DOM coverage; inspect keyboard header fit and both scoreboard phones. Capture a frame strip of a held D-pad marker move interrupted by another phone's move, confirming the ring ends on the marker. Browser and visual results are pending; the code/unit checks do not establish those outcomes.

## Round 9 — TV hint and heading DOM corrections (PLAT-006/024/025, CTRL-009)

The round 9 ruling supersedes round 8's device-only hint switch. Both TV routes now use
`keyboardLeader`: only a local-seat leader with the keyboard selected gets keyboard hints.
A local pad leader and a phone leader (including when the host last used its keyboard) get
controller hints. `selection-hints.test.ts` covers these cases and the empty room.

`PickerHeading` measures at the selected token font size and elides the leader name when
necessary, keeping the confirmation suffix. The full heading remains in its title and accessible
name. The non-DOM heading test checks both fitting and unchanged text. The existing DOM range,
21 px clearance and 55 px safe-margin assertions remain; its obsolete controller-copy string
now checks the full title with Circle. Phone/pad heading expectations use “starts with ○”; an
explicit local keyboard leader render checks “starts with Enter”.

The host-keyboard fixture's T → Enter path selected the first settings row rather than Start.
It now moves past settings and Teams to Start, and requires the real mounted team screen before
reading team-copy coverage. Connected phones take leadership under the existing election rule;
keyboard-copy renders therefore use an explicit local-leader room with the real mounted picker
and team state. The full keyboard team hint/status and local keyboard start/teams hint expectations
are retained. The production team hint marker was already present.

### Round 9 Close-out

Checks ran serially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- `selection-hints.test.ts`: 2 pass; `team-setup.test.ts`: 27 pass; `host.test.ts`: 46 pass.
- `pnpm exec tsc -b tsconfig.build.json`: pass after completing the new test's RoomPlayer fixture.
- ESLint on the five changed TS/TSX files: pass.
- Design lint: pass, 717 files scanned.

Only apps/web and this slice note changed. No git, network, installs, commits, DOM/browser tests
or layout-fixtures runs. No visual evidence was captured or claimed.

### Round 9 Requests

Integrator: rerun the three reported DOM files and inspect the long-name header at the existing
viewport matrix. Browser navigation, rendered clearance and visual fit remain unverified here.


## Round 10 — review 3 and final heading wait (PLAT-020/022/024/025, CTRL-005)

- Must 1: TV `selectionKey` includes the opening team epoch. Host coverage presses ArrowUp to focus, Enter to pick up and ArrowRight to move the held marker.
- Must 2: already fixed in round 9 by `keyboardLeader` in `selection-hints.ts`; no change in this round.
- Must 3: the layout focus ring grows the marker border box by `space[5]` (`--ka-space-5`) on each side, leaving the seat-colour and held dashed borders visible. The focus unit test asserts the expanded rectangle independently of the in-flight transform.
- Should 1: Results fit mounts the real `phoneController` selector and controller phone, measuring `.phone-game-page`, `.phone-menu-actions`, every button, status and personal stats at all four existing viewports. The TV Teams path above is corrected to Back → picker → start screen.
- Should 2: accepted whole-pixel offset geometry; fractional grid rounding remains a known limitation.
- Should 3: the frame strip remains batch UAT (see Requests).
- Should 4: the refusal timer sends only while the team screen is open; the picker close path clears private team notices. A host regression closes Teams before expiry and checks that no timer view is sent.
- Should 5: defer `phone-browser.ts` → `browser.ts` static `game-registry` import to a later issue under D-376. No new phone registry import is introduced here.
- DOM failure: the keyboard safety fixture waits for the incoming heading's preserved “ starts with ○” / “ starts with Enter” suffix, allowing the fitter to elide the leader name. Every subsequent fit and safety measurement remains.

### Round 10 Close-out

Checks ran one at a time with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: `host.test.ts` 48 passed, `team-setup.test.ts` 27 passed, `tv-selection-focus.test.ts` 3 passed (78 total). `pnpm exec tsc -b tsconfig.build.json` passed after correcting optional-epoch JSON typing and the fixture assertion. ESLint passed on all six changed TS/TSX files after correcting the nested matcher typing. Design lint passed, 717 files scanned. The affected host suite passed again after those corrections.

DOM/browser tests are authored only; rendered fit and visibility remain unverified. No git, network, installs, commits or layout-fixtures run.

### Round 10 Requests — batch UAT

Integrator: run the updated host-keyboard and phone-results-fit DOM suites. Inspect focused and held team markers for visible seat-colour/dashed borders, plus the Results controller at all four fixture viewports. Capture and inspect a frame strip of a held D-pad marker move interrupted by another phone, confirming the ring settles around the marker. Retain the leader scoreboard phone checks at 667 × 375 and 390 × 844. Track the existing static phone registry import in a later issue.

## Round 11 — phone header and audience visibility (PLAT-006/020/022, CTRL-005, RZ-032)

1. The apps/web phone CSS now owns an intrinsic header grid: identity, connection and actions
   share the first row; status and personal stats occupy a separate full-width row. Stats can
   wrap at portrait widths. The status retains its full title. Spacing and type use UI tokens.
   Console remotes (including Results) stay available in portrait rather than displaying the
   rotation prompt. No controller-kit edit was required; phone-results-fit is unchanged.
2. Menu and game header actions now live in the same bordered action row as Leave, with the
   existing 55 px touch-height floor. The out-of-flow Menu button and pill styles are removed.
   The previous non-DOM test requiring the overlapping fixed-height header is replaced with
   the shared action-row regression.
3. Audience filtering happens before gameplay placement. Non-leaders receive an empty Results
   remote, retaining status and personal stats without dimmed controls. Both scoreboard seats
   use the console presentation: only the leader gets navigation controls. The regression calls
   the actual Rabakz rules controller-layout function, which sends a leader-audience Continue
   option to both players; it checks both leader and non-leader presentation. Other gameplay
   audience filtering and leader/non-leader Results are covered separately.
4. UAT below covers the revised header, both scoreboard phones and both Results phones.

### Round 11 Close-out

Opened and inspected the five supplied failing screenshots: Ali Bomb 667 × 375 leader,
Rabakz 390 × 844 leader, both scoreboard phones, and Rabakz 844 × 390 non-leader.
They establish the reported failures, not the revised layout's visual outcome.

Checks ran without overlap using VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false:

- menu-controller.test.ts, phone.test.ts, phone-menu.test.ts and phone-message.test.ts:
  126 tests passed. After correcting the new fixture's type annotations and removing a
  forbidden non-null assertion, menu-controller.test.ts passed again (10 tests).
- Typecheck: passed after correcting the new fixture types.
- ESLint on all five changed TS/TSX files: passed after removing the assertion.
- Design lint: passed, 717 files scanned.

Only apps/web and this slice note were edited. No git, network, installs, commits,
DOM/browser tests or layout-fixtures runs. No new visual evidence is claimed.

### Round 11 Requests — integrator UAT

- Run unchanged phone-results-fit.dom.test.ts. Inspect the phone header at 390 × 844,
  667 × 375, 844 × 390 and 932 × 430 for both games, both leader states and the existing
  Teams/starting combinations. Confirm seat/name, status, stats and actions never overlap;
  header scrollHeight must not exceed clientHeight. Check full status via its title.
- At all four sizes, inspect the production Rabakz scoreboard leader and non-leader phones.
  Both Menu controls must match Leave's bordered action-row treatment and retain touch size.
  Leader navigation must continue the game; non-leaders must see status without D-pad or
  Choose/Back. Check gameplay Menu uses the same treatment.
- At all four sizes, inspect leader and non-leader Results: visible personal stats and status;
  non-leaders see the leader-chooses copy without dimmed controls. Leader navigation must
  remain usable, including in portrait.
- Rerun affected phone coverage/setup DOM checks and review their old pill/compact-header
  expectations against this round's explicit replacement treatment. Do not relax geometry,
  touch-size, overlap or Results-fit assertions.

## Round 12 — restore gameplay header geometry (TR-020, PP-005, K-09, TR-055, RZ-012, PLAT-006/025)

- Failures 1–3: round 11 applied the full-width second heading row to every game page.
  Scope that intrinsic grid to console menu screens (`data-menu="true"`), where game
  controls are replaced by menu remotes. Gameplay uses a single 55 px row with identity,
  an elided status beside the link, and actions. Game status retains its full title.
  Results, lobby, Teams and waiting retain the menu presentation. No placement or surface
  thresholds changed; phone-controller-resize, phone-coverage and tabao-tutorial DOM tests
  are unchanged.
- Failure 4: restore `phone-session-button` on Menu while retaining the bordered action
  treatment. The non-DOM header regression now requires that compatibility class.
- Failure 5: the initial phone-setup fixture is a non-leader at `teamSetup.screen='choice'`
  (leader-only game settings), not `screen='teams'`. Round 11 deliberately supplies an
  empty layout here. Update its old dimming assertion to expect no control targets and no
  dimming attribute; remove subsequent stale `data-dimmed='false'` expectations too.
  Teams code is unchanged: every player retains their stick and face buttons, with the
  leader additionally receiving a D-pad, covered by the existing menu-controller test.

### Round 12 Close-out

Checks ran one at a time with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- `phone-message.test.ts`, `menu-controller.test.ts`, `phone.test.ts`: 3 files, 125 tests passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on changed TS/TSX files (`phone-route.tsx`, `phone-message.test.ts`,
  `phone-setup.dom.test.ts`): passed, zero warnings.
- Design lint: passed, 717 files scanned.

Only apps/web and this slice note were edited. No git, network, installs, commits,
DOM/browser tests or layout-fixtures runs. No rendered pass or new visual evidence claimed.

### Round 12 Requests

Integrator: rerun the five reported DOM files and unchanged phone-results-fit. Inspect
single-row gameplay header height, status elision/title, badge/Menu clearance, surface
paint and control clearance; retain round 11's Results visual checks. Confirm non-leader
settings has no controls and both Teams remotes retain each player's marker controls.

## Round 13 — restore Board 4 gameplay header (TR-020, PP-005, K-09, TR-055, RZ-012, RZ-032, PLAT-022, CTRL-005)

- Ruling 1 / D-377: restored both deleted gameplay CSS blocks and both header portals
  byte for byte from the integrator's saved f0e9ab67 files. Removed round 12's
  `data-menu="false"` header overrides. Gameplay selection-remote classification and
  picture-heading markup return to round 10; audience filtering and the empty-layout
  “Watch the TV” heading remain. Portrait connection-word suppression is menu-only.
- Ruling 2: menu screens retain the intrinsic identity/action row and status/stats row.
  Menu-only CSS overrides the restored chip rule to retain the bordered button beside
  Leave. A scoreboard is a menu screen only for its leader; non-leaders retain the
  gameplay chip and an empty audience-filtered layout.
- Ruling 3: Results no longer opts into portrait selection-remote presentation. The
  standard rotation prompt appears, and LayoutEngine is not mounted for portrait Results,
  so hidden remote buttons cannot overflow or remain in the button geometry scan.
  Landscape remotes remain mounted. No DOM test or threshold changed.
- Ruling 4: both gameplay and menu Menu buttons retain `phone-session-button`.

### Round 13 Close-out

Checks ran one at a time with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- menu-controller.test.ts: 10 passed; phone-message.test.ts: 5 passed;
  phone.test.ts: 110 passed (125 total).
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on the four changed TS/TSX files: passed, zero warnings.
- Design lint: passed, 717 files scanned.
- Direct file comparison against the saved round 10 files confirms both gameplay CSS
  blocks and both portal lines are byte-for-byte equal. The remaining phone.css diff
  concerns menu presentation only; gameplay header CSS has no diff.

Only apps/web and this slice note were edited. No git, network, installs, commits,
DOM/browser tests or layout-fixtures runs. No rendered pass or new visual evidence claimed.

### Round 13 Requests

Integrator: rerun unchanged phone-coverage.dom.test.ts, tabao-tutorial.dom.test.ts and
phone-results-fit.dom.test.ts, including 390 × 844 Results. Inspect restored gameplay
paint/header geometry, the tutorial action pill, leader scoreboard Menu beside Leave,
non-leader scoreboard Menu chip, and the portrait Results rotation prompt. Confirm
portrait Results has no remote buttons and landscape Results remotes remain usable.
