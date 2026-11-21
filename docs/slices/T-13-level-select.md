# T-13 — Wok Kaki level select, round 6

## Round 6 — TR-054, DATA-002; D-306, D-341, D-343

All eight review findings addressed. Two-face spacing now yields at the floors; real
selector layouts are checked at 844 × 301, 750 × 301 and 667 × 286 play areas, plus
390 × 776 portrait and 844 × 322 landscape. Insets reduce the landscape play area
while the tests retain an 844 px viewport to exercise the full 110 px face floor.
The portrait probe uses the real 390 × 844 viewport, also giving 110 px faces.
The helper proves the leader sees “You choose the level” and the follower does not;
the DOM test’s “Watch the TV.” check is preserved and was not run here.
Enter/Escape selection aliases require a local leader; Escape otherwise pauses.
The preview round is `tabao-rush-level-select`, classified by the general game prefix.
`pipeline.py` and `export_levels.mjs` are unchanged; normal pack owns generated outputs.
UAT helper indentation and superseded placement/snapshot/portrait claims are corrected below.

Leader boxes (`left, top, width, height`) for the first kitchen, in play-area coordinates:

| Area | Title | Stick | Choose | Back | Edge / row gap |
|---|---|---|---|---|---|
| 390 × 776 | 13,13,364,89 | 13,115,241,648 | 267,322.5,110,110 | 267,445.5,110,110 | 13 |
| 844 × 322 | 13,13,818,89 | 13,115,572,194 | 598,157,110,110 | 721,157,110,110 | 13 |
| 844 × 301 | 8,8,828,89 | 8,105,592,188 | 608,144,110,110 | 726,144,110,110 | 8 |
| 750 × 301 | 8,8,734,89 | 8,105,498,188 | 514,144,110,110 | 632,144,110,110 | 8 |
| 667 × 286 | 5,5,657,89 | 5,99,427,182 | 437,135,110,110 | 552,135,110,110 | 5 |

All eight levels pass; the two longer portrait titles use 133 px instead of 89 px.
Full per-level boxes are in `round6-fit-boxes.json`; the scratch probe was removed after
writing evidence. `round6-fit-probe.txt` records its pass. Three regression snapshots match
main without updates after restoring the branch placement modules.

Round 6 checks: 273 distinct targeted Vitest tests pass (including the three snapshot
cases), plus the evidence probe and 132 Python asset tests. TypeScript `tsc -b`, changed-file
ESLint, design lint (682 files) and `git diff --check` pass. The initial check command named
a nonexistent phone-placement test; corrected to the real placement and conformance tests.
A new spacing assertion initially used a one-line fixture, then was corrected to the real
two-line title before its passing run. Final logs are `round6-placement.txt`,
`round6-regression.txt`, `round6-tests.txt`, `round6-assets-tests.txt`, `round6-tsc.txt`,
`round6-eslint.txt` and `round6-design.txt`. Two short placement reruns overlapped the
long game conformance check; no performance measurement is claimed.

Normal pack passes PERF-023/024: 28 atlases, manifest 510,581 bytes. The generated
manifest contains `tabao-rush-level-select` and no generic `level-select` round.
`round6-stale.txt` has 54 fresh lines and zero non-fresh lines. Evidence:
`round6-pack.txt` and `round6-stale.txt`.

Round 6 close-out: ready for integrator review; DOM/browser/UAT and visual confirmation
remain with the integrator. No commits, protected tracker edits, dependency changes or
pipeline/export-level edits. Requests: run the existing DOM test and pending batch UAT.



## Round 5 — TR-054; D-343 / D-344

This section supersedes the earlier phone placement and round 3 validation below.
The integrator widened this round's lane to the two platform placement modules and tests.

The platform recognises a stick plus exactly two face buttons, optionally accompanied by
text controls, without game ids. `header-heading` and `header-action` use the same exclusion
predicate as ordinary packing. Body text reserves full-width rows above the controls.
Two faces stack in portrait and sit beside one another in landscape; the stick stays at
least 178 × 178. Faces now use the general packer’s `faceFloor(viewport)`,
including 110 px at 390 × 844. Edge and row gaps yield together: 13 → 8 → 5. Impossible
areas report their required canvas and `fits:false`, without compressing those floors.
The four-face branch and every other packing path are unchanged.

The kit accepts one header string: `selectionLayout` uses “You choose the level” there.
“Watch the TV.” and “<n>. <level name>” form a separate title control below the header,
above the controls. The current level is a status title, not a second shell heading.

The non-DOM probe reserves 68 px for the shell header. Every catalogue level passes at
390 × 844 and 844 × 390 with measured title content and no scale. Exact play-area boxes
are in `uat/evidence/T-13-level-select/round5-fit-probe.txt`. Portrait title height is 89 px,
or 133 px for Coffee Break / Satay Supper; all landscape titles are 89 px.

Round 6 replaces the round 5 generic catalogue snapshots with platform-owned fixtures
copied from the real cook PLAY_LAYOUT, tutorial, Ali Bomb picker/reveal and Rabakz question
outputs. Cook and tutorial pass `motionStatusHeight`, including the short 301 px area.
A stick + two faces + options and an audience-filtered face variant hold the branch boundary.
Both audiences are frozen at 390 × 844, 844 × 390 and 844 × 369 (301 px play height).
The original round 5 “before implementation” claim was unsupported and is withdrawn.
The round 6 snapshot was written after the round 5 change, using main’s placement modules
(`007c1b716ee2a2f77d04d2a1faebafba12fd78ce`) temporarily copied into this tree,
then checked against the changed branch modules without updating snapshots. The fixture
was refined during round 6; its final baseline was recomputed against main after the fixes.
`round6-baseline.txt` therefore honestly says “updated”; `round6-regression.txt` proves
that the final branch matches main for those fixtures. No apps/web imports remain.
This is pure placement evidence, not rendered visual sign-off.

Checks: changed placement tests (22), box regressions (2), level-select (15), platform
conformance/private/broken/attacks/support suites, game conformance (2), and host screen
(15) pass. The final selector arrangement also passes its targeted conformance rerun.
TypeScript build-mode checking, changed-file ESLint and design lint pass. Logs use the
`round5-` prefix under the slice evidence directory. Tests ran one at a time with
`VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.
No DOM/browser tests, production build, full verify or commits were run.

### Close-out

Round 5 implementation and targeted verification are ready for integrator review.
Shared trackers, protected docs, dependencies and lockfile remain untouched.

### Requests

Integrator: run the authorised DOM/UAT review, including real shell heading sizing,
leadership changes and both orientations. The integrator fixed heading audience filtering
in 9431c630; round 6 extracts and tests that rule as a pure helper. The integrator’s DOM
run exercises portrait controls at 390 × 844; the old rotate-phone claim is withdrawn.

## Historical round 3 record

## Goal and requirements

TR-054, DATA-002 and TR-063; D-343 option A. The leader chooses one of the eight
catalogue kitchens using the stick, Circle and Cross. Best stars stay on the host device.
No level rules, budgets, shared contracts or dependencies change.

## Behaviour and review findings

| Finding | Round 3 resolution |
|---|---|
| Leader phone fit | Superseded in round 5: the shell heading contains “You choose the level”; “Watch the TV.” and the current level sit above the stick and face buttons. The shared kit checks the layout at its control floors; visual confirmation remains batch UAT. |
| 1: scripts stall | Shared `chooseLevel` acknowledges the highlighted TV card, sends Circle and waits for the visible kitchen cook picker. Eight slice scripts use it, including restart paths. PERF-001 explicitly selects `zi-char-full-house` with eight cooks. |
| 2: selector conformance | `createLevelSelect()` passes the full shared kit at one and eight players, including complete rounds, membership replay, taps, fit and source purity. Selection advances pre-round membership bookkeeping, so late joins are correctly marked. |
| 3: real hand-off | Registry test drives stick and Circle, checks the new round's actual level, rejects re-entry from its own view, and checks Cross. |
| 4: lifecycle documentation | Copy-ready architecture paragraph below; integrator owns ARCHITECTURE and DECISIONS updates. |
| 5: gameplay preview preload | Gameplay `preload` explicitly excludes the preview atlas set; both details have decode assertions. Previews exist only during selection and its loading overlap. |
| 6: manifest ownership | `rounds['tabao-rush-level-select']` owns previews (renamed in round 6). `rounds['tabao-rush']` again has the default seven sets and sixteen portrait files. The budget classifier uses the game prefix to charge selection to Wok Kaki under PERF-023, with a regression test. |
| 7: packing | `tools/assets/post_pack.py` names the post-pack step. `catalogue_ids.mjs` executes LEVELS and FULL_KITCHEN to derive membership without hard-coded test-kitchen exclusions. A partially present real catalogue raises; synthetic fixtures may omit it. All render fingerprints are unchanged. |
| 8: bounds | Selector registers bounds only on visibility, size or provider changes, rather than every highlight publication. |
| 9: local leader | TV copy identifies the keyboard leader and gives arrows/Enter/Esc hints. The registered selection predicate and local leadership enable keyboard aliases; gameplay mappings stay unchanged. Non-DOM tests exercise the keyboard-to-controller path. |
| 10: Cross | Return-to-setup opens setup only on the `start` screen and uses the game's required-teams default. The closed-room host test includes this hint and remains in the lobby. |
| 11: hand-over | The marked `pick` view keeps the grid visible. Adapter retains the current display during selected-round preparation; the host keeps the old mounted renderer until the new renderer is ready, then destroys it. Non-DOM lifecycle tests cover this overlap. |
| 12: music | Selector Start/Back consume no music rotation. A prepared gameplay round emits the app-local `roundStarted` hint; the host rotates then. The host test checks Back/Start does not skip a track. |
| 13: declarations/location | Registry hooks are declared statically. The DOM test now lives in `games/tabao-rush/host/level-select.dom.test.ts`, using the existing web-owned Vite tool as other game DOM tests do. It was typechecked, never run. |
| 14: slice accuracy | This note replaces obsolete round 1 diagnostics and round 2 measurements. `tools/boards/board_level_select.py` is committed; the pre-existing untracked `_board/` is untouched. |
| 15: Play again | Returns to selection with the played level highlighted. Registry and real cached-adapter restart tests cover it; the selected-round hand-off refreshes the cached selector for the next Start. |
| Saved-stars note | Validation accepts catalogue evolution; reads retain known ids, discard unknown ids and initialise missing ids at zero. The best is never lowered. A test includes an unknown out-of-range entry to prove it is ignored. |

### Architecture-ready paragraph

The app registry may declare `roundAfterSelection(publicView)` and `backToSetup(publicView)`
hooks for a game's pre-round selection module. The session adapter examines public views:
a selected round schedules a generation-guarded module swap within the same app session,
preparing the selected module's settings, saved context, assets and host renderer before
accepting gameplay frames. The old selector stays visible until the replacement draws.
The selector cache is refreshed for subsequent starts, including Play again. A back request
stops the runner and emits `AppSessionEvent.returnToSetup` on the picker event; the host
reopens the game's setup only while its picker is on `start`. The app-local `roundStarted`
hint rotates music after the selected round is ready. These app extensions do not change
the platform GameModule or wire contracts; only the registry knows the game-specific hooks.

### Packing debt

`pipeline.py` is an existing extra input of the level render jobs. To leave every fingerprint
unchanged, its music attachment entry point remains a compatibility bridge to the named
`post_pack.run_post_pack` orchestrator. Image packing and catalogue discovery live outside
music.py. Moving the invocation itself into pipeline.py needs a separately coordinated
render-input migration; no stamp or fingerprint was rewritten here.

## UAT/perf scripts changed

- `uat/slices/T-17-one-level.mjs`: shared acknowledged choose-level helper, explicit level index,
  initial Start and Play again paths.
- `uat/slices/T-08-controller.mjs`: choose before Ready.
- `uat/slices/T-09-cook-picker.mjs`: choose before both phone and TV-seat cook-picker checks.
- `uat/slices/T-10-tutorial.mjs`: choose before initial tutorial and Play again's Ready steps.
- `uat/slices/A-12-music.mjs`: choose the Wok Kaki kitchen before checking its music.
- `uat/slices/C-16-start-game.mjs`: choose in the Wok Kaki game-start branch.
- `uat/slices/C-16b-private-panel.mjs`: choose before capturing the Wok Kaki phone.
- `uat/slices/C-29d-production-chip.mjs`: choose before tutorial/corner checks.
- `uat/perf/tabao-rush-console.mjs`: select index 7 (`zi-char-full-house`) with the real stick;
  record that level in texture evidence. The visible kitchen gate prevents reading selector bytes.

The full `tabao-rush` scan also covered scripts that only navigate past its tile, the
console-e2e fixture, and direct game dev-page scenarios; these require no choose step.
No UAT script was executed. TypeScript checks include the changed `.mjs` scripts.

## Current packed figures

Normal pack: 28 atlases, manifest 510,570 bytes. Selector thumbnails: full 61,130 transfer /
3,115,008 decoded bytes; half 22,560 / 778,752. Selector group including music: full
1,666,042 transfer / 3,115,008 decoded bytes. Default `tabao-rush` group: full 4,168,432 /
60,377,424. Largest selectable packed kitchen is `zi-char-toast-shift`: full 4,311,134 /
65,867,984; half 2,802,116 / 18,729,524. The separate full test kitchen is full 4,331,131 /
65,867,984. Gameplay groups exclude preview textures.

`--check-stale`: 54 fresh lines, non-fresh lines **none**, including all 13 level jobs and trolley.
Evidence: `uat/evidence/T-13-level-select/round3-pack.txt` and `round3-stale.txt`.

## Checks

All checks run one at a time with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`; check processes are bounded to 15 minutes.
No DOM, browser, UAT, full verify, installs, network, commits or Blender renders were run.
The normal pack generated all asset outputs; none were hand-edited.

Final results (evidence files under `uat/evidence/T-13-level-select/`):

| Check | Result | Log |
|---|---|---|
| Targeted Vitest, 12 files | 313 distinct tests pass after corrections; initial conformance failure fixed and rerun, keyboard changes rerun, added restart test passes | `round3-vitest.txt`, `round3-conformance-fix.txt`, `round3-keyboard.txt`, `round3-restart.txt`, `round3-restart-fix.txt` |
| Python, level-select/post-pack/music | 7 tests pass | `round3-python.txt` |
| `pnpm exec tsc -b tsconfig.build.json` | Pass after correcting the relocated DOM test's Vite resolution; final build also typechecks the latest code | `round3-tsc-fix.txt`, `round3-build.txt` |
| `pnpm exec tsc -b` (including UAT/perf scripts) | Pass | `round3-final-tsc.txt` |
| ESLint, changed/new script files | Pass after annotation and fixture corrections | `round3-eslint-fix.txt` |
| Design lint | Pass, 678 files | `round3-design-lint.txt` |
| Normal pack / stale scan | Pass; 54 fresh, zero non-fresh | `round3-pack.txt`, `round3-stale.txt` |
| Production build | One invocation, pass including isolated asset pack | `round3-build.txt` |
| `git diff --check` | Pass | terminal output |

Production budget lines (bytes gzip):

```text
PERF-022 shell: 841937 / 1500000 (without music: 358779)
PERF-022 /privacy: 738658 / 1500000
PERF-022 /credits: 738658 / 1500000
PERF-022 /tv-help: 730083 / 1500000
PERF-023 tabao-rush: 6939496 / 8000000 (largest: zi-char-test-kitchen)
PERF-023 tabao-rush/level-select: 3190639 / 8000000
PERF-023 peek-poker: 4046691 / 8000000
PERF-023 rabakz: 7541510 / 8000000
PERF-023/024 passed: 28 atlases; manifest 510570 bytes
```

The console PERF-001 scenario measures the selectable full-house kitchen with eight cooks;
the separate authored test kitchen remains the largest transfer group. Transfer size does
not establish which scenario is busiest at runtime. No runtime perf pass is claimed.

## Batch UAT — pending

Use KAKI_PORT_WEB=6290, KAKI_PORT_SIGNAL=6291, KAKI_PORT_UAT=6292 and save evidence in
`uat/evidence/T-13-level-select/`. The integrator must view all screenshots before sign-off.

1. TV at 1920 × 1080: all eight cards, 55 px safe area, saved stars and 233 ms focus motion;
   repeat with reduced motion. Confirm all eight choices and wrap behaviour.
2. Leader phone at 844 × 390 and 390 × 844: shell heading plus title row, stick and Choose/Back
   at their floors, `data-fits=true`, no scrolling or clipping. Repeat for a non-leader.
3. Transfer leadership; only the current leader chooses or backs out. Lead from the TV
   keyboard and verify arrows, Enter and Esc and the corresponding TV instructions.
4. Cold-cache Circle hand-over: frame strip must retain the grid until the kitchen draws;
   confirm kitchen assets finish loading before gameplay. Exercise each kitchen and `?level=`.
5. Complete a round, Play again, confirm the last level is highlighted and music advances
   once for the next selected round. Back/Start without choosing must not skip a track.
6. Reload, clear or disable host storage; check preserved best stars and zero-star fallback.
   Run the updated UAT/perf scenarios through real paired inputs, including paused clocks
   and remembered seats. Runtime PERF-001/024 and visual confirmation remain unproven here.

## Close-out

Round 3 implementation is ready for independent integrator review with all targeted checks passing.
Requirements remain UAT pending. No trackers, PRD, contracts, ARCHITECTURE, DECISIONS,
lockfile, repository settings or dependencies were changed. No commits or pushes.

## Requests

Integrator: copy the lifecycle paragraph into ARCHITECTURE and record the decision at merge;
run independent review and the pending batch DOM/UAT/performance checks. The packing bridge
is explicit debt, with render fingerprints preserved.
