# C-13b — Settings screen

## Goal and requirements

Ship Randy's chosen option C (D-316 on main): a 1.618 : 1 settings list beside a
live preview, reached from the lobby by the leader. DATA-002 (TV-only persisted
preferences), PERF-002 (detail choice / no recurring settings work), PLAT-006
(leader controls). Shared sound controls retain PLAT-036 behaviour.

## Acceptance

- Production lobby and leader phone expose Settings without a development query.
  Non-leaders cannot open or change TV preferences; losing leadership closes it.
- Only Detail level (Auto / Full / Lower), Music and Effects persist on this TV.
  Storage records and measurements never travel to phones or the pairing server.
- Option C retains the golden split and illustrative table. Full / Lower change
  decoration; Auto shows the last matching TV measurement when available and says
  that checks happen per game. This does not claim an illustrative thumbnail is a
  full/half game atlas or an actual frame-cadence preview.
- Meter tracks and fills use UI tokens and expose labelled numeric meter values.
  Heading/subtitle spacing is 21 px on the design canvas (scaled with the TV).
- Settings adds zero recurring callbacks or work per gameplay frame.

## Implementation

`apps/web/src/settings-screen.tsx` and `.css` replace the development options
module. A/B and the layout query are removed. The production host registers the
existing authenticated settings command route; the phone remote remains gated on
connected current leadership and the lobby. The host independently checks sender,
leadership and phase. Keyboard events within Settings do not reach lobby shortcuts.
Native buttons/select support Tab, Enter/Space and select keys; Escape returns.

The bars use panel-from tracks and panel-ink fills (including dark theme contexts),
with visible percentages. The preview's supporting copy uses the 21 px type token
to keep the last measured Auto result legible within the existing card. Auto only
shows a stored result when UA hash, screen dimensions and DPR still match; it is
explicitly a **last** result, not a fresh refresh-rate probe. Preparation still
validates cadence and each game's cache before reuse.

Part A from round 1 is retained: the versioned host record migrates detail-only v1
and imports legacy sound levels; blocked/future storage is tolerated. First-round
preparation uses the separate idle cadence probe and refresh-aware v3 cache. The
workload remains 1,000 ms, timeout 1,400 ms, five warm-up callbacks. Explicit Full /
Lower bypasses probing; Lower awaits half-resolution resources before Start.
No preference was added, no dependency or contract changed.

## UAT and DOM tests (integrator)

No browser was launched in round 2. Existing options evidence was present before
this round and is preserved; it is not evidence of the production changes.

With the assigned dev stack running:

```sh
KAKI_PORT_WEB=5210 KAKI_PORT_SIGNAL=5211 KAKI_PORT_UAT=5212 pnpm dev
node tools/design/c13-settings-options.mjs
VITEST_MAX_WORKERS=2 pnpm exec vitest run apps/web/src/settings-screen.dom.test.ts
```

The reworked capture script visits `/host`, joins a real local keyboard seat and
captures only C at 1920×1080 and 1280×720, Default and Changed (Lower / music 50 /
effects 65). Four PNGs plus an index and capture metadata go under
`uat/evidence/C-13b-settings-screen/production/`. Inspect all four for fit, focus,
contrast and heading clearance. The DOM test covers both sizes in light console
and dark Rabakz theme contexts, blocked non-leader opening, leadership loss,
Enter/Space/select/Escape operation, both initial meter values and an edited value,
Full / Lower preview, known Auto result, and heading/subtitle bounding-box clearance.

Also run `apps/web/src/host-keyboard.dom.test.ts` and
`apps/web/src/detail-preparation.dom.test.ts` as regression checks. Exercise two real
phones: only the leader can open/navigate/change; transfer leadership and repeat.
Reload to check persistence, prepare each game's first round to check Auto and
half-resource loading, and inspect normal/reduced motion. Real-TV PERF-002 remains
an integrator check on a quiet machine.

## Cost against PERFORMANCE.md

`tools/design/c13b-settings-cost.mjs` builds HEAD
and current production sources in memory without source/output mutation, counting
minified emitted files and public shell files with per-file gzip. Manifest-named
round full/half atlases are excluded as in PERF-022; their manifest and other public
assets are counted. No assets changed. Run from the repository root.

| Production build | Minified shell raw bytes | Shell gzip bytes |
| --- | ---: | ---: |
| Round 1 HEAD | 3,273,523 | 968,563 |
| Production C | 3,280,771 | 970,711 |
| Added | 7,248 | 2,148 |

PERF-022 budget: **1,500,000 bytes**; remaining headroom **529,289 gzip bytes**.
Both builds include identical public shell assets (186 raw / 146 gzip bytes).
The measured emitted closure excludes round atlases; no texture-memory cost is
added. This replaces round 1's zero-production-visual-byte claim: C now ships.

Settings has **0 recurring callbacks / 0 added work per frame**: only event-driven
renders and the token 233 ms CSS opacity entrance. No rAF, interval, polling,
renderer or gameplay textures are introduced. Actual browser layout/paint time,
input delay and real-TV PERF-002 frame times are not assessed by byte measurement.

## Checks

All check commands use a 900-second process-group timeout and
`VITEST_MAX_WORKERS=2`. No browsers, installs or commits.

- Scoped Vitest (the exact exclusions requested): **114 files passed, 1 failed;
  1,770 tests passed, 1 failed, 1 skipped (1,772 total)**. The sole failure is
  `packages/platform/src/room/invariants.test.ts`, PLAT-003 deterministic builds
  and golden hash, which exceeded its existing 5,000 ms test timeout (5,103 ms).
  A separate retry with `host-settings.test.ts` reproduced the same timeout
  (5,220 ms); the five host-settings tests passed. No timeout was loosened and no
  room code was changed (outside this lane).
- `pnpm exec tsc -b tsconfig.build.json`: passed, including final recheck.
- ESLint: **8 changed TS/TSX/script files passed; 0 errors / 0 warnings**.
- `pnpm lint:design`: **passed; 591 files scanned**.
- Production byte comparison: passed, two in-memory builds, numbers above.

Typecheck/lint first exposed script typing and optional-chain style issues, which
were fixed. Final results above supersede those attempts. No 900-second timeout
fired. Full verify and browser suites were not run, per the explicit brief.

## Close-out

Production C and its unit/DOM coverage implement DATA-002 / PERF-002 / PLAT-006 in
the authorised web lane. Capture and byte-measurement scripts are in tools/design.
No visual inspection, DOM pass, TV performance pass or independent review is
claimed. No shared trackers, contracts, lockfile or assets were edited.

## Requests

Integrator: run and inspect production stills and DOM tests above, exercise real
leader phones and real-TV performance, then review and integrate. Record D-316 and
tracker updates in the integration lane. No budget or contract change requested.

## Round 4

DATA-002 / PERF-002 / D-316 regression repair, with PLAT-036/RZ-033 sound
persistence and PLAT-011 landscape layout preserved. No DOM expectations changed.

- Cause: `hostSound` already serves both PausePanel and SettingsScreen, but its
  `hostSettings.save` path wrote only the versioned record. The established
  `kaki.sound.levels` persistence contract stayed at its imported value. The
  settings store now mirrors successful saves to that sound record, while keeping
  the versioned record canonical and protecting future-version/blocked records.
  Added unit assertions for both saved levels and a newly created sound service
  restoring those levels.
- Cause: all six settings command buttons were always rendered, and the existing
  landscape `.phone-actions button` rule made each a full-width row. Replace them
  with a native command selector beside Pick a game in the existing action row.
  Both targets retain a 55 px floor; padding and gaps use 8 px tokens. The player
  column, golden split, confirmation and scrolling rules are unchanged. All six
  commands remain available, including repeated commands by resetting the selector.
  Removed the remaining development-only send guard so the production leader can
  actually send those commands; connected/leader/lobby/naming guards remain.

Checks ran one at a time with `VITEST_MAX_WORKERS=2`:

- Requested `vitest run apps/web --exclude '**/*.dom.test.ts'`: 62 files passed,
  2 failed; 638 tests passed, 3 failed (641 total). The two non-DOM-named files
  `layout-fixtures.test.ts` and `team-polish.test.ts` contain browser tests. I
  missed this before the run; they attempted Chromium launches, blocked by the
  sandbox (MachPortRendezvous permission denied). No DOM-named test ran.
- Final browser-free run additionally excluded those two files: **62 files,
  636 tests passed**, including the sound persistence/restoration assertions.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on all four changed TS/TSX files: passed, zero warnings. The first
  attempt found a redundant truthiness guard on the command union; removed it.
- Design lint: passed, **592 files scanned**. `git diff --check`: passed.

Round 4 close-out: changes stay within `apps/web/src` and this note; no installs,
commits, trackers, contracts or lockfile changes. The two reported DOM tests were
read but not run, and no visual/layout pass is claimed. Requests: integrator to
rerun the pause-panel and removal-layout DOM tests and inspect the native command
selector at 667×375, 844×390 and 932×430, including production phone commands.

## Round 5

DATA-002 / PERF-002 / PLAT-011; D-316: replace round 4's native command
selector with the specified leader phone controls. The sound-levels fix in
`host-settings.ts` is unchanged.

- Lobby: Settings and Pick a game are equal kit buttons in the same action row,
  both with the 55 px floor. Watchers receive neither action.
- Settings: a dedicated phone view shows the TV's selected row and its confirmed
  Auto / Full / Lower or sound percentage. Previous / Next, decrease / increase
  and Back each send one immediate command. There are no optimistic phone changes.
  Existing panel/press classes supply the treated surface and 0.97 press feedback;
  layout spacing and type use existing tokens, with 55 px targets.
- The existing generic view channel carries a validated display projection to the
  current connected leader only. No storage record, measurement, UA or performance
  data is sent. The TV publishes after rendered row/value changes and on close.
  Back and TV Escape therefore return the phone to the lobby; there is no Settings
  timeout. Disconnection, leadership loss and leaving the lobby clear the phone
  view. A leadership change remounts the TV screen closed. No polling, timers or
  gameplay-frame work were added.
- Unit coverage checks leader guards, all six commands, lack of optimistic
  changes, confirmed detail modes and sound values, malformed row rejection,
  close and leadership loss. Host coverage checks the single display projection.
  `removal-layout.dom.test.ts` now also covers the lobby action row, watcher
  actions, five settings buttons, command/confirmation separation and settings
  bounds at 667×375, 844×390, 932×430 and portrait 390×844.

### Round 5 close-out and requests

Changes are confined to `apps/web/src` and this note. No installs, commits,
trackers, contracts or lockfile edits. No browser or DOM tests were run and no
visual/layout pass is claimed. Existing evidence was left untouched.

Integrator: run `apps/web/src/removal-layout.dom.test.ts` and
`apps/web/src/settings-screen.dom.test.ts`; inspect the phone at all four sizes,
including TV keyboard row/value edits and Escape, phone Back, leadership transfer
and a reconnect. Retain the earlier host keyboard, detail-preparation and pause-panel
DOM regression checks. Run real-phone/TV UAT and independent review before merge.

Round 5 checks (one at a time, `VITEST_MAX_WORKERS=2`):

- Browser-free Vitest: **62 files / 637 tests passed**, with explicit exclusions
  `**/*.dom.test.ts`, `**/layout-fixtures.test.ts`, `**/team-polish.test.ts`.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on all **9 changed TS/TSX files**: passed, zero warnings.
- Design lint: passed, **593 files scanned**. `git diff --check`: passed.

Initial checks caught a malformed picker test fixture, missing pre-start host
narrowing, a DOM-test tuple type and lint/style issues; these were corrected.
Final results above supersede those attempts. DOM coverage was authored and
TypeScript-checked only; browser/layout and real-TV performance remain unverified.

Round 5b: anchored the Settings incoming layer to the remaining viewport box below
the shared header, removing the intrinsic transition-grid percentage-height cycle.
At 667×375, 844×390 and 932×430 the status stays left of the three-row,
two-column control grid on the existing 1.618:1 split; Back spans the last row.
At 390×844 the status and controls stack in two centred rows. Controls retain
55 px minimum targets, 8 px padding/gaps and the 21 px section gap; the scoped
13 px button type now overrides the generic phone button font. DATA-002 / PLAT-011.
Checks ran one at a time with `VITEST_MAX_WORKERS=2`: browser-free Vitest
**62 files / 637 tests passed** (excluded `**/*.dom.test.ts`,
`**/layout-fixtures.test.ts`, `**/team-polish.test.ts`); build TypeScript passed;
ESLint on the changed CSS exited successfully with `--no-warn-ignored` (CSS has
no matching ESLint configuration); design lint passed, **593 files scanned**.
No browser or DOM tests ran, assertions were unchanged, and no commit was made.
Requests: integrator to verify layout at all four sizes with the existing DOM
assertions and inspect the result; no browser/layout pass is claimed here.

Round 5c (PLAT-011 / PLAT-022 / DATA-002): removed the page's fixed inline
visual-viewport pixel height. CSS now bounds the page by `100dvh`, with a live
visual-viewport cap for keyboard/zoom, itself clamped to `innerHeight`. A retained
portrait measurement can therefore no longer enlarge the landscape page beyond
the current CSS viewport; the existing root ref and resize listeners remain.
The Settings crossfade previously retained its five buttons in an inert outgoing
layer until animation completion. Its active-layer callback now renders Settings
only in the incoming layer, so closing removes the remote immediately and leaves
the lobby as the laid-out content. The Settings incoming positioning remains scoped
to that view. No test assertions were changed.

Round 5c checks ran one at a time with `VITEST_MAX_WORKERS=2`: browser-free Vitest
**62 files / 637 tests passed**, excluding `**/*.dom.test.ts`,
`**/layout-fixtures.test.ts` and `**/team-polish.test.ts`; build TypeScript passed;
ESLint on changed files passed with zero warnings (`--no-warn-ignored` for CSS,
which has no ESLint configuration); design lint passed, **595 files scanned**.
Close-out: only `phone-route.tsx`, `phone.css` and this note changed; no browsers,
DOM tests or commits. Requests: integrator to rerun the unchanged removal-layout
assertions, including portrait-to-landscape immediately after closing Settings;
no browser/layout pass is claimed.


## Round 6 — final review (DATA-002, PERF-002, PLAT-006, PLAT-011, PLAT-022, CTRL-005)

Round 6 originally portalled the trigger into a header slot and added a separate
21 px hint row. That header redesign is reverted in Round 6b below: the chosen
89 px header, original hint positions and 34 px hint/pad type are retained.
Creating, restoring and closed-room states omit the visible trigger. RoomCode
remains beside SettingsScreen at the route level.

A layout effect focuses Back to lobby on every open, including phone commands;
closing focuses the lobby main (D-322, Round 6d). The settings remote exposes its open state to
the host keyboard so no lobby shortcuts or focus restoration run behind Settings.
The screen expands from the trigger rectangle using the base entrance/ease-out
tokens and folds back with base-exit/ease-in (233/186 ms); reduced motion changes
state directly. The outgoing TV screen is inert. No recurring work was added.

The phone retains its outgoing remote through the close crossfade. Both remote
layers occupy the same absolute box. Round 6 ended renaming on a settings
confirmation; Round 6b instead preserves naming and the typed draft while
allowing the leader to use the remote. The lobby action row uses a class
hook and retains 21 px type. Dead consoleSettings and settingsInventory exports
were removed; the real codec round-trip tests remain. Detail preparation uses its
existing setting snapshot and removes the old per-game v2 key after a successful
v3 write. Non-leader settings actions return immediately.

DOM tests added/extended (not run): board bounds and non-intersection at all
three TV sizes; repeated phone opens from body focus; automatic Back focus and
Escape/Enter/J isolation; both phone crossfade midpoints, page height and visible
controls; 375 × 667 and 430 × 932 portrait; 12-character CJK name at 667 × 375;
ancestor overflow clipping checks for the action row and remote. Settled checks
remain. Unit tests cover rename handoff and v2 cache removal.

Close-out: no commit, installs, network, tracker or architecture edits. Existing
untracked UAT evidence was left untouched. Must-fix 4 (architecture documentation)
and should-fix 5 (probe-cost log/real-TV latency) remain with the integrator.
Requests: run and inspect the DOM tests and TV/phone frame strips before accepting
layout or motion; no browser/layout pass is claimed.

Validation: checks ran one at a time, each with a 900-second timeout and
VITEST_MAX_WORKERS=2 / PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. Final Vitest:
120 files passed, 1,789 tests passed, one skipped (53.43 s). Exclusions:
**/*.dom.test.ts, **/layout-fixtures.test.ts, **/team-polish.test.ts; the latter
two import Playwright despite lacking a DOM suffix. Build TypeScript passed;
ESLint on every changed TS/TSX file passed with zero warnings; design lint passed.
CSS is covered by design lint, with no matching ESLint configuration.

The initial Vitest filter excluded DOM and browser-named files but missed those
two misnamed browser suites: their Chromium launch attempts were sandbox-rejected.
No DOM suite ran. The browser-free reruns excluded both explicitly. Initial
component-fixture type/lint failures were fixed before the final passing sequence.
No screenshot or browser validation is claimed.

## Round 6b — re-review (DATA-002, PLAT-006, PLAT-011, CTRL-005, CTRL-009)

1. Removed trigger key propagation blocking and kept the integrator's `wasOpen`
   transition-only close handling. J/L/S/arrows reach the host listener. D-322
   skips the hint in Tab order; Round 6d focuses the lobby main on close and
   removes the phones/picker fixture focus resets.
   DOM coverage checks native J after Escape, initial leader authorisation,
   reconnect and leader-change remount focus without stealing it.
2. Lobby settings projections retain the phone state and welcome notice.
   Opening Settings normalises only an active rename to lobby; naming remains
   active. Unit coverage includes name-replaced/name-taken through mount,
   authorisation, open and close projections.
3. Removed all Round 6 lobby header/hint overrides. The absolute trigger slot is
   below the seat grid, right-aligned at 55 board px, in the board's bottom 55 px
   strip. Button: 233 × 55 board px, 21 px type, 5/21 px padding. It occupies no
   grid/flex layout space. Calculated box: x=1632..1865, y=1025..1080 on the
   1920 × 1080 board; calculated gap to the seat grid is 0 px, right board edge
   clearance 55 px, bottom clearance 0 px. This uses the bottom margin and needs
   the integrator's visual review. These are CSS calculations, **not measured
   browser clearance**: no browser execution is authorised. The DOM test records
   actual board-unit clearance and compares header, hints, count, join panel,
   seats and every seat rectangle with/without the trigger, tolerance 0.5 px,
   at 1920/1280/3840, with eight seats and a three-line long-name leader.
4. A layout effect makes lobby and RoomCode inert before opening focus moves;
   Round 6d replaces this mutation with declarative inert and lobby close focus. Unit coverage checks
   both backgrounds; native Tab from the final Settings control is covered in DOM.
5. Body-focused Escape explicitly closes Settings in the host keyboard handler.
6. The stable slot ref ignores an outgoing null ref while the current target is
   connected. DOM coverage opens picker and returns after 50 ms, then checks
   the trigger after the outgoing lobby's removal.
7. Naming and the route-owned draft survive the remote overlay; remote commands
   are allowed while naming. Closing restores the rename form. Unit coverage
   checks the naming flag/commands; DOM coverage types a draft and checks it
   after opening Settings and returning.
8. Host rejects open commands while creating/restoring/closed-room, the screen
   rejects hidden-trigger opens, and S checks visibility and a connected leader.
   Unit/DOM coverage checks hidden and closed-room rejection. Unavailable S
   neither opens Settings nor prevents the key's default action.
9. Entrance/exit now use a uniform scale and clip-path mask reveal. Existing
   base/ease-out and base-exit/ease-in tokens remain (233/186 ms, ~20% shorter
   exit), with reduced-motion behaviour retained and no overshoot.

Validation: checks ran **one at a time**, each wrapped in a 900-second process-group
timeout, with VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.
1. Vitest apps/web + packages/platform: **120 files passed, 1,793 tests passed,
   one skipped**, 57.98 s. Explicit exclusions: **/*.dom.test.ts,
   **/layout-fixtures.test.ts and **/team-polish.test.ts (the latter two launch
   Playwright despite their names). First run exposed the inert effect's missing
   document fixture; added background elements and an inert-restoration assertion,
   then reran the full permitted set successfully.
2. `pnpm exec tsc -b tsconfig.build.json`: passed.
3. ESLint on all 13 changed TS/TSX files: passed, zero warnings. Corrected an
   unsafe-any return in a new DOM assertion before the passing rerun. CSS has no
   ESLint configuration and is covered by design lint.
4. `pnpm run lint:design`: passed, 612 files scanned.
DOM and browser tests were written but **not run**. No measured layout or visual
pass is claimed.

Close-out: no installs, network, commits, tracker/contract/lockfile edits or UAT
execution. Requests: integrator to run and inspect the DOM tests, record measured
clearance, and review the button in the bottom board strip and motion frame strips.

## Round 6c — results guard, phone bounds and hint control (DATA-002, PLAT-006, PLAT-011, CTRL-009)

- Results: the previous keyboard guard trusted the remote boolean before reading
  phase/picker. A stale true could consume Escape (including pad B) and suppress
  Enter. The guard now requires lobby phase and lobby picker; HostLobby also
  clears the remote on departure or loss of availability. Settings includes
  trigger visibility in its open/inert publication. Existing unmount cleanup
  already resets the remote and restores the backgrounds: source inspection
  does **not** establish why the integrator saw stale state. This is a defensive
  fix; the reported DOM failure is not claimed resolved without the rerun.
  Unit coverage exercises results Escape/Enter/pad B after opening/closing and
  with a stale flag, plus visibility, leader loss and unmount cleanup.
- Phone: Round 6 changed the lobby action row to two 21 px buttons. The lobby
  still resolved percentage heights through an intrinsic transition grid row;
  focusing confirmation could change that row's sizing. Give the player-lobby
  transition layer the same absolute, definite remaining-height box as Settings.
  The existing three-landscape-size DOM bounds check remains, with an additional
  check after Cancel. The supplied 267.70 → 307.70 measurement is integrator
  evidence; the fix has not been browser measured here.
- Placement (D-316): replace the bottom slot/button with the existing unchanged
  `S: settings` span, now `role="button"`, `tabIndex={-1}`, click and Enter/Space
  handlers, and `aria-disabled` when unavailable. S and the phone action remain.
  The hint supplies the motion rectangle; D-322 sends close focus to the lobby main.
  No header sizing, spacing or typography changes. Geometry coverage compares
  the same boxes with/without interactive semantics and asserts one-line 34 px
  hints against the count at 1920/1280/3840 with the long-name leader.
  Widths are recorded by that test, not measured here. SoundHint currently
  replaces the other hints while sound is suspended; it does not show a sound
  hint alongside them. That existing visible behaviour is preserved.

### Close-out and Requests

DOM/browser checks and hint width measurement remain for the integrator. Do not
accept placement if the one-line/geometry assertion fails; no shrink or reflow
fallback has been introduced. No commits, installs, network or tracker changes.

### Round 6c checks

- Browser-free Vitest, explicitly enumerated 120 apps/web and packages/platform
  files: **120 passed; 1,795 tests passed, one skipped**. Changed unit suites:
  35/35 passed. Broad preliminary runs were interrupted before results; final
  run completed in 36.12 seconds. Each command had a 900-second limit and used
  VITEST_MAX_WORKERS=2 / PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.
- TypeScript build, changed TypeScript ESLint and design lint passed. CSS uses
  the design lint; ESLint has no CSS configuration.
- Initial suffix-only exclusion missed layout-fixtures.test.ts and
  team-polish.test.ts: their browser launch attempts failed. The run was stopped;
  final file enumeration excluded DOM/browser suites and files importing
  Playwright. No DOM results, screenshots or hint-width measurements are claimed.


## Round 6d — D-322 re-review (PLAT-006, PLAT-011, CTRL-009)

- Hide only S: settings while the pad join hint is present. Geometry coverage uses
  eight occupied seats and a 12-character leader at 1920/1280 in all three hint
  states. It checks the player count against the header content edge, chip clearance
  and single-line 34 px hints. On 50265c36 the pad-state expected-hint assertion
  necessarily fails because S is present; the new count boundary also targets the
  overflow identified by the reviewer. No browser measurement or red run is claimed.
- Close focus moves to the tabindex -1 lobby region after its declarative inert
  prop clears. The lobby main is excluded from hostKeyboardControls. The hint
  remains clickable, skips Tab, advertises S, has token hover and disabled colour.
- Lobby and the RoomCode boundary receive inert from the Settings publication;
  new descendants inherit the lock. Removed querySelectorAll mutation/cleanup.
- Removed picker preamble blurs. A separate Enter/Escape sequence checks the portal.
  Keyboard restoration forgets a disconnected lobby control rather than finding a
  new Remove button with the same label after a crossfade.
- The bounded phone message column can scroll. Ancestor clipping coverage now
  includes Change name, status heading and leader copy with the long CJK name at
  667 × 375; targets scroll into view before measuring their clipping ancestors.
- Availability uses one helper for render and keyboard.

Close-out: DOM tests written, not run; visual/layout verification remains pending.
Requests: integrator to run DOM coverage and inspect the batch UAT. No commits,
network, installs, trackers, contracts or lockfile changes.

### Round 6d checks

Run sequentially, each with a 900-second subprocess timeout and
VITEST_MAX_WORKERS=2 / PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false:

1. Browser-free Vitest: 121 files passed; 1,795 tests passed, one skipped (43.60 s).
   Explicit file enumeration excluded every DOM suite and browser-tool import.
2. `pnpm exec tsc -b tsconfig.build.json`: passed.
3. ESLint on every changed TS/TSX file: passed with zero warnings. Repeated after
   the final DOM fixture edits. CSS is covered by design lint.
4. `pnpm run lint:design`: passed, 619 files scanned.

DOM/browser tests were not run. No visual pass or measured red/green geometry
result is claimed. The pad-state old-markup failure is established by its visible
S hint contradicting the new assertion, not by executing a browser test.

## Round 6e — re-review (PLAT-006, PLAT-024, CTRL-009; D-322)

- Keyboard restoration now clears its remembered control only when the picker
  screen changes. Lobby updates still restore replaced controls by label. The
  unit fixture publishes picker: lobby; the 24-update regression and separate
  Remove replacement / picker-to-lobby Enter regressions pass.
- DOM geometry coverage inserts a cloned S hint into the pad row in the fixture
  only. At 1920 the shared one-line/clearance predicate must return false; the
  six normal geometry entries must still pass. No product flag or prop added.
- The lobby focus outline is suppressed. Settings close targets only the direct
  lobby in the incoming host shell layer. The Settings DOM fixture puts an
  outgoing lobby before it to cover the selector regression.
- Removed both stray CSS spaces, restored the saved-room comment to hasSavedRoom,
  and fed Settings trigger visibility and authority from settingsAvailable, the
  result of canOpenSettings.

### Checks

Run one at a time with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false, each wrapped in a 900-second timeout:

1. Vitest apps/web and packages/platform: 119 files passed; 1,768 tests passed,
   one skipped (80.44 s). Excluded all *.dom.test.ts, *browser*.test.* and the
   Playwright-importing layout-fixtures.test.ts / team-polish.test.ts suites.
2. pnpm exec tsc -b tsconfig.build.json: passed.
3. ESLint on all six changed TS/TSX files: passed with zero warnings. CSS is
   covered by design lint.
4. Design lint: passed, 619 files scanned.

Close-out: requested fixes and tests written. DOM/browser tests were not run;
no executed geometry failure or visual pass is claimed. No installs, network,
commits, trackers, contracts or lockfile changes.
Requests: integrator to run the DOM regressions, including the forced pad-row
negative geometry assertion, and inspect batch UAT.
