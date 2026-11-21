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
