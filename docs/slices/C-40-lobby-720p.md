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
