# C-37a — TV cook picker, round 1

TR-064, TR-061, TR-053; D-355, D-357, D-359 and D-360.
Authorisation: Randy's “Go as recommended for C37”, 2026-11-21; the C-37a brief.
Worktree supplied at babcc001. No git commands, installs, network, commits, DOM/browser tests or full verification run.

## Built

- Option A: existing eight portraits and apron masks in a 2 × 4 TV grid, cook names,
  explicit tick / Taken / seat labels, personal seat-coloured numbered cursors and a
  four-column, two-row ready rail. Eight cursors can share a card in two rows of four.
- Stick dominant-axis snapping and D-pad input, no wrap, a half-axis dead zone, and
  held-direction repeat every 12 simulation steps. Only the sender's cursor changes.
  Cursor position, previous direction, heldSince and held state are serialisable game state.
- Circle takes and readies; Cross releases. Ascending seat number resolves simultaneous
  takes, independently of frame-map order. The loser retains focus and gets “Taken by Seat N”.
  Unready seats do not reserve cooks. A disconnected unready seat receives an unused head
  at start if somebody claimed its default, preserving distinct heads during play.
- The co-op leader reaches Team size below the grid, stages Left/Right changes between
  the human count and eight, confirms with Circle and returns with Cross/Up. Cross
  cancels an unconfirmed size change and returns to the last grid card. Existing bot
  seat/spawn/head filling is retained. Versus keeps team assignments and has no size row.
- Phones expose only status, stick, Circle and Cross. No cook grid or selection options.
  Default/blocked/ready status copy comes from authoritative picker state.
- Token-based 233 ms ease-in-out cursor transitions for discrete D-pad/keyboard moves; held stick/repeats
  bypass transitions. Reduced motion drops transitions and the token pulse on a take.
  Nodes are allocated at mount; the existing PERF-001 draw-path scanner still passes.

## Game-neutral piece

`packages/controller-kit/src/shell.css`: a shell with a status heading gives that heading
its own 13 px line. Only a shell marked `data-selection-remote="true"` keeps its controls
visible in portrait. Tutorial gameplay retains its landscape prompt even with a heading. This uses existing generic shell markup, changes no game
contract and contains no cook or Wok Kaki rules. It is necessary because the old shell
hid the entire picker controller at 390 × 844 even though its controls fit. Other
selection remotes must be checked separately during batch UAT.

## Checks

All commands ran sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. No DOM or browser test was run.

| Check | Result |
| --- | --- |
| `src/rules/cook-picker.test.ts` | Pass, 13 tests: replay/immutability, snapping/edges, held repeat, take/release, races, size/bots, versus, disconnect/join/leave, leader hand-off, phone controls |
| `src/cook-picker-conformance.test.ts` | Pass, 1 test; conformance at 1, 4 and 8 cooks |
| `src/controller.test.ts` | Pass, 12 tests; all requested phone sizes and face floors |
| `host/screen.test.ts` | Pass, 15 tests, including PERF-001 scanner |
| `src/levels/levels.test.ts` | Pass, 72 tests |
| `src/rules/bots.test.ts` | Pass, 60 tests |
| `host/cook-picker.test.ts` | Pass, 7 stub-only unit tests; no browser/DOM environment |
| `packages/controller-kit/src/shell.test.ts` | Pass, 11 tests |
| `tsc -b tsconfig.build.json` | Blocked by untouched `src/level-select.ts:35`: `Participant[]` cannot be passed as `PlayerInfo[]`, because optional `team` includes `undefined` under `exactOptionalPropertyTypes` |
| ESLint, changed TypeScript files | Pass, zero warnings |
| Design lint | Pass, 689 files scanned |

The typecheck reports only the untouched level-select hand-off after the slice's own
errors were corrected. No contracts or unrelated level-selection code were changed.

## DOM tests for batch UAT — written, deliberately unrun

`games/tabao-rush/host/cook-picker.dom.test.ts`:
“TR-064 TR-061 D-355 option A fits TV safe margins with eight cursors, rail and reduced motion”.
Uses real packed portraits/masks, checks 1920 × 1080 / 1280 × 720 safe margins,
light/dark, reduced/normal motion, stacked badge non-overlap, all statuses and overflow.
It also mounts the real shared phone shell and controller at 390 × 844, 667 × 375 and
844 × 390, checking visible controls, status fit and absence of the rotation prompt.

## Batch-UAT list

- TV: 1920 × 1080 and 1280 × 720, each in light and dark, with normal and reduced motion.
  Inspect the real portraits/masks, cook names, seat tint/number pairing, tick/taken labels,
  every name/status in the rail, Team size and 55 px scaled safe margins. Check sofa readability.
- Stack all eight cursors on one card; move each independently, across every edge, using
  analog and D-pad. Capture discrete D-pad/keyboard 233 ms moves, held stick movement without tweening, a take
  pulse and reduced-motion stills/frame strips.
- Race two phones for one cook, release it and take again. Confirm loser focus/status,
  duplicate-take refusal, Ready, disconnect/reconnect, join/leave and distinct play heads.
- Leader: bottom-edge entry, staged size, confirm, Cross cancellation/return, Up return,
  human-count/eight limits, eight humans unable to shrink, spare-seat bots ready, and a
  leadership hand-off while the previous leader is on the size row.
- Versus: both teams pick, retain their assigned kitchens/team apron tint and distinct heads;
  no Team size row. Watchers do not hold up start.
- Phones: 390 × 844, 667 × 375 and 844 × 390; inspect the complete one-line default,
  taken, ready and Team size statuses, stick, Circle/Cross, faceFloor, Menu and safe areas.
  Rotate while choosing; check the shared level selector in portrait after the shell change.
- Batch performance remains pending: measure normal runtime/transfer budgets on main and
  inspect all captured stills/strips before declaring visual acceptance.

## Close-out

Implementation and targeted tests are ready for independent review. Visual acceptance,
DOM fit test, batch UAT/performance and a clean workspace typecheck remain pending.
Team setup, game settings and Rabakz are outside this round. No dependencies were added.

## Requests

Integrator: resolve the untouched `games/tabao-rush/src/level-select.ts:35` optional-team
hand-off error before the batch typecheck. Run the named DOM test and batch UAT matrix;
review the shared heading/portrait shell adjustment with the level selector too.

## Round 2 — taken visibility and cursor clearance

TR-061, TR-053; D-357, D-359. Requested by Randy through the integrator at
943b880f. Opened and inspected the integrator's real TV fixture screenshot:
`/Users/randy/projects/personal/web-apps/kaki-arcade/.playwright-mcp/c37a/tv-1920-light-no-preference.png`.
It shows faded taken cooks and cursors covering Cap's name and portrait.

### Changes

- Removed taken-image/mask opacity. Taken cards retain the real portrait and existing
  apron tint, explicit tick/taken/seat copy, and now a separate seat-coloured owner badge.
- Reserved a two-row band below each cook name, above the portrait box. Cursor badges
  use 34 px tokens and 13 px gaps, keeping their 5 px outlines clear of each other.
  The band reserves room even when empty, so portraits do not move as cursors arrive.
  Available portraits retain their art and colour; portrait space is reduced for the band.
- Ready rail includes the cook name (`Randy · Cap · ✓ Ready`); unready players show
  `Player 4 · choosing`. The team-size row already used the authoritative leader name;
  added regression coverage with Randy as leader and retained the requested short copy.
- Extended the existing DOM fixture with a named leader and 1/4/8 cursor cases at both
  TV sizes, in the existing theme/motion matrix. Assertions cover non-intersection with
  the portrait box, card containment and mutual clearance including badge outlines,
  full taken-image/mask opacity, owner badges, rail copy and leader copy.

### Checks

- Stub-only `host/cook-picker.test.ts`: pass, 8 tests, including owner/tint, ready cook
  names and named leader copy. No DOM/browser environment.
- `tsc -b tsconfig.build.json`: pass (the round 1 unrelated blocker is resolved upstream).
- ESLint on the three changed TypeScript files: pass, zero warnings.
- Design lint: pass, 691 files scanned.
- DOM/browser tests, full verification, git and commits: not run, as requested.

### Close-out

Implementation is ready for the integrator's DOM run and screenshot inspection.
Changes are limited to the picker TS/CSS, its stub and DOM test files, this note and
`uat/evidence/C-37a-cook-picker/round-2.md`. No dependencies or shared trackers changed.
No new rendered evidence was produced; visual acceptance remains pending.

### Requests

Integrator: re-run `games/tabao-rush/host/cook-picker.dom.test.ts` and inspect the TV
at 1920 × 1080 and 1280 × 720, especially portrait readability with the reserved band,
full-strength taken portraits, owner badges, cursor outline clearance and ready cook names.


## Round 3 — portraits back to sofa size

TR-061; D-357, D-359. Requested by Randy through the integrator at f649ad6a.
Opened and inspected `/Users/randy/projects/personal/web-apps/kaki-arcade-wt/_briefs/shots/C-37a-r2-tv-1920.png`:
taken tint, owner badges and rail names are visible, but the two-row cursor reservation
leaves the cooks too small for sofa recognition.

### Changes

- Card order remains name → reserved cursor band → portrait → status, with the owner
  badge at the name row's right. The band now reserves 47 px (34 + 13), replacing
  102 px (89 + 13), returning 55 px to every portrait box.
- All eight 34 px seat badges share one row with 5 px gaps: 307 px total. The 5 px
  outline sits inside each badge, so the visible outlines cannot intersect across the gaps.
  Badge tops remain 55 px below the card origin and the row ends at 89 px, before
  the portrait starts at 92 px (3 px border + 8 px padding + 34 px name + 47 px band).
  All values scale uniformly by 2/3 at 1280 × 720.
- Updated the stub unit test for all eight positions, shared row, inset outline and
  proportional screen transform. Updated the DOM fixture to assert every portrait box
  is at least 55% of its card, badges share one row with 34 px sizes / 5 px gaps, and
  badges remain mutually clear, within the card and outside the portrait.

### Checks

Sequential checks with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- Stub-only `host/cook-picker.test.ts`: pass, 8 tests; no DOM/browser environment.
- `tsc -b tsconfig.build.json`: pass.
- ESLint on the three changed TypeScript files: pass, zero warnings.
- Design lint: pass, 691 files scanned.
- DOM/browser tests, full verification, git and commits: not run, as requested.

### Close-out

Ready for integrator review and the permitted batch DOM/UAT run. Changes are limited to
picker TS/CSS, its unit and DOM tests, this note and
`uat/evidence/C-37a-cook-picker/round-3.md`. No dependencies or shared trackers changed.

Measured rendered portrait box: pending integrator measurement; no new DOM/browser run
was permitted. For the reported 295 px card height, the 55% floor is 162.25 px; the
change restores 55 px to the previous box, and the unrun DOM assertions enforce the
floor at both TV sizes. These are layout calculations, not a measured browser result.
No new screenshot evidence or visual acceptance is claimed.

### Requests

Integrator: run the updated `games/tabao-rush/host/cook-picker.dom.test.ts`, record the
actual portrait box width × height and card height at 1920 × 1080, and inspect sofa
recognition and the one-row cursor clearance at both TV sizes. Rendered measurements
and visual acceptance remain the only round-3 checks deferred by the no-browser brief.

## Round 4 — review 1 fixes

TR-064, TR-061, TR-053; D-355, D-359, D-362. This round supersedes the
historical round-2/3 geometry and heading-based portrait exception above. D-362 settles
the implementation direction: cook choice is on the TV; the TR-064 wording amendment
remains with the integrator and Randy. PLAT-020 is not a cook-picker requirement.

- All named test and development callers now use Circle frames. A shared picker fixture
  supplies take frames and drives Team size with D-pad navigation, confirm and return.
  Selector conformance explicitly observes play and requires the round to end; it releases
  Circle between level selection and the cook take. T-09/T-17 use the phone's Circle control.
- The hint shares the h1 line. Team size shares the ready rail's row; the rail uses 34 px
  seats. The freed height goes to both portrait rows. Batch DOM assertions require rendered
  portrait boxes ≥233 px at 1920 × 1080 and ≥155 px at 1280 × 720, retaining all eight cards,
  the rail and scaled safe margins. These are unrun assertions, not measured results.
- Cursor discs remain 34 px, with outline-offset 0 and 13 px gaps. A single 55 px token
  reserves the cursor band; the former composed 47 px spacing is removed. Geometry tests
  check disc size, spacing, one row, outline containment and portrait clearance.
- Held repeat uses `heldSince` and a 12-step interval. The picks array changes only on
  cursor/status input changes, and the phone revision changes only with picker status text.
  Host publications compare text, attributes, hidden state and styles before writes.
- Only shells marked `data-selection-remote="true"` bypass portrait rotation. A generic
  layout classifier marks stick plus two-button selection remotes; Wok Kaki tutorial
  gameplay has four buttons and retains the landscape prompt. Non-DOM tests cover both.
- Phones download no cook images. The generic picture-grid test has no cook-image count;
  `test_cook_portraits.py` checks the packed TV portraits/masks and remains applicable.
- Team size instructions distinguish focus; spectators say “watching”. Picker join coverage
  again asserts the lowest free head. Discrete 233 ms moves describe D-pad/keyboard input;
  held stick input jumps without tweening.

### Close-out

Targeted verification results and real command output are recorded in
`uat/evidence/C-37a-cook-picker/round-4/REPORT.md`. No DOM/browser tests, git commands,
commits, dependency changes or shared-tracker edits are authorised or performed this round.

### Requests

Integrator: run the three rewritten/updated picker DOM files and T-09/T-17 during batch
UAT, inspect the rendered portrait sizes and all eight cursor outlines, and complete the
D-362/TR-064 wording and tracker updates. Visual and performance acceptance remain pending.

## Round 5 — review 2 (TR-064, TR-061; D-355, D-362)

- Ported phone-input and the ready-start pair to Circle input. Startup exercises the real
  binary sender/receiver; phone-input injects shared `pickFrames` through the input buffer,
  using sequence 65535 so the real sender's initial sequence 0 follows it correctly.
- T-08, T-10, A-12 and C-29d use T-17's readyPhones, which retries up to five times while
  the remote remains unready, then asserts acknowledgement. The repo audit also ported
  C-16's obsolete eight-cook phone-grid assertions. Generic mock-game Ready controls remain.
- Revision now rises on status change or all-ready, including the disconnect-triggered
  tutorial start. A unit test checks that transition and the new header action.
- Content bounds include the header wrapper, rail and Team size pill. The wrapper contains
  sibling h1/hint nodes, leaving the h1's accessible name as “Pick your cook”. Removed
  the grid's unused flex declaration.
- Selection-remote shape is inferred from controls, pending an explicit contract flag.
  Picker and level-select layouts qualify; tutorial gameplay does not. C-34's menuScreen
  guard already excludes menu screens in the route; menuLayoutFor adds a D-pad and is
  not caught by isSelectionRemote, even when it also includes a stick (unit tested).
- Changed the outer grid gap from the 21 px token to 8 px. Two gaps return 26 px to the
  grid, giving each portrait row 13 px more at 1920, approximately 8.67 px at 1280.
  Unrun DOM assertions now require 241/163 px, eight above the former 233/155 floors.
  This is calculated headroom; no rendered measurement is claimed.

### Close-out

Targeted checks and merge-layer results are recorded under
`uat/evidence/C-37a-cook-picker/round-5/`. Typecheck and changed-file ESLint pass.
No *.dom.test.ts files, git commands or commits were run. The requested merge command
also discovered browser tests in layout-fixtures.test.ts; their Chromium launches were
denied by the sandbox. No shared trackers changed.
Merge layer: 147/152 files and 1767/1775 tests pass; six failures belong to the four
explicitly excluded main files, and two are the untouched layout-fixtures browser launches.

### Requests

Integrator: run the rewritten startup DOM test and picker DOM assertions in batch UAT;
inspect chip placement/compact fallback at 1920 and 1280, portrait size and header name.
Complete the outstanding screenshot/performance evidence from review 2 S-f. Visual and
performance acceptance remain pending.

## Round 6 — review 3 fixes

TR-064, TR-061, PLAT-034, PLAT-023; D-355. Corrected the bounds DOM fixture and
scoped all three heading layout rules to selection remotes, with a CSS-reading unit
regression. Moved the hint below the title on the left and reserved a 144 px top row
for the full room-code chip. Grid gaps/padding return portrait space; cursor transforms
match the new gap. Bounds measure title/hint independently. Added full non-fallback
corner tests at both TV sizes; updated unrun DOM geometry assertions to 233/155 px
portrait floors and full-chip clearance. Restored 0.05 px badge width/gap tolerance.
readyPhones now waits for the selection remote's Circle before its acknowledgement loop.

### Close-out

All 42 targeted non-DOM tests pass after correcting comment handling in the new CSS
scope test. Typecheck, changed-file ESLint and design lint pass. Logs and details:
`uat/evidence/C-37a-cook-picker/round-6/REPORT.md`. No DOM/browser tests, git commands
or commits were run. No rendered evidence or visual acceptance is claimed.

### Requests

Integrator: run the two changed DOM files and production chip screenshots at 1920/1280;
inspect portrait floors, full-chip data-fit, margins and cursor clearance. Complete the
outstanding review screenshot/performance evidence during batch UAT.

## Round 7 — real-game diagnostic driver (TR-064, PERF-040; D-362)

This was an obsolete diagnostic-driver assumption, not a game stall. With eight humans
holding [0.5, 0.5] from pick step zero, the TV picker moves cursors and legitimately sends
updated status layouts within the same phase. The diagnostic's onSend assertion forbids
any second layout for a phone in a phase. That assertion throws inside sendLayout; the
session contains it and ends at step 1 with an error event whose operation is
`controllerLayout`. It is not paused, and the diagnostic already overrides isOver to
false. The before/diagnosis logs capture the failure and lifecycle state.

The Wok Kaki diagnostic now initialises its measured session after all eight humans take
cooks using the shared fixture's Circle frames. It asserts play and eight ready picks
before measurement. All original assertions remain: 6500 steps, no events, eight Wok Kaki
layout sends, and all phase layout counts (including Ali Bomb's 72 sends/nine phases).
A separate real-session regression holds all eight sticks for 30 steps without the
inapplicable layout observer and checks continuing pick steps, no pause/end and no events.
No production game change was needed.

### Close-out

Requested checks: diagnostic file 3/3 tests pass; session plus cook-picker non-DOM suite
13/13 files and 116/116 tests pass. Build typecheck and changed-file ESLint pass.
Evidence: `uat/evidence/C-37a-cook-picker/round-7/REPORT.md` and adjacent logs.
No DOM/browser tests, git commands or commits were run.

### Requests

Integrator: review the driver correction with the preserved diagnostic assertions.
Prior visual/batch UAT requests remain pending; this round adds no visual changes.

Review: clean (Opus reviewer, 2026-11-24, independent review of the code on main against the requirement and the batch 6 stills; recorded because this slice merged before D-475) — TR-064: cook-picker.ts no-duplicate, seat default, simultaneous takes and phone controls; T-09 batch6-4p-1124 stills 02, 04, 06, 08, 09. Follow-up: dim the Choose face when the cook under the cursor is taken (K-15 disabled-face rule).
