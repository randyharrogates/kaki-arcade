# C-40 — Lobby seats at 1280 × 720

Requirements: PLAT-004, PLAT-011. Round 3 follows D-380 in main's
`docs/DECISIONS.md`: preserve both status sizes and align their top edges.
The board retains its uniformly scaled 1920 × 1080 coordinates.

## What changed and why

- `apps/web/src/remove-player.css`: restored the two `:has(.remove-player)`
  type-21 text/icon rules exactly from main. Every other seat inherits type-34;
  removed the all-seat type-21 override and status nowrap.
- Every `.connection` now uses `align-self: start` in the shared third grid
  track, so line count no longer changes its top edge. Empty-seat statuses span
  tracks 3–4; their blank leader element is not displayed. This gives the
  two-line “Scan to join” 55 + 5 + 44.2 = 104.2 board pixels for 88.4 pixels
  of text, without overlapping a leader box or changing the explicit tracks
  or card height. Occupied seats retain their leader row.
- Added an 8 px column gap between status and Remove. At 720p this is
  5.33 screen pixels; at 1080p it is 8. The existing inward focus outline
  stays inside the button, clear of the status text.
- Kept round 2's `host-route.tsx` restoration of `Nickname` and its original
  reading-size multiline fitting, plus the `style.css` fixed 89 px header,
  wrapping hints, reserved count width and 21 px gap (14 screen pixels at
  720p). The existing header regression assertions remain unchanged.

## Close-out

Passed sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- `pnpm exec tsc -b tsconfig.build.json`
- `pnpm exec vitest run apps/web/src/host-keyboard-layout.test.ts` (2 tests)
- `pnpm exec eslint apps/web/src/host-route.tsx apps/web/src/host-keyboard-layout.test.ts --max-warnings 0`
- `pnpm run lint:design` (726 files)

Round 3 evidence: `uat/evidence/C-40-lobby-720p/checks-round-3.txt`.
No git commands, browser/DOM tests, installs, network, full verification suite
or shared tracker edits were used, per the brief.

## Requests

Integrator: rerun `host-kick-layout.dom.test.ts` and visually inspect 720p and
1080p with 1–8 players, long names and Remove/Leader combinations. Confirm
status tops within 1 px, type-21 only beside Remove, type-34 elsewhere,
two-line empty statuses inside cards, unchanged card heights, header/count
separation, and at least 5 screen pixels between focused Remove and “Good”.
Rendered geometry remains unverified here, as requested.

## Round 4 — review 1 follow-up (PLAT-004, PLAT-011)

- Preserved D-380: status boxes start at the same third-track top; empty
  statuses still span tracks 3–4 with the blank leader hidden.
- Bounded the type-21 status to its column and allowed its text to wrap,
  including within “Relayed”, beside a fixed-size icon. This prevents ink
  overflowing the 8 board px column gap into Remove. Status boxes beside
  Remove have a 55 px minimum height with vertically centred contents.
  Restricted the later wrapped-seat minimum-height reset to seats without
  Remove so it cannot cancel that height.
- Restored right-end header hints and removed the dead auto margin.
- Held local seats retain type-34. Their inline inset uses the 5 px token
  instead of 13 px, allowing “Seat held” plus its icon on one line across
  both columns, above the countdown. Card size and shared tracks stay fixed.
- The CSS-rule test now reads both stylesheets and pins the three requested
  D-380 declarations, status wrapping/centering, local held inset/nowrap,
  and header alignment.
- Extended the existing DOM 3/8-player × 720p/1080p loop with eight status
  tops within 1 screen px, text Range/icon rectangles at least 5 board px
  before each Remove border, and a held local status/countdown clearance.
  The fixture covers Relayed, Weak, Good and Seat held beside Remove.
- Added three explicitly named 720p UAT shots: keyboard-focused Remove,
  two-line header hints with a game pad, and a held local seat/countdown.
  The held-local shot intercepts only the demo module response to mark its
  already-held fourth player local; production and demo sources are unchanged.

### Close-out

Checks ran sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- TypeScript build: passed (after correcting a missing route parameter type).
- `host-keyboard-layout.test.ts`: passed, 3 tests.
- ESLint on both changed test files and C-07 UAT script: passed (after
  replacing forbidden non-null assertions with explicit fixture checks).
- Design lint: passed, 726 files.

Check record: `uat/evidence/C-40-lobby-720p/checks-round-4.txt`.
No git, browser/DOM tests, UAT, installs, network or shared tracker changes.
No rendered evidence was produced or visually verified in this round.

### Requests

Integrator: run the extended DOM test and C-07 UAT; inspect the three new
720p shots plus 1080p, especially wrapped Relayed, status/Remove vertical
alignment and held-local countdown separation. The shots and geometry
assertions are authored but unexecuted here, per the brief. The earlier
round 3 evidence provenance remains as described in review 1; this round
makes no claim that those captures identify this working tree.

## Round 5 — integrator UAT follow-up (PLAT-004, PLAT-011)

- Inspected round 4's `27-host-demo-720p-remove-keyboard-focus.jpg` and
  `28-host-failure.png`: the former shows split Relayed and an outer ring;
  the latter shows the header capture before the room/seats finished loading.
- Status text no longer permits breaks inside words. The status grid column
  reserves min-content first; Remove's column can shrink. Seats with Remove
  use the 5 px inline inset, freeing 16 board px while retaining type-21,
  the 8 px column gap and existing row/card geometry. Multiword labels may
  wrap at spaces.
- Strengthened the native inward focus rule. Inspection also found the
  separate MenuFocus follower draws an outer ring and suppresses native
  outline colour. For focused lobby Remove only, CSS hides that follower
  and restores the native inset outline with higher specificity, without
  `!important`.
- Extended the unexecuted DOM test with per-word text-node Range line checks
  covering Good, Weak, Relayed and Seat held. It mounts the real MenuFocus,
  tabs through Remove buttons, verifies the inward visible native ring and
  hidden follower, and measures its outer box at least 5 board px from ink.
- Renamed the UAT step/shot to game pad hint. It waits for the room code,
  eight rendered seat statuses/names and finished animations before measuring
  at least 13 screen px between hints/count and an 89 board px header.
  It no longer requires a two-line hint.

### Close-out

Sequential checks with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: TypeScript build passed;
`host-keyboard-layout.test.ts` passed (3 tests); ESLint on both changed test
files and the UAT script passed; design lint passed (726 files). Design lint
first flagged a literal transparent colour in the DOM assertion; replaced
it with a format-based transparency check and reran ESLint/design lint.

Evidence: `uat/evidence/C-40-lobby-720p/checks-round-5.txt`.
No git, DOM/browser tests, UAT, installs, network or shared tracker changes.
Rendered results of these changes remain unverified here.

### Requests

Integrator: run `host-kick-layout.dom.test.ts` and C-07 UAT, then inspect
720p/1080p status word fitting, Remove text fitting and focus clearance,
and the settled `demo-720p-game-pad-hint` shot.


## Round 6 — shared focus follower and Remove width (PLAT-004, PLAT-011)

- `remove-player.tsx` marks the lobby Remove trigger with `data-focus-inset`.
  `menu-focus.tsx` carries attribute presence to the existing follower's
  `data-inset` before its unchanged-geometry early return, clearing it for
  other targets. Its existing movement animation remains intact.
- `style.css` gives an opted-in follower the negative 5 px outline offset.
  Removed the lobby native-outline override and follower-hiding rule from
  `remove-player.css`; the TV keeps its shared focus ring.
- The seat grid uses `minmax(0, 1fr) max-content`: Remove reserves its full
  content width and the status track supplies the flexibility. Kept the 5 px
  inset, word-boundary status wrapping and game pad hint shot from round 5.
- Updated the CSS regression assertions. There are no testable pure parts in
  `menu-focus.tsx`; no artificial helper was introduced for a unit test.
  The existing DOM test checks the actual follower's inset attribute,
  visibility, alignment with the button and outlined box clearance. Its
  existing 3/8-player × 720p/1080p loop now explicitly checks every Remove
  trigger's `scrollWidth <= clientWidth` as well.

### Close-out

Passed sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: TypeScript build; targeted
`host-keyboard-layout.test.ts` (3 tests); ESLint on all four changed
TypeScript files; design lint (726 files).

Evidence: `uat/evidence/C-40-lobby-720p/checks-round-6.txt`.
No git commands, DOM/browser tests, UAT, installs, network or shared tracker
edits. Rendered geometry and the new DOM assertions remain unverified here.

### Requests

Integrator: run `host-kick-layout.dom.test.ts` and C-07 UAT. Inspect 720p and
1080p for intact status words, unclipped Remove labels, shared follower motion
and inset clearance, and the retained settled game pad hint shot.

## Round 7 — deterministic focus and supported demo coverage (PLAT-004, PLAT-011)

- The DOM test presses Tab once to establish keyboard modality, then focuses
  each Remove directly with `remove.focus()`. It retains every focus-visible,
  follower and clearance assertion without assuming a fixed Tab count.
- The keyboard-focused Remove UAT step uses the same modality/focus approach.
- Read `apps/web/src/demo.ts` and the host route's demo handling: supported
  options cover count, long names, pairing state and timed changes, but none
  marks a held player local. Removed the held-local UAT shot and its served
  module source rewriting. Held-local coverage remains in the DOM fixture
  only, including no Remove, one status line and countdown clearance. This
  supersedes round 4's held-local shot request.

### Close-out

Passed sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: TypeScript build, ESLint on the
two changed test/UAT files, and design lint (726 files).

Evidence: `uat/evidence/C-40-lobby-720p/checks-round-7.txt`.
No git, DOM/browser tests, UAT, installs, network or shared tracker edits.
No rendered results were produced or verified in this round.

### Requests

Integrator: rerun `host-kick-layout.dom.test.ts` and C-07 UAT. Confirm every
Remove passes the retained keyboard focus/follower checks at 3/8 players
and 720p/1080p; inspect the retained keyboard-focus and game pad hint shots.
Held-local countdown clearance is covered by the DOM test only.
