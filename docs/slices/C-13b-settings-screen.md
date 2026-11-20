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

The TV trigger now portals into a reserved lobby header slot, before the player
count, inside the scaled board. Hints use a separate 21 px row, including
“S: settings”; the S shortcut opens Settings. The trigger is 233 × 89 board px:
233 × 89 at 1920 × 1080, 155.33 × 59.33 at 1280 × 720, and 466 × 178 at
3840 × 2160. These are calculated dimensions, not browser measurements. Creating,
restoring and closed-room states omit the visible trigger. RoomCode remains
beside SettingsScreen at the route level.

A layout effect focuses Back to lobby on every open, including phone commands;
closing restores trigger focus. The settings remote exposes its open state to
the host keyboard so no lobby shortcuts or focus restoration run behind Settings.
The screen expands from the trigger rectangle using the base entrance/ease-out
tokens and folds back with base-exit/ease-in (233/186 ms); reduced motion changes
state directly. The outgoing TV screen is inert. No recurring work was added.

The phone retains its outgoing remote through the close crossfade. Both remote
layers occupy the same absolute box. A settings confirmation ends renaming so
the leader can immediately use the remote. The lobby action row uses a class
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
